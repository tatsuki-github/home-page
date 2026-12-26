import {
  parseCoordinatePair,
  type LatLng,
  type RunspotMapCandidate,
  type RunspotMapSpot,
} from './runspot-map';

/**
 * Google Maps Platform 利用規約の緯度経度キャッシュ上限（30日）を遵守するため
 * マージンを取って 25 日を TTL とする。
 */
export const GEOCODE_CACHE_TTL_MS = 25 * 24 * 60 * 60 * 1000;

/** 該当なし（ZERO_RESULTS）のネガティブキャッシュ TTL（24時間） */
export const GEOCODE_NEGATIVE_TTL_MS = 24 * 60 * 60 * 1000;

const DEFAULT_MAX_REQUESTS_PER_RENDER = 15;
const DEFAULT_CONCURRENCY = 4;
const DEFAULT_TIMEOUT_MS = 4000;
const D1_IN_CLAUSE_CHUNK_SIZE = 50;

const FATAL_GOOGLE_API_STATUSES = new Set([
  'REQUEST_DENIED',
  'OVER_DAILY_LIMIT',
  'OVER_QUERY_LIMIT',
]);

export interface GeocodeCacheStatement {
  bind(...values: unknown[]): GeocodeCacheStatement;
  run(): Promise<unknown>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
}

export interface GeocodeCacheDb {
  prepare(query: string): GeocodeCacheStatement;
  batch?(statements: GeocodeCacheStatement[]): Promise<unknown[]>;
}

interface GeocodeCacheRow {
  address_key: string;
  lat: number | null;
  lng: number | null;
  status: string;
  formatted_address: string | null;
  fetched_at: number;
  expires_at: number;
}

type GeocodeFetchOutcome =
  | { readonly kind: 'ok'; readonly coords: LatLng; readonly formattedAddress: string | null }
  | { readonly kind: 'zero_results' }
  | { readonly kind: 'error'; readonly reason: string; readonly abortBatch: boolean };

export interface ResolveRunspotSpotsOptions {
  readonly db: GeocodeCacheDb | null;
  readonly apiKey: string | undefined;
  readonly fetchImpl?: typeof fetch;
  readonly now?: () => number;
  readonly maxRequestsPerRender?: number;
  readonly concurrency?: number;
  readonly timeoutMs?: number;
}

export interface ResolveRunspotSpotsResult {
  readonly spots: readonly RunspotMapSpot[];
  readonly unresolvedCount: number;
}

