import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GEOCODE_CACHE_TTL_MS,
  GEOCODE_NEGATIVE_TTL_MS,
  resolveRunspotMapSpots,
  type GeocodeCacheDb,
} from '../src/lib/runspot-geocode';
import type { RunspotMapCandidate } from '../src/lib/runspot-map';

interface CacheRow {
  address_key: string;
  lat: number | null;
  lng: number | null;
  status: string;
  formatted_address: string | null;
  fetched_at: number;
  expires_at: number;
}

function createMockDb(initialRows: CacheRow[] = []): GeocodeCacheDb & {
  rows: Map<string, CacheRow>;
  queries: string[];
  batchCallCount: number;
} {
  const rows = new Map<string, CacheRow>(initialRows.map((r) => [r.address_key, r]));
  const queries: string[] = [];

  const db: GeocodeCacheDb & { rows: Map<string, CacheRow>; queries: string[]; batchCallCount: number } = {
    rows,
    queries,
    batchCallCount: 0,
    async batch(statements) {
      db.batchCallCount += 1;
      const results: unknown[] = [];
      for (const stmt of statements) {
        results.push(await stmt.run());
      }
      return results;
    },
    prepare(sql: string) {
      let boundArgs: unknown[] = [];
      const stmt = {
        bind(...args: unknown[]) {
          boundArgs = args;
          return stmt;
        },
        async run() {
          queries.push(sql);
          if (/CREATE TABLE/i.test(sql)) {
            return { success: true };
          }
          if (/DELETE FROM runspot_geocode_cache WHERE expires_at <= \?/i.test(sql)) {
            const cutoff = Number(boundArgs[0]);
            for (const [key, row] of rows.entries()) {
              if (row.expires_at <= cutoff) rows.delete(key);
            }
            return { success: true };
          }
          if (/INSERT INTO runspot_geocode_cache/i.test(sql)) {
            const [address_key, lat, lng, status, formatted_address, fetched_at, expires_at] = boundArgs;
            rows.set(String(address_key), {
              address_key: String(address_key),
              lat: lat === null ? null : Number(lat),
              lng: lng === null ? null : Number(lng),
              status: String(status),
              formatted_address: formatted_address === null ? null : String(formatted_address),
              fetched_at: Number(fetched_at),
              expires_at: Number(expires_at),
            });
            return { success: true };
          }
          return { success: true };
        },
        async all<T>() {
          queries.push(sql);
          if (/SELECT .* FROM runspot_geocode_cache WHERE address_key IN/i.test(sql)) {
            const keys = new Set(boundArgs.map(String));
            const results = [...rows.values()].filter((r) => keys.has(r.address_key));
            return { results: results as T[] };
          }
          return { results: [] as T[] };
        },
      };
      return stmt;
    },
  };

  return db;
}

function makeCandidate(overrides: Partial<RunspotMapCandidate> = {}): RunspotMapCandidate {
  return {
    slug: 'sample-spot',
    title: 'サンプル公園',
    href: '/posts/sample-spot',
    category: 'training',
    categoryLabel: '公園・練習場所',
    address: '福岡県福岡市中央区大濠公園1-2',
    geocodeQuery: '福岡県福岡市中央区大濠公園1-2',
    explicitCoords: null,
    ...overrides,
  };
}

test('explicit coordinates take precedence without calling geocoding API or D1', async () => {
  const db = createMockDb();
  let fetchCalled = 0;
  const mockFetch = async () => {
    fetchCalled++;
    return new Response('{}');
  };

  const result = await resolveRunspotMapSpots(
    [
      makeCandidate({
        slug: 'explicit-park',
        explicitCoords: { lat: 33.5861, lng: 130.3764 },
      }),
    ],
    {
      db,
      apiKey: 'dummy-key',
      fetchImpl: mockFetch as typeof fetch,
      now: () => 1_700_000_000_000,
    },
  );

  assert.equal(fetchCalled, 0);
  assert.equal(result.spots.length, 1);
  assert.equal(result.spots[0].coordinateSource, 'explicit');
  assert.equal(result.spots[0].lat, 33.5861);
  assert.equal(result.spots[0].lng, 130.3764);
});

