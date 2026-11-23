import { Firestore } from '@google-cloud/firestore';

export type IssueRunStatus = 'fixing' | 'pr_created' | 'failed' | 'needs_human';

export interface IssueRunRecord {
  status: IssueRunStatus;
  attempts: number;
  updatedAt: number;
  prNumber?: number;
  lastError?: string;
}

export interface LockAcquireResult {
  acquired: boolean;
  attempt?: number;
  reason?: 'locked' | 'max_attempts_reached';
  attempts?: number;
}

export interface LockStore {
  runTransaction<T>(
    fn: (tx: {
      get: (issueNumber: number) => Promise<IssueRunRecord | undefined>;
      set: (issueNumber: number, record: IssueRunRecord) => void;
    }) => Promise<T>,
  ): Promise<T>;
  update(issueNumber: number, record: Partial<IssueRunRecord>): Promise<void>;
}

export const LOCK_TTL_MS = 15 * 60 * 1000;

export class FirestoreLockStore implements LockStore {
  private readonly collection;

  constructor(private readonly db: Firestore, collectionName = 'issue_runs') {
    this.collection = this.db.collection(collectionName);
  }

  async runTransaction<T>(
    fn: (tx: {
      get: (issueNumber: number) => Promise<IssueRunRecord | undefined>;
      set: (issueNumber: number, record: IssueRunRecord) => void;
    }) => Promise<T>,
  ): Promise<T> {
    return this.db.runTransaction(async (tx) => {
      return fn({
        get: async (issueNumber) => {
          const snap = await tx.get(this.collection.doc(String(issueNumber)));
          return snap.exists ? (snap.data() as IssueRunRecord) : undefined;
        },
        set: (issueNumber, record) => {
          tx.set(this.collection.doc(String(issueNumber)), record, { merge: true });
        },
      });
    });
  }

  async update(issueNumber: number, record: Partial<IssueRunRecord>): Promise<void> {
    await this.collection.doc(String(issueNumber)).set(record, { merge: true });
  }
}

export async function acquireIssueLock(
  store: LockStore,
  issueNumber: number,
  maxAttempts: number,
  now = Date.now(),
): Promise<LockAcquireResult> {
  return store.runTransaction(async (tx) => {
    const existing = await tx.get(issueNumber);

    if (existing) {
      if (existing.status === 'fixing' && now - existing.updatedAt < LOCK_TTL_MS) {
        return { acquired: false, reason: 'locked', attempts: existing.attempts };
      }
      if (existing.attempts >= maxAttempts) {
        return { acquired: false, reason: 'max_attempts_reached', attempts: existing.attempts };
      }
    }

    const nextAttempts = (existing?.attempts ?? 0) + 1;
    tx.set(issueNumber, {
      status: 'fixing',
      attempts: nextAttempts,
      updatedAt: now,
    });

    return { acquired: true, attempt: nextAttempts };
  });
}

export async function releaseIssueLock(
  store: LockStore,
  issueNumber: number,
  status: Exclude<IssueRunStatus, 'fixing'>,
  extra?: { prNumber?: number; lastError?: string },
  now = Date.now(),
): Promise<void> {
  await store.update(issueNumber, {
    status,
    updatedAt: now,
    ...extra,
  });
}