const CREATE_CACHE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS runspot_geocode_cache (
  address_key TEXT PRIMARY KEY,
  lat REAL,
  lng REAL,
  status TEXT NOT NULL,
  formatted_address TEXT,
  fetched_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
)`;

const CREATE_EXPIRES_INDEX_SQL =
  'CREATE INDEX IF NOT EXISTS idx_runspot_geocode_cache_expires_at ON runspot_geocode_cache(expires_at)';

const DELETE_EXPIRED_SQL = 'DELETE FROM runspot_geocode_cache WHERE expires_at <= ?';

const UPSERT_CACHE_SQL = `
INSERT INTO runspot_geocode_cache (
  address_key, lat, lng, status, formatted_address, fetched_at, expires_at
) VALUES (?, ?, ?, ?, ?, ?, ?)
ON CONFLICT(address_key) DO UPDATE SET
  lat = excluded.lat,
  lng = excluded.lng,
  status = excluded.status,
  formatted_address = excluded.formatted_address,
  fetched_at = excluded.fetched_at,
  expires_at = excluded.expires_at`;

// Isolate 単位で DDL を 1 回に抑え、毎リクエストの書込ロックを回避する
const initializedDbs = new WeakSet<GeocodeCacheDb>();
const lastPrunedAtByDb = new WeakMap<GeocodeCacheDb, number>();
const PERIODIC_PRUNE_INTERVAL_MS = 24 * 60 * 60 * 1000;

async function ensureCacheTableOnce(db: GeocodeCacheDb): Promise<boolean> {
  if (initializedDbs.has(db)) return true;
  try {
    await db.prepare(CREATE_CACHE_TABLE_SQL).run();
    await db.prepare(CREATE_EXPIRES_INDEX_SQL).run();
    initializedDbs.add(db);
    return true;
  } catch (err) {
    console.warn('[runspot-geocode] failed to ensure cache table:', err instanceof Error ? err.message : 'unknown');
    return false;
  }
}

async function pruneExpiredCache(db: GeocodeCacheDb, nowMs: number): Promise<void> {
  try {
    await db.prepare(DELETE_EXPIRED_SQL).bind(nowMs).run();
  } catch (err) {
    console.warn('[runspot-geocode] failed to prune expired cache:', err instanceof Error ? err.message : 'unknown');
  }
}

interface CacheBatchReadResult {
  readonly validRows: Map<string, GeocodeCacheRow>;
  readonly sawExpiredRow: boolean;
}

async function readCacheBatch(
  db: GeocodeCacheDb,
  keys: readonly string[],
  nowMs: number,
): Promise<CacheBatchReadResult> {
  const validRows = new Map<string, GeocodeCacheRow>();
  let sawExpiredRow = false;
  if (keys.length === 0) return { validRows, sawExpiredRow };

  for (let i = 0; i < keys.length; i += D1_IN_CLAUSE_CHUNK_SIZE) {
    const chunk = keys.slice(i, i + D1_IN_CLAUSE_CHUNK_SIZE);
    const placeholders = chunk.map(() => '?').join(', ');
    const sql = `SELECT address_key, lat, lng, status, formatted_address, fetched_at, expires_at FROM runspot_geocode_cache WHERE address_key IN (${placeholders})`;
    try {
      const response = await db.prepare(sql).bind(...chunk).all<GeocodeCacheRow>();
      for (const row of response.results ?? []) {
        if (typeof row.expires_at === 'number' && row.expires_at > nowMs) {
          validRows.set(row.address_key, row);
        } else {
          sawExpiredRow = true;
        }
      }
    } catch (err) {
      console.warn('[runspot-geocode] cache batch read failed:', err instanceof Error ? err.message : 'unknown');
    }
  }
  return { validRows, sawExpiredRow };
}

async function writeCacheRows(
  db: GeocodeCacheDb,
  rows: readonly GeocodeCacheRow[],
): Promise<void> {
  if (rows.length === 0) return;
  try {
    const statements = rows.map((row) =>
      db
        .prepare(UPSERT_CACHE_SQL)
        .bind(
          row.address_key,
          row.lat,
          row.lng,
          row.status,
          row.formatted_address,
          row.fetched_at,
          row.expires_at,
        ),
    );
    if (typeof db.batch === 'function') {
      await db.batch(statements);
    } else {
      for (const stmt of statements) {
        await stmt.run();
      }
    }
  } catch (err) {
    console.warn('[runspot-geocode] cache write failed:', err instanceof Error ? err.message : 'unknown');
  }
}

function isGoogleGeocodePayload(value: unknown): value is {
  status?: string;
  results?: Array<{
    formatted_address?: string;
    geometry?: { location?: { lat?: number; lng?: number } };
  }>;
} {
  return value !== null && typeof value === 'object';
}

async function geocodeAddressViaGoogle(
  addressQuery: string,
  apiKey: string,
  fetchImpl: typeof fetch,
  timeoutMs: number,
): Promise<GeocodeFetchOutcome> {
  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
  url.searchParams.set('address', addressQuery);
  url.searchParams.set('language', 'ja');
  url.searchParams.set('region', 'jp');
  url.searchParams.set('components', 'country:JP');
  url.searchParams.set('key', apiKey);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url.toString(), {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      return {
        kind: 'error',
        reason: `http_${response.status}`,
        abortBatch: response.status === 401 || response.status === 403 || response.status === 429,
      };
    }
    const payload: unknown = await response.json();
    if (!isGoogleGeocodePayload(payload)) {
      return { kind: 'error', reason: 'invalid_json', abortBatch: false };
    }
    if (payload.status === 'ZERO_RESULTS') {
      return { kind: 'zero_results' };
    }
    if (payload.status !== 'OK') {
      const status = payload.status ?? 'unknown';
      return {
        kind: 'error',
        reason: `api_${status}`,
        abortBatch: FATAL_GOOGLE_API_STATUSES.has(status),
      };
    }
    const first = payload.results?.[0];
    const coords = parseCoordinatePair(first?.geometry?.location?.lat, first?.geometry?.location?.lng);
    if (!coords) {
      return { kind: 'zero_results' };
    }
    return {
      kind: 'ok',
      coords,
      formattedAddress: typeof first?.formatted_address === 'string' ? first.formatted_address : null,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return { kind: 'error', reason: isAbort ? 'timeout' : 'network_error', abortBatch: false };
  } finally {
    clearTimeout(timer);
  }
}

async function runWithConcurrency<T>(
  items: readonly T[],
  rawConcurrency: number,
  shouldStop: () => boolean,
  worker: (item: T) => Promise<void>,
): Promise<void> {
  if (items.length === 0) return;
  const normalized = Number.isFinite(rawConcurrency)
    ? Math.floor(rawConcurrency)
    : DEFAULT_CONCURRENCY;
  const workerCount = Math.max(1, Math.min(normalized, items.length));
  let cursor = 0;

  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (cursor < items.length && !shouldStop()) {
        const index = cursor++;
        await worker(items[index]);
      }
    }),
  );
}

export async function resolveRunspotMapSpots(
  candidates: readonly RunspotMapCandidate[],
  options: ResolveRunspotSpotsOptions,
): Promise<ResolveRunspotSpotsResult> {
  const nowMs = (options.now ?? Date.now)();
  const fetchImpl = options.fetchImpl ?? fetch;
  const maxRequests = Number.isFinite(options.maxRequestsPerRender)
    ? Math.max(0, Math.floor(options.maxRequestsPerRender!))
    : DEFAULT_MAX_REQUESTS_PER_RENDER;
  const concurrency = options.concurrency ?? DEFAULT_CONCURRENCY;
  const timeoutMs = Number.isFinite(options.timeoutMs) && options.timeoutMs! > 0
    ? options.timeoutMs!
    : DEFAULT_TIMEOUT_MS;
  const apiKey = options.apiKey?.trim() ?? '';

  // 明示座標のない候補からユニークなジオコーディング対象住所を抽出
  const uniqueQueries: string[] = [];
  const seenQueries = new Set<string>();
  for (const candidate of candidates) {
    if (candidate.explicitCoords || !candidate.geocodeQuery) continue;
    if (!seenQueries.has(candidate.geocodeQuery)) {
      seenQueries.add(candidate.geocodeQuery);
      uniqueQueries.push(candidate.geocodeQuery);
    }
  }

  let cacheAvailable = false;
  let cachedRows = new Map<string, GeocodeCacheRow>();
  let sawExpiredRow = false;

  if (uniqueQueries.length > 0 && options.db) {
    cacheAvailable = await ensureCacheTableOnce(options.db);
    if (cacheAvailable) {
      const batchRead = await readCacheBatch(options.db, uniqueQueries, nowMs);
      cachedRows = batchRead.validRows;
      sawExpiredRow = batchRead.sawExpiredRow;
    }
  }

  const resolvedByQuery = new Map<string, LatLng>();
  const missingQueries: string[] = [];

  for (const query of uniqueQueries) {
    const cached = cachedRows.get(query);
    if (cached) {
      if (cached.status === 'ok') {
        const coords = parseCoordinatePair(cached.lat, cached.lng);
        if (coords) {
          resolvedByQuery.set(query, coords);
          continue;
        }
        // 破損した ok 行はキャッシュミス扱いで再取得へフォールバック
      } else {
        // status === 'zero_results' はネガティブキャッシュヒットのため再問い合わせしない
        continue;
      }
    }
    missingQueries.push(query);
  }

  // 期限切れ行を検知した場合、または前回クリーンアップから 24 時間以上経過した場合にのみインデックス付き DELETE を実行
  // （30日規約準拠 & 孤立した旧キャッシュ行の定期回収 & 通常ヒット時は読み取り専用を維持）
  const lastPruned = options.db ? lastPrunedAtByDb.get(options.db) : undefined;
  const shouldPeriodicPrune =
    lastPruned !== undefined && nowMs - lastPruned >= PERIODIC_PRUNE_INTERVAL_MS;
  if (cacheAvailable && options.db && (sawExpiredRow || shouldPeriodicPrune)) {
    await pruneExpiredCache(options.db, nowMs);
    lastPrunedAtByDb.set(options.db, nowMs);
  } else if (cacheAvailable && options.db && lastPruned === undefined) {
    lastPrunedAtByDb.set(options.db, nowMs);
  }

  const rowsToPersist: GeocodeCacheRow[] = [];

  if (apiKey && missingQueries.length > 0 && maxRequests > 0) {
    const queriesToFetch = missingQueries.slice(0, maxRequests);
    let batchAborted = false;

    await runWithConcurrency(
      queriesToFetch,
      concurrency,
      () => batchAborted,
      async (query) => {
        const outcome = await geocodeAddressViaGoogle(query, apiKey, fetchImpl, timeoutMs);
        if (outcome.kind === 'ok') {
          resolvedByQuery.set(query, outcome.coords);
          rowsToPersist.push({
            address_key: query,
            lat: outcome.coords.lat,
            lng: outcome.coords.lng,
            status: 'ok',
            formatted_address: outcome.formattedAddress,
            fetched_at: nowMs,
            expires_at: nowMs + GEOCODE_CACHE_TTL_MS,
          });
        } else if (outcome.kind === 'zero_results') {
          rowsToPersist.push({
            address_key: query,
            lat: null,
            lng: null,
            status: 'zero_results',
            formatted_address: null,
            fetched_at: nowMs,
            expires_at: nowMs + GEOCODE_NEGATIVE_TTL_MS,
          });
        } else {
          if (outcome.abortBatch) {
            batchAborted = true;
          }
          // 一時障害・認証エラーはキャッシュせず次回設定修正後に再試行する
          console.warn('[runspot-geocode] geocoding skipped:', outcome.reason);
        }
      },
    );

    if (cacheAvailable && options.db && rowsToPersist.length > 0) {
      await writeCacheRows(options.db, rowsToPersist);
    }
  }

  const spots: RunspotMapSpot[] = [];
  let unresolvedCount = 0;

  for (const candidate of candidates) {
    if (candidate.explicitCoords) {
      spots.push({
        slug: candidate.slug,
        title: candidate.title,
        href: candidate.href,
        category: candidate.category,
        categoryLabel: candidate.categoryLabel,
        lat: candidate.explicitCoords.lat,
        lng: candidate.explicitCoords.lng,
        address: candidate.address,
        thumbnail: candidate.thumbnail,
        coordinateSource: 'explicit',
      });
      continue;
    }

    const coords = candidate.geocodeQuery ? resolvedByQuery.get(candidate.geocodeQuery) : undefined;
    if (coords) {
      spots.push({
        slug: candidate.slug,
        title: candidate.title,
        href: candidate.href,
        category: candidate.category,
        categoryLabel: candidate.categoryLabel,
        lat: coords.lat,
        lng: coords.lng,
        address: candidate.address,
        thumbnail: candidate.thumbnail,
        coordinateSource: 'geocoded',
      });
    } else {
      unresolvedCount += 1;
    }
  }

  return { spots, unresolvedCount };
}