test('uses valid D1 cache hit without calling external geocoding API', async () => {
  const now = 1_700_000_000_000;
  const db = createMockDb([
    {
      address_key: '福岡県福岡市中央区大濠公園1-2',
      lat: 33.5861,
      lng: 130.3764,
      status: 'ok',
      formatted_address: '日本、〒810-0051 福岡県福岡市中央区大濠公園１−２',
      fetched_at: now - 1000,
      expires_at: now + 10_000,
    },
  ]);

  let fetchCalled = 0;
  const mockFetch = async () => {
    fetchCalled++;
    return new Response('{}');
  };

  const result = await resolveRunspotMapSpots([makeCandidate()], {
    db,
    apiKey: 'dummy-key',
    fetchImpl: mockFetch as typeof fetch,
    now: () => now,
  });

  assert.equal(fetchCalled, 0);
  assert.equal(result.spots.length, 1);
  assert.equal(result.spots[0].coordinateSource, 'geocoded');
  assert.equal(result.spots[0].lat, 33.5861);
});

test('deletes expired cache entries (30-day compliance), fetches from Google Geocoding API, and stores with <= 30-day TTL', async () => {
  const now = 1_700_000_000_000;
  assert.ok(GEOCODE_CACHE_TTL_MS < 30 * 24 * 60 * 60 * 1000, 'TTL must be strictly less than 30 days');

  const db = createMockDb([
    {
      address_key: '福岡県福岡市中央区大濠公園1-2',
      lat: 33.0,
      lng: 130.0,
      status: 'ok',
      formatted_address: 'old',
      fetched_at: now - GEOCODE_CACHE_TTL_MS - 10_000,
      expires_at: now - 1,
    },
    {
      address_key: '福岡県古い住所',
      lat: 33.1,
      lng: 130.1,
      status: 'ok',
      formatted_address: 'expired',
      fetched_at: now - GEOCODE_CACHE_TTL_MS - 10_000,
      expires_at: now - 5,
    },
  ]);

  let requestedUrl = '';
  const mockFetch = async (input: string | URL) => {
    requestedUrl = String(input);
    return Response.json({
      status: 'OK',
      results: [
        {
          formatted_address: '日本、福岡県福岡市中央区大濠公園1-2',
          geometry: { location: { lat: 33.5862, lng: 130.3765 } },
        },
      ],
    });
  };

  const result = await resolveRunspotMapSpots([makeCandidate()], {
    db,
    apiKey: 'test-geocode-key',
    fetchImpl: mockFetch as typeof fetch,
    now: () => now,
  });

  assert.match(requestedUrl, /maps\.googleapis\.com\/maps\/api\/geocode\/json/);
  assert.match(requestedUrl, /language=ja/);
  assert.match(requestedUrl, /region=jp/);
  assert.equal(result.spots.length, 1);
  assert.equal(result.spots[0].lat, 33.5862);
  assert.equal(result.spots[0].lng, 130.3765);
  // 古い期限切れエントリは削除されている
  assert.equal(db.rows.has('福岡県古い住所'), false);
  // 新規キャッシュは 25 日 TTL で保存されている
  const saved = db.rows.get('福岡県福岡市中央区大濠公園1-2');
  assert.ok(saved);
  assert.equal(saved.status, 'ok');
  assert.equal(saved.expires_at, now + GEOCODE_CACHE_TTL_MS);
});

