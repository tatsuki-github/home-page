import { env } from 'cloudflare:workers';
import type { GeocodeCacheDb } from './runspot-geocode';

export function settings(): Record<string, string | undefined> {
  return env as unknown as Record<string, string | undefined>;
}

export function readEnvString(key: string): string {
  const raw = (env as unknown as Record<string, unknown>)[key];
  return typeof raw === 'string' ? raw.trim() : '';
}

export function database(): GeocodeCacheDb | null {
  const candidate = (env as unknown as { DB?: unknown }).DB;
  if (candidate && typeof candidate === 'object' && 'prepare' in candidate && typeof (candidate as { prepare?: unknown }).prepare === 'function') {
    return candidate as GeocodeCacheDb;
  }
  return null;
}
