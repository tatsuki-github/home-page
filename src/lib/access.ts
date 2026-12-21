// These protocol endpoints authenticate registrations and token exchanges themselves.
// Consent, MCP tools, and administrative APIs still require authentication.
const PUBLIC_MCP_OAUTH_PATHS = new Set([
  '/.well-known/oauth-protected-resource',
  '/.well-known/oauth-authorization-server/_emdash',
  '/_emdash/api/oauth/register',
  '/_emdash/api/oauth/token',
]);

/**
 * RFC 9728 / RFC 8414 OAuth discovery paths.
 * Claude and other MCP clients discover via:
 * - /.well-known/oauth-protected-resource (root and path-suffixed variants)
 * - /.well-known/oauth-authorization-server (root and path-suffixed variants)
 * - /.well-known/openid-configuration (OpenID Connect discovery)
 */
function isOAuthDiscoveryPath(path: string): boolean {
  // Root discovery (RFC 8414 §3.1)
  if (path === '/.well-known/oauth-authorization-server') return true;
  // OpenID Connect discovery (may be used as fallback)
  if (path === '/.well-known/openid-configuration') return true;
  // Path-suffixed resource metadata (RFC 9728 §3.1)
  if (hasPathPrefix(path, '/.well-known/oauth-protected-resource')) return true;
  // Path-suffixed AS metadata (RFC 8414 §3.2)
  if (path.startsWith('/.well-known/oauth-authorization-server/')) return true;
  return false;
}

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
function normalizePath(path: string): string | null {
  try {
    const decoded = decodeURIComponent(path);
    const safeForUrl = decoded
      .replace(/\\/g, '/')
      .replace(/\/{2,}/g, '/')
      .replace(/\?/g, '%3F')
      .replace(/#/g, '%23');
    if (!safeForUrl.startsWith('/')) return null;
    return new URL(safeForUrl, 'https://local.invalid').pathname.replace(/\/{2,}/g, '/');
  } catch {
    return null;
  }
}

function isAlwaysPublicPath(path: string): boolean {
  return PUBLIC_MCP_OAUTH_PATHS.has(path) || isOAuthDiscoveryPath(path) || /^\/blog\/?$/.test(path) || path === '/login' || path === '/robots.txt' || path === '/sitemap.xml' ||
    path === '/favicon.ico' || /^\/(?:_astro|images|fonts)\//.test(path) || path === '/_emdash/api/health' ||
    path.startsWith('/_emdash/api/media/file/') || /^\/_emdash\/api\/auth\/oauth\/google(?:\/callback)?\/?$/.test(path) ||
    path === '/_emdash/api/auth/logout';
}

function hasPathPrefix(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(prefix + '/');
}

/**
 * Parses SITE_AUTH_REQUIRED with fail-closed semantics:
 * returns false only when explicitly boolean false or "false".
 */
export function isSiteAuthRequired(value: unknown): boolean {
  if (value === false) return false;
  if (typeof value === 'string' && value.trim().toLowerCase() === 'false') return false;
  return true;
}

export function isProtectedControlPath(path: string): boolean {
  const normalized = normalizePath(path);
  if (!normalized) return true;
  const lower = normalized.toLowerCase();
  return hasPathPrefix(lower, '/_emdash') ||
    hasPathPrefix(lower, '/api') ||
    hasPathPrefix(lower, '/admin') ||
    hasPathPrefix(lower, '/.well-known');
}

export function isApiPath(path: string): boolean {
  const normalized = normalizePath(path);
  const candidate = (normalized ?? path.replace(/\\/g, '/').replace(/\/{2,}/g, '/')).toLowerCase();
  return hasPathPrefix(candidate, '/_emdash/api') || hasPathPrefix(candidate, '/api');
}

export function isPublicSitePath(path: string, siteAuthRequired = true): boolean {
  const normalized = normalizePath(path);
  if (!normalized) return false;
  if (isAlwaysPublicPath(normalized)) return true;
  if (siteAuthRequired) return false;
  return !isProtectedControlPath(normalized);
}

export function isDisabledAuthPath(path: string): boolean {
  const normalized = normalizePath(path);
  if (!normalized) return true;
  const lower = normalized.toLowerCase();
  return lower.startsWith('/_emdash/api/setup') || (lower.startsWith('/_emdash/api/auth/') &&
    !/^\/_emdash\/api\/auth\/(?:oauth\/google(?:\/callback)?\/?|logout\/?)$/.test(lower));
}
