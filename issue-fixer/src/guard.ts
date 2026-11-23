import { execFileSync } from 'node:child_process';

export const SENSITIVE_PATH_REGEX =
  /^(\.github\/|\.claude\/|\.env|\.dev\.vars|package(-lock)?\.json$|wrangler\.jsonc$)/;

export const GENERATED_OR_VENDOR_REGEX = /(^|\/)(node_modules|dist|\.astro)\//;

export interface NumstatEntry {
  added: string;
  deleted: string;
  path: string;
}

export interface DiffGuardInput {
  files: string[];
  numstat: NumstatEntry[];
  maxFiles: number;
  maxLines: number;
}

export type DiffGuardResult =
  | { ok: true; fileCount: number; lineCount: number }
  | { ok: false; reason: string; details: string };

export function parseNumstat(output: string): NumstatEntry[] {
  return output
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [added = '0', deleted = '0', ...rest] = line.split('\t');
      return { added, deleted, path: rest.join('\t') };
    });
}

export function evaluateDiffGuard(input: DiffGuardInput): DiffGuardResult {
  const uniqueFiles = Array.from(new Set(input.files.map((f) => f.trim()).filter(Boolean)));

  if (uniqueFiles.length === 0) {
    return { ok: false, reason: 'no_changes', details: 'No modified or untracked files detected.' };
  }

  if (uniqueFiles.length > input.maxFiles) {
    return {
      ok: false,
      reason: 'too_many_files',
      details: `Changed file count ${uniqueFiles.length} exceeds limit ${input.maxFiles}.`,
    };
  }

  const sensitiveFiles = uniqueFiles.filter((f) => SENSITIVE_PATH_REGEX.test(f));
  if (sensitiveFiles.length > 0) {
    return {
      ok: false,
      reason: 'sensitive_path',
      details: `Sensitive paths modified: ${sensitiveFiles.join(', ')}`,
    };
  }

  const generatedFiles = uniqueFiles.filter((f) => GENERATED_OR_VENDOR_REGEX.test(f));
  if (generatedFiles.length > 0) {
    return {
      ok: false,
      reason: 'generated_or_vendor',
      details: `Generated/vendor paths modified: ${generatedFiles.join(', ')}`,
    };
  }

  let totalLines = 0;
  for (const entry of input.numstat) {
    if (entry.added === '-' || entry.deleted === '-') {
      return {
        ok: false,
        reason: 'binary_file',
        details: `Binary file change detected: ${entry.path}`,
      };
    }
    const add = Number.parseInt(entry.added, 10);
    const del = Number.parseInt(entry.deleted, 10);
    if (!Number.isFinite(add) || !Number.isFinite(del)) {
      return {
        ok: false,
        reason: 'invalid_numstat',
        details: `Unable to parse diff numstat for ${entry.path}`,
      };
    }
    totalLines += add + del;
  }

  if (totalLines > input.maxLines) {
    return {
      ok: false,
      reason: 'too_many_lines',
      details: `Changed line count ${totalLines} exceeds limit ${input.maxLines}.`,
    };
  }

  return { ok: true, fileCount: uniqueFiles.length, lineCount: totalLines };
}

export function inspectRepoDiff(repoDir: string, maxFiles: number, maxLines: number): DiffGuardResult {
  // Stage untracked files with intent-to-add so `git diff` includes them in numstat & file list.
  execFileSync('git', ['add', '-N', '.'], { cwd: repoDir, stdio: 'pipe' });

  const nameOnly = execFileSync('git', ['diff', '--name-only', 'HEAD'], {
    cwd: repoDir,
    encoding: 'utf8',
  });
  const numstatRaw = execFileSync('git', ['diff', '--numstat', 'HEAD'], {
    cwd: repoDir,
    encoding: 'utf8',
  });

  const files = nameOnly.split('\n').map((l) => l.trim()).filter(Boolean);
  const numstat = parseNumstat(numstatRaw);

  return evaluateDiffGuard({ files, numstat, maxFiles, maxLines });
}
