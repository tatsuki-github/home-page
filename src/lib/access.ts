/** Mirrors the legacy middleware: only the blog archive and static assets are public. */
export function adminEmails(value: unknown): Set<string> {
  return new Set(typeof value === 'string' ? value.split(',').map(v => v.trim().toLowerCase()).filter(Boolean) : []);
}
export function isAllowedEmail(email: string | undefined, allowlist: unknown): boolean {
  return !!email && adminEmails(allowlist).has(email.toLowerCase());
}
export function safeReturnPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\r\n]/.test(value)) return '/';
  try { const url = new URL(value, 'https://local.invalid'); return url.origin === 'https://local.invalid' ? url.pathname + url.search : '/'; } catch { return '/'; }
}
export function isPublicSitePath(path: string): boolean {
  return /^\/blog\/?$/.test(path) || path === '/login' || path === '/robots.txt' || path === '/sitemap.xml' ||
    path === '/favicon.ico' || /^\/(?:_astro|images|fonts)\//.test(path) || path === '/_emdash/api/health' ||
    path.startsWith('/_emdash/api/media/file/') || /^\/_emdash\/api\/auth\/oauth\/google(?:\/callback)?\/?$/.test(path) ||
    path === '/_emdash/api/auth/logout';
}
export function isDisabledAuthPath(path: string): boolean {
  return path.startsWith('/_emdash/api/setup') || (path.startsWith('/_emdash/api/auth/') &&
    !/^\/_emdash\/api\/auth\/(?:oauth\/google(?:\/callback)?\/?|logout\/?)$/.test(path));
}
