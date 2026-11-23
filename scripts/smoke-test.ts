const BASE_URL = (process.env.SMOKE_BASE_URL || 'https://fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev').replace(/\/+$/, '');

interface PageCheck {
  path: string;
  expectedStatuses: number[];
  titleIncludes?: string;
  bodyIncludes?: string;
  checkInternalLinks?: boolean;
}

const CHECKS: PageCheck[] = [
  {
    path: '/blog',
    expectedStatuses: [200],
    titleIncludes: 'ブログ',
    bodyIncludes: '<main',
    checkInternalLinks: true,
  },
  {
    path: '/login',
    expectedStatuses: [200],
    titleIncludes: 'ログイン',
    bodyIncludes: 'Google でログイン',
  },
  {
    path: '/_emdash/api/health',
    expectedStatuses: [200],
  },
  {
    path: '/robots.txt',
    expectedStatuses: [200],
  },
  {
    path: '/sitemap.xml',
    expectedStatuses: [200],
    bodyIncludes: '/blog',
  },
  {
    path: '/',
    expectedStatuses: [200, 301, 302, 303, 307, 308],
  },
];

function extractInternalLinks(html: string): string[] {
  const links = new Set<string>();
  const attrRegex = /\bhref=["'](\/[^"'#\s>]*)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(html)) !== null) {
    const href = match[1];
    if (href.startsWith('//')) continue;
    links.add(href);
  }
  return Array.from(links);
}

async function run(): Promise<void> {
  const failures: string[] = [];

  for (const check of CHECKS) {
    const url = `${BASE_URL}${check.path}`;
    try {
      const res = await fetch(url, { redirect: 'manual' });
      if (!check.expectedStatuses.includes(res.status)) {
        failures.push(`${check.path}: expected status ${check.expectedStatuses.join('|')}, got ${res.status}`);
        continue;
      }

      const body = await res.text();
      if (check.titleIncludes) {
        const titleMatch = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        const title = titleMatch?.[1] ?? '';
        if (!title.includes(check.titleIncludes)) {
          failures.push(`${check.path}: <title> "${title}" does not include "${check.titleIncludes}"`);
        }
      }
      if (check.bodyIncludes && !body.includes(check.bodyIncludes)) {
        failures.push(`${check.path}: response body missing "${check.bodyIncludes}"`);
      }

      if (check.checkInternalLinks) {
        const links = extractInternalLinks(body).slice(0, 30);
        for (const link of links) {
          const linkRes = await fetch(`${BASE_URL}${link}`, { redirect: 'manual' });
          if (linkRes.status >= 400) {
            failures.push(`${check.path}: internal link ${link} returned HTTP ${linkRes.status}`);
          }
        }
      }

      console.log(`OK ${check.path} -> HTTP ${res.status}`);
    } catch (err) {
      failures.push(`${check.path}: request failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  if (failures.length > 0) {
    console.error('Smoke test failures:');
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }

  console.log('All post-deploy smoke checks passed.');
}

run();
