import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Firestore } from '@google-cloud/firestore';
import { buildPrompt, runClaudeHeadless } from './claude.js';
import { GitHubClient, loadPrivateKeyFromSecretManager } from './github.js';
import { inspectRepoDiff } from './guard.js';
import { acquireIssueLock, FirestoreLockStore, releaseIssueLock } from './lock.js';

function log(severity: 'INFO' | 'WARNING' | 'ERROR', event: string, data: Record<string, unknown> = {}): void {
  console.log(JSON.stringify({ severity, event, timestamp: new Date().toISOString(), ...data }));
}

function requiredEnv(name: string): string {
  const val = process.env[name];
  if (!val) throw new Error(`Missing required environment variable: ${name}`);
  return val;
}

async function main(): Promise<void> {
  const repo = requiredEnv('GITHUB_REPO');
  const appId = requiredEnv('GITHUB_APP_ID');
  const installationId = requiredEnv('GITHUB_INSTALLATION_ID');
  const projectId = process.env.GCP_PROJECT_ID || process.env.ANTHROPIC_VERTEX_PROJECT_ID || '';
  const secretId = process.env.GITHUB_APP_KEY_SECRET || 'github-app-private-key';
  const model = process.env.GEMINI_MODEL || process.env.ANTHROPIC_MODEL || 'gemini-4-hydrogen';
  const maxIssues = Number.parseInt(process.env.MAX_ISSUES_PER_RUN || '3', 10);
  const maxAttempts = Number.parseInt(process.env.MAX_ATTEMPTS_PER_ISSUE || '2', 10);
  const maxFiles = Number.parseInt(process.env.DIFF_MAX_FILES || '10', 10);
  const maxLines = Number.parseInt(process.env.DIFF_MAX_LINES || '300', 10);
  const dryRun = process.env.DRY_RUN !== 'false';
  const filterLabel = process.env.ISSUE_FILTER_LABEL || '';

  const privateKeyPem =
    process.env.GITHUB_APP_PRIVATE_KEY || (await loadPrivateKeyFromSecretManager(projectId, secretId));

  const { client: gh, token } = await GitHubClient.fromApp({
    repo,
    appId,
    installationId,
    privateKeyPem,
  });

  const firestore = new Firestore({ projectId: projectId || undefined });
  const lockStore = new FirestoreLockStore(firestore);

  const eligibleIssues = await gh.listEligibleIssues(filterLabel || undefined);
  log('INFO', 'run_started', {
    repo,
    eligibleCount: eligibleIssues.length,
    maxIssues,
    dryRun,
    filterLabel: filterLabel || null,
  });

  let attemptedCount = 0;
  let prCreatedCount = 0;

  for (const issue of eligibleIssues) {
    if (attemptedCount >= maxIssues) break;

    const lock = await acquireIssueLock(lockStore, issue.number, maxAttempts);
    if (!lock.acquired) {
      if (lock.reason === 'max_attempts_reached') {
        log('WARNING', 'max_attempts_reached', { issueNumber: issue.number, attempts: lock.attempts });
        await gh.addLabels(issue.number, ['needs-human']);
        await gh.commentOnIssue(
          issue.number,
          `自動修正の最大試行回数（${maxAttempts}回）に達したため、人の確認が必要です（\`needs-human\` を付与しました）。`,
        );
      } else {
        log('INFO', 'issue_locked_skip', { issueNumber: issue.number });
      }
      continue;
    }

    attemptedCount += 1;
    await gh.addLabels(issue.number, ['agent-processing']);

    const workDir = mkdtempSync(join(tmpdir(), `issue-${issue.number}-`));
    const repoDir = join(workDir, 'repo');
    const authRemoteUrl = `https://x-access-token:${token}@github.com/${repo}.git`;
    const cleanRemoteUrl = `https://github.com/${repo}.git`;
    const branchName = `fix/issue-${issue.number}`;

    try {
      execFileSync('git', ['clone', '--depth', '50', '--branch', 'main', authRemoteUrl, repoDir], {
        stdio: 'pipe',
      });
      // Strip credentials from git config before running Claude Code
      execFileSync('git', ['remote', 'set-url', 'origin', cleanRemoteUrl], {
        cwd: repoDir,
        stdio: 'pipe',
      });
      execFileSync('git', ['config', 'user.name', 'home-page-issue-fixer[bot]'], {
        cwd: repoDir,
        stdio: 'pipe',
      });
      execFileSync('git', ['config', 'user.email', 'issue-fixer[bot]@users.noreply.github.com'], {
        cwd: repoDir,
        stdio: 'pipe',
      });
      execFileSync('git', ['checkout', '-b', branchName], { cwd: repoDir, stdio: 'pipe' });

      const promptPath = join(repoDir, 'prompts', 'issue-fix.md');
      const systemInstructions = existsSync(promptPath)
        ? readFileSync(promptPath, 'utf8')
        : 'Fix the issue minimally and run npm run typecheck && npm test && npm run build.';
      const promptVersion = existsSync(promptPath)
        ? execFileSync('git', ['rev-parse', '--short', 'HEAD:prompts/issue-fix.md'], {
            cwd: repoDir,
            encoding: 'utf8',
          }).trim()
        : 'fallback';

      const prompt = buildPrompt(systemInstructions, issue);
      const settingsPath = join(process.cwd(), 'claude-settings.json');
      const claudeRes = runClaudeHeadless({
        repoDir,
        prompt,
        settingsPath,
        model,
        maxTurns: 30,
      });

      if (!claudeRes.ok) {
        log('ERROR', 'claude_failed', {
          issueNumber: issue.number,
          exitCode: claudeRes.exitCode,
          stderr: claudeRes.stderr.slice(0, 1000),
          stdout: claudeRes.stdout.slice(-2000),
        });
        await releaseIssueLock(lockStore, issue.number, 'failed', {
          lastError: `Claude exited with code ${claudeRes.exitCode}`,
        });
        await gh.removeLabel(issue.number, 'agent-processing');
        continue;
      }

      const guard = inspectRepoDiff(repoDir, maxFiles, maxLines);
      if (!guard.ok) {
        log('WARNING', 'guard_blocked', {
          issueNumber: issue.number,
          reason: guard.reason,
          details: guard.details,
        });
        await gh.addLabels(issue.number, ['needs-human']);
        await gh.commentOnIssue(
          issue.number,
          `自動修正の差分ガードにより PR 作成を中止しました（\`${guard.reason}\`: ${guard.details}）。人の確認が必要です。`,
        );
        await releaseIssueLock(lockStore, issue.number, 'needs_human', {
          lastError: `${guard.reason}: ${guard.details}`,
        });
        await gh.removeLabel(issue.number, 'agent-processing');
        continue;
      }

      execFileSync('git', ['add', '-A'], { cwd: repoDir, stdio: 'pipe' });
      execFileSync('git', ['commit', '-m', `fix: ${issue.title} (#${issue.number})`], {
        cwd: repoDir,
        stdio: 'pipe',
      });
      execFileSync('git', ['push', '--force', authRemoteUrl, `HEAD:refs/heads/${branchName}`], {
        cwd: repoDir,
        stdio: 'pipe',
      });

      const prBody = [
        `Closes #${issue.number}`,
        '',
        `- Attempt: ${lock.attempt}/${maxAttempts}`,
        `- Diff stats: ${guard.fileCount} files, ${guard.lineCount} lines`,
        `- Prompt version: \`${promptVersion}\``,
        dryRun ? '- Mode: `DRY_RUN=true` (draft PR)' : '',
      ]
        .filter(Boolean)
        .join('\n');

      const pr = await gh.createPullRequest({
        title: `fix: ${issue.title} (#${issue.number})`,
        head: branchName,
        base: 'main',
        body: prBody,
        draft: dryRun,
      });

      if (dryRun) {
        await gh.addLabels(pr.number, ['agent-dry-run']);
      }

      prCreatedCount += 1;
      await releaseIssueLock(lockStore, issue.number, 'pr_created', { prNumber: pr.number });
      await gh.removeLabel(issue.number, 'agent-processing');
      log('INFO', 'pr_created', {
        issueNumber: issue.number,
        prNumber: pr.number,
        fileCount: guard.fileCount,
        lineCount: guard.lineCount,
        dryRun,
      });
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : String(err);
      const message = rawMessage.replaceAll(token, '***');
      log('ERROR', 'issue_processing_error', { issueNumber: issue.number, error: message });
      await releaseIssueLock(lockStore, issue.number, 'failed', { lastError: message });
      await gh.removeLabel(issue.number, 'agent-processing');
    } finally {
      rmSync(workDir, { recursive: true, force: true });
    }
  }

  log('INFO', 'run_summary', {
    eligibleCount: eligibleIssues.length,
    attemptedCount,
    prCreatedCount,
  });
}

main().catch((err) => {
  log('ERROR', 'fatal_error', { error: err instanceof Error ? err.message : String(err) });
  process.exit(1);
});