test('caches ZERO_RESULTS negatively to prevent repeated wasted API calls', async () => {
  const now = 1_700_000_000_000;
  const db = createMockDb();
  let fetchCalled = 0;

  const mockFetch = async () => {
    fetchCalled++;
    return Response.json({ status: 'ZERO_RESULTS', results: [] });
  };

  const candidate = makeCandidate({
    slug: 'unknown-spot',
    address: '存在しない住所9999',
    geocodeQuery: '福岡県存在しない住所9999',
  });

  const first = await resolveRunspotMapSpots([candidate], {
    db,
    apiKey: 'test-key',
    fetchImpl: mockFetch as typeof fetch,
    now: () => now,
  });
  assert.equal(first.spots.length, 0);
  assert.equal(fetchCalled, 1);
  assert.equal(db.rows.get('福岡県存在しない住所9999')?.status, 'zero_results');
  assert.equal(db.rows.get('福岡県存在しない住所9999')?.expires_at, now + GEOCODE_NEGATIVE_TTL_MS);

  const second = await resolveRunspotMapSpots([candidate], {
    db,
    apiKey: 'test-key',
    fetchImpl: mockFetch as typeof fetch,
    now: () => now + 60_000,
  });
  assert.equal(second.spots.length, 0);
  assert.equal(fetchCalled, 1, 'second call should hit negative cache');
});

test('degrades gracefully when geocoding API fails or apiKey is missing', async () => {
  const db = createMockDb();
  const candidates = [
    makeCandidate({ slug: 'explicit', explicitCoords: { lat: 33.59, lng: 130.4 } }),
    makeCandidate({ slug: 'needs-geocode', geocodeQuery: '福岡県春日市原町3-1-4' }),
  ];

  const noKeyResult = await resolveRunspotMapSpots(candidates, {
    db,
    apiKey: '',
    fetchImpl: (async () => {
      throw new Error('should not be called');
    }) as typeof fetch,
  });
  assert.equal(noKeyResult.spots.length, 1);
  assert.equal(noKeyResult.spots[0].slug, 'explicit');
  assert.equal(noKeyResult.unresolvedCount, 1);

  const errorResult = await resolveRunspotMapSpots(candidates, {
    db,
    apiKey: 'test-key',
    fetchImpl: (async () => {
      throw new Error('network down');
    }) as typeof fetch,
  });
  assert.equal(errorResult.spots.length, 1);
  assert.equal(errorResult.unresolvedCount, 1);
});

test('enforces maxRequestsPerRender cap and deduplicates identical addresses', async () => {
  const db = createMockDb();
  let fetchCalled = 0;

  const mockFetch = async () => {
    fetchCalled++;
    return Response.json({
      status: 'OK',
      results: [{ geometry: { location: { lat: 33.58, lng: 130.39 } } }],
    });
  };

  const candidates = [
    makeCandidate({ slug: 'dup-1', geocodeQuery: '福岡県同じ住所1' }),
    makeCandidate({ slug: 'dup-2', geocodeQuery: '福岡県同じ住所1' }),
    makeCandidate({ slug: 'uniq-2', geocodeQuery: '福岡県別の住所2' }),
    makeCandidate({ slug: 'uniq-3', geocodeQuery: '福岡県別の住所3' }),
  ];

  const result = await resolveRunspotMapSpots(candidates, {
    db,
    apiKey: 'test-key',
    fetchImpl: mockFetch as typeof fetch,
    maxRequestsPerRender: 2,
  });

  assert.equal(fetchCalled, 2);
  // dup-1 & dup-2 share the same geocoded query, plus uniq-2 = 3 resolved, uniq-3 deferred
  assert.equal(result.spots.length, 3);
  assert.equal(result.unresolvedCount, 1);
  assert.equal(db.batchCallCount, 1, 'should persist new cache rows in a single D1 batch');
});

