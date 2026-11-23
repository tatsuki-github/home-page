import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  acquireIssueLock,
  LOCK_TTL_MS,
  releaseIssueLock,
  type IssueRunRecord,
  type LockStore,
} from '../src/lock.js';

class InMemoryLockStore implements LockStore {
  public readonly records = new Map<number, IssueRunRecord>();

  async runTransaction<T>(
    fn: (tx: {
      get: (issueNumber: number) => Promise<IssueRunRecord | undefined>;
      set: (issueNumber: number, record: IssueRunRecord) => void;
    }) => Promise<T>,
  ): Promise<T> {
    return fn({
      get: async (issueNumber) => this.records.get(issueNumber),
      set: (issueNumber, record) => {
        this.records.set(issueNumber, record);
      },
    });
  }

  async update(issueNumber: number, record: Partial<IssueRunRecord>): Promise<void> {
    const prev = this.records.get(issueNumber) ?? { status: 'failed', attempts: 0, updatedAt: 0 };
    this.records.set(issueNumber, { ...prev, ...record });
  }
}

test('acquires lock on first attempt and prevents concurrent acquisition within TTL', async () => {
  const store = new InMemoryLockStore();
  const t0 = 1_000_000;

  const first = await acquireIssueLock(store, 42, 2, t0);
  assert.deepEqual(first, { acquired: true, attempt: 1 });

  const concurrent = await acquireIssueLock(store, 42, 2, t0 + 60_000);
  assert.deepEqual(concurrent, { acquired: false, reason: 'locked', attempts: 1 });

  const afterTtl = await acquireIssueLock(store, 42, 2, t0 + LOCK_TTL_MS + 1);
  assert.deepEqual(afterTtl, { acquired: true, attempt: 2 });

  const exceeded = await acquireIssueLock(store, 42, 2, t0 + LOCK_TTL_MS * 3);
  assert.deepEqual(exceeded, { acquired: false, reason: 'max_attempts_reached', attempts: 2 });
});

test('releaseIssueLock records final status and metadata', async () => {
  const store = new InMemoryLockStore();
  await acquireIssueLock(store, 7, 2, 1000);
  await releaseIssueLock(store, 7, 'pr_created', { prNumber: 99 }, 2000);

  assert.deepEqual(store.records.get(7), {
    status: 'pr_created',
    attempts: 1,
    updatedAt: 2000,
    prNumber: 99,
  });
});
