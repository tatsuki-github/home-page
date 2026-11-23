import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const DIST_DIR = join(ROOT, 'dist');
const PUBLIC_DIR = join(ROOT, 'public');
const SRC_DIR = join(ROOT, 'src');

function ensureBuiltDist(): void {
  if (!existsSync(join(DIST_DIR, 'server', 'entry.mjs'))) {
    execFileSync('npx', ['astro', 'build'], { cwd: ROOT, stdio: 'inherit' });
  }
}

function walkFiles(dir: string, exts: string[]): string[] {
  if (!existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function collectKnownRoutes(): Set<string> {
  const routes = new Set<string>(['/', '/blog', '/login', '/logout', '/robots.txt', '/sitemap.xml']);
  const pagesDir = join(SRC_DIR, 'pages');
  for (const file of walkFiles(pagesDir, ['.astro', '.ts'])) {
    const rel = file.slice(pagesDir.length).replace(/\\/g, '/');
    const clean = rel.replace(/\.(astro|ts)$/, '').replace(/\/index$/, '');
    if (!clean.includes('[')) {
      routes.add(clean || '/');
    }
  }
  // Known fixed pages rendered via [...path].astro
  const fixedLayoutsPath = join(SRC_DIR, 'data', 'fixed-layouts.json');
  if (existsSync(fixedLayoutsPath)) {
    const layouts = JSON.parse(readFileSync(fixedLayoutsPath, 'utf8')) as Record<string, unknown>;
    for (const slug of Object.keys(layouts)) {
      routes.add(`/${slug}`);
    }
  }
  return routes;
}

function isValidInternalTarget(rawTarget: string, knownRoutes: Set<string>): boolean {
  const target = rawTarget.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (knownRoutes.has(target)) return true;
  if (target.startsWith('/_emdash/')) return true;
  if (target.startsWith('/posts/') || target.startsWith('/tag/')) return true;

  // Check static assets in public/ and dist/client/
  const relPath = target.replace(/^\/+/, '');
  if (existsSync(join(PUBLIC_DIR, relPath))) return true;
  if (existsSync(join(DIST_DIR, 'client', relPath))) return true;
  return false;
}

test('dist build artifacts contain server entry and major client assets', () => {
  ensureBuiltDist();

  const serverEntry = join(DIST_DIR, 'server', 'entry.mjs');
  assert.ok(existsSync(serverEntry), 'dist/server/entry.mjs should exist');
  assert.ok(existsSync(join(DIST_DIR, 'client', 'favicon.ico')), 'dist/client/favicon.ico should exist');
  assert.ok(existsSync(join(DIST_DIR, 'client', '_astro')), 'dist/client/_astro should exist');
  assert.ok(
    existsSync(join(DIST_DIR, 'client', 'images', 'brand', 'logo-text.webp')),
    'dist/client/images/brand/logo-text.webp should exist',
  );

  // Verify core page modules are referenced in the server build output
  const serverChunksDir = join(DIST_DIR, 'server', 'chunks');
  const serverContent = [
    readFileSync(serverEntry, 'utf8'),
    ...walkFiles(serverChunksDir, ['.mjs']).map((f) => readFileSync(f, 'utf8')),
  ].join('\n');

  for (const marker of ['福岡ランナーズ基地', 'ログイン', 'ブログ']) {
    assert.ok(serverContent.includes(marker), `Built server output should include "${marker}"`);
  }
});

test('static internal links in src/pages and src/layouts resolve to known routes or assets', () => {
  ensureBuiltDist();
  const knownRoutes = collectKnownRoutes();
  const targetFiles = [
    ...walkFiles(join(SRC_DIR, 'pages'), ['.astro', '.tsx']),
    ...walkFiles(join(SRC_DIR, 'layouts'), ['.astro', '.tsx']),
  ];

  const broken: string[] = [];
  const linkAttrRegex = /\b(?:href|src)=["'](\/[^"'${}\s<>]+)["']/g;

  for (const file of targetFiles) {
    const content = readFileSync(file, 'utf8');
    let match: RegExpExecArray | null;
    while ((match = linkAttrRegex.exec(content)) !== null) {
      const target = match[1];
      if (target.startsWith('//')) continue;
      if (!isValidInternalTarget(target, knownRoutes)) {
        broken.push(`${file.replace(ROOT + '/', '')}: ${target}`);
      }
    }
  }

  assert.deepEqual(broken, [], `Broken internal links found:\n${broken.join('\n')}`);
});
