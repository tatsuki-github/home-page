import { env } from 'cloudflare:workers';
export function settings() { return env as unknown as Record<string, string | undefined>; }
