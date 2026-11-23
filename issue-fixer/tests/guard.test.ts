import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateDiffGuard, parseNumstat } from '../src/guard.js';

test('allows normal diff within file and line limits', () => {
  const res = evaluateDiffGuard({
    files: ['src/pages/blog.astro', 'tests/access.test.ts'],
    numstat: parseNumstat('10\t2\tsrc/pages/blog.astro\n5\t0\ttests/access.test.ts'),
    maxFiles: 10,
    maxLines: 300,
  });
  assert.deepEqual(res, { ok: true, fileCount: 2, lineCount: 17 });
});

test('rejects when file count exceeds maxFiles', () => {
  const files = Array.from({ length: 11 }, (_, i) => `src/file${i}.ts`);
  const numstat = files.map((f) => ({ added: '1', deleted: '0', path: f }));
  const res = evaluateDiffGuard({ files, numstat, maxFiles: 10, maxLines: 300 });
  assert.equal(res.ok, false);
  if (!res.ok) assert.equal(res.reason, 'too_many_files');
});

test('rejects when line count exceeds maxLines', () => {
  const res = evaluateDiffGuard({
    files: ['src/big.ts'],
    numstat: [{ added: '200', deleted: '101', path: 'src/big.ts' }],
    maxFiles: 10,
    maxLines: 300,
  });
  assert.equal(res.ok, false);
  if (!res.ok) assert.equal(res.reason, 'too_many_lines');
});

test('rejects sensitive paths', () => {
  const sensitive = [
    '.github/workflows/auto-merge-issue-fix.yml',
    '.claude/settings.json',
    '.env',
    '.env.local',
    '.dev.vars',
    'package.json',
    'package-lock.json',
    'wrangler.jsonc',
  ];
  for (const file of sensitive) {
    const res = evaluateDiffGuard({
      files: [file],
      numstat: [{ added: '1', deleted: '0', path: file }],
      maxFiles: 10,
      maxLines: 300,
    });
    assert.equal(res.ok, false, `Expected ${file} to be rejected`);
    if (!res.ok) assert.equal(res.reason, 'sensitive_path');
  }
});

test('rejects generated or vendor directories', () => {
  for (const file of ['node_modules/pkg/index.js', 'dist/index.html', '.astro/types.d.ts']) {
    const res = evaluateDiffGuard({
      files: [file],
      numstat: [{ added: '1', deleted: '0', path: file }],
      maxFiles: 10,
      maxLines: 300,
    });
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.reason, 'generated_or_vendor');
  }
});

test('rejects binary files', () => {
  const res = evaluateDiffGuard({
    files: ['public/new.png'],
    numstat: parseNumstat('-\t-\tpublic/new.png'),
    maxFiles: 10,
    maxLines: 300,
  });
  assert.equal(res.ok, false);
  if (!res.ok) assert.equal(res.reason, 'binary_file');
});

test('rejects empty diff', () => {
  const res = evaluateDiffGuard({ files: [], numstat: [], maxFiles: 10, maxLines: 300 });
  assert.equal(res.ok, false);
  if (!res.ok) assert.equal(res.reason, 'no_changes');
});