test('runs DDL only once per DB instance and skips DELETE on clean cache hits', async () => {
  const now = 1_700_000_000_000;
  const db = createMockDb([
    {
      address_key: '福岡県福岡市中央区大濠公園1-2',
      lat: 33.5861,
      lng: 130.3764,
      status: 'ok',
      formatted_address: '日本、福岡県福岡市中央区大濠公園1-2',
      fetched_at: now - 1000,
      expires_at: now + GEOCODE_CACHE_TTL_MS,
    },
  ]);
  const forbidFetch = (async () => {
    throw new Error('unexpected external fetch');
  }) as typeof fetch;

  await resolveRunspotMapSpots([makeCandidate()], {
    db,
    apiKey: 'test-key',
    fetchImpl: forbidFetch,
    now: () => now,
  });
  const firstQueries = [...db.queries];
  assert.equal(firstQueries.filter((q) => /CREATE TABLE/i.test(q)).length, 1);
  assert.equal(firstQueries.filter((q) => /CREATE INDEX/i.test(q)).length, 1);
  assert.equal(firstQueries.filter((q) => /DELETE FROM/i.test(q)).length, 0);

  db.queries.length = 0;
  await resolveRunspotMapSpots([makeCandidate()], {
    db,
    apiKey: 'test-key',
    fetchImpl: forbidFetch,
    now: () => now,
  });
  assert.equal(db.queries.filter((q) => /CREATE TABLE|CREATE INDEX|DELETE FROM/i.test(q)).length, 0);
  assert.equal(db.queries.filter((q) => /SELECT/i.test(q)).length, 1);

  // 24時間経過後の再アクセス時（対象キャッシュ行自体は有効のまま）に、孤立した期限切れ行を定期クリーンアップする
  db.rows.set('福岡県孤立した古い住所', {
    address_key: '福岡県孤立した古い住所',
    lat: 33.1,
    lng: 130.1,
    status: 'ok',
    formatted_address: 'old',
    fetched_at: now - GEOCODE_CACHE_TTL_MS,
    expires_at: now + 1000,
  });
  await resolveRunspotMapSpots([makeCandidate()], {
    db,
    apiKey: 'test-key',
    fetchImpl: forbidFetch,
    now: () => now + 24 * 60 * 60 * 1000,
  });
  assert.equal(db.rows.has('福岡県孤立した古い住所'), false);
});

test('aborts remaining geocode requests when API returns REQUEST_DENIED', async () => {
  const db = createMockDb();
  let fetchCalled = 0;

  const mockFetch = async () => {
    fetchCalled++;
    return Response.json({ status: 'REQUEST_DENIED', results: [] });
  };

  const candidates = [
    makeCandidate({ slug: 's1', geocodeQuery: '福岡県住所A' }),
    makeCandidate({ slug: 's2', geocodeQuery: '福岡県住所B' }),
    makeCandidate({ slug: 's3', geocodeQuery: '福岡県住所C' }),
    makeCandidate({ slug: 's4', geocodeQuery: '福岡県住所D' }),
  ];

  const result = await resolveRunspotMapSpots(candidates, {
    db,
    apiKey: 'denied-key',
    fetchImpl: mockFetch as typeof fetch,
    concurrency: 1,
  });

  assert.equal(fetchCalled, 1, 'should short-circuit after REQUEST_DENIED');
  assert.equal(result.spots.length, 0);
  assert.equal(result.unresolvedCount, 4);
});

test('recovers from corrupted cached ok row and handles NaN concurrency safely', async () => {
  const now = 1_700_000_000_000;
  const db = createMockDb([
    {
      address_key: '福岡県福岡市中央区大濠公園1-2',
      lat: null,
      lng: null,
      status: 'ok',
      formatted_address: null,
      fetched_at: now - 1000,
      expires_at: now + 60_000,
    },
  ]);

  const mockFetch = async () =>
    Response.json({
      status: 'OK',
      results: [{ geometry: { location: { lat: 33.5861, lng: 130.3764 } } }],
    });

  const result = await resolveRunspotMapSpots([makeCandidate()], {
    db,
    apiKey: 'test-key',
    fetchImpl: mockFetch as typeof fetch,
    concurrency: Number.NaN,
    now: () => now,
  });

  assert.equal(result.spots.length, 1);
  assert.equal(result.spots[0].lat, 33.5861);
});
