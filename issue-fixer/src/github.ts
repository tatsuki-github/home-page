import { createSign } from 'node:crypto';
import { SecretManagerServiceClient } from '@google-cloud/secret-manager';

export interface GitHubIssue {
  number: number;
  title: string;
  body: string | null;
  labels: Array<{ name: string }>;
  pull_request?: unknown;
  created_at: string;
}

export interface IssueFilterConfig {
  requiredAnyLabels: string[];
  excludedLabels: string[];
  extraRequiredLabel?: string;
}

export const DEFAULT_ISSUE_FILTER: IssueFilterConfig = {
  requiredAnyLabels: ['bug', 'enhancement', 'documentation'],
  excludedLabels: ['needs-human', 'agent-processing'],
};

export function isEligibleIssue(issue: GitHubIssue, config: IssueFilterConfig): boolean {
  if (issue.pull_request) return false;
  const labelNames = new Set(issue.labels.map((l) => l.name));

  for (const excluded of config.excludedLabels) {
    if (labelNames.has(excluded)) return false;
  }

  const hasTargetLabel = config.requiredAnyLabels.some((req) => labelNames.has(req));
  if (!hasTargetLabel) return false;

  if (config.extraRequiredLabel && !labelNames.has(config.extraRequiredLabel)) {
    return false;
  }

  return true;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export function createAppJwt(appId: string, privateKeyPem: string, nowSec = Math.floor(Date.now() / 1000)): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iat: nowSec - 60,
      exp: nowSec + 540,
      iss: appId,
    }),
  );
  const signingInput = `${header}.${payload}`;
  const signer = createSign('RSA-SHA256');
  signer.update(signingInput);
  const signature = base64UrlEncode(signer.sign(privateKeyPem));
  return `${signingInput}.${signature}`;
}

export async function loadPrivateKeyFromSecretManager(
  projectId: string,
  secretId: string,
): Promise<string> {
  const client = new SecretManagerServiceClient();
  const [version] = await client.accessSecretVersion({
    name: `projects/${projectId}/secrets/${secretId}/versions/latest`,
  });
  const payload = version.payload?.data;
  if (!payload) {
    throw new Error(`Secret ${secretId} has empty payload`);
  }
  return typeof payload === 'string' ? payload : Buffer.from(payload).toString('utf8');
}

export class GitHubClient {
  private readonly baseUrl = 'https://api.github.com';

  constructor(
    private readonly repo: string,
    private readonly token: string,
  ) {}

  static async fromApp(params: {
    repo: string;
    appId: string;
    installationId: string;
    privateKeyPem: string;
  }): Promise<{ client: GitHubClient; token: string }> {
    const jwt = createAppJwt(params.appId, params.privateKeyPem);
    const res = await fetch(
      `https://api.github.com/app/installations/${params.installationId}/access_tokens`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${jwt}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
        },
      },
    );
    if (!res.ok) {
      throw new Error(`Failed to create installation token: HTTP ${res.status}`);
    }
    const data = (await res.json()) as { token: string };
    return { client: new GitHubClient(params.repo, data.token), token: data.token };
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers = {
      Authorization: `Bearer ${this.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    };

    let lastErr: unknown;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch(url, { ...init, headers });
        if (!res.ok) {
          const text = await res.text();
          if (res.status >= 500 && attempt < 3) {
            await new Promise((r) => setTimeout(r, attempt * 1000));
            continue;
          }
          throw new Error(`GitHub API ${init.method ?? 'GET'} ${path} failed (${res.status}): ${text}`);
        }
        if (res.status === 204) return undefined as T;
        return (await res.json()) as T;
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (attempt < 3 && !msg.startsWith('GitHub API ')) {
          await new Promise((r) => setTimeout(r, attempt * 1000));
          continue;
        }
        throw err;
      }
    }
    throw lastErr;
  }

  async listEligibleIssues(extraRequiredLabel?: string): Promise<GitHubIssue[]> {
    const issues = await this.request<GitHubIssue[]>(
      `/repos/${this.repo}/issues?state=open&sort=created&direction=asc&per_page=100`,
    );
    return issues.filter((issue) =>
      isEligibleIssue(issue, {
        ...DEFAULT_ISSUE_FILTER,
        extraRequiredLabel: extraRequiredLabel || undefined,
      }),
    );
  }

  async addLabels(issueNumber: number, labels: string[]): Promise<void> {
    await this.request(`/repos/${this.repo}/issues/${issueNumber}/labels`, {
      method: 'POST',
      body: JSON.stringify({ labels }),
    });
  }

  async removeLabel(issueNumber: number, label: string): Promise<void> {
    try {
      await this.request(
        `/repos/${this.repo}/issues/${issueNumber}/labels/${encodeURIComponent(label)}`,
        { method: 'DELETE' },
      );
    } catch {
      // Ignore if label was already absent
    }
  }

  async commentOnIssue(issueNumber: number, body: string): Promise<void> {
    await this.request(`/repos/${this.repo}/issues/${issueNumber}/comments`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    });
  }

  async createPullRequest(params: {
    title: string;
    head: string;
    base: string;
    body: string;
    draft: boolean;
  }): Promise<{ number: number; html_url: string }> {
    return this.request(`/repos/${this.repo}/pulls`, {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }
}
