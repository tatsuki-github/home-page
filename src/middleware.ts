import { defineMiddleware } from 'astro:middleware';
import { isAllowedEmail, isApiPath, isPublicSitePath, isSiteAuthRequired, safeReturnPath } from './lib/access';
import { settings } from './lib/env';

export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname;
  const env = settings();
  const user = context.locals.user;
  const localDev = import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(context.url.hostname);
  const allowed = !!user && !user.disabled && (isAllowedEmail(user.email, env.ADMIN_EMAILS) || (localDev && user.email === 'dev@emdash.local'));
  if (user && !allowed) {
    context.session?.destroy();
    return new Response('このアカウントにはアクセス権がありません。', { status: 403, headers: { 'Cache-Control': 'private, no-store' } });
  }
  if (path === '/article') return context.redirect('/blog' + context.url.search, 301);
  const siteAuthRequired = isSiteAuthRequired(env.SITE_AUTH_REQUIRED);
  if (!isPublicSitePath(path, siteAuthRequired) && !allowed && !(localDev && path === '/_emdash/api/auth/dev-bypass')) {
    if (isApiPath(path)) {
      return Response.json({ success: false, error: { code: 'NOT_AUTHENTICATED', message: 'ログインしてください。' } }, { status: 401, headers: { 'Cache-Control': 'private, no-store' } });
    }
    return context.redirect('/login?callbackUrl=' + encodeURIComponent(safeReturnPath(path + context.url.search)));
  }
  const redirects: Record<string, string> = { '/stadium': '/runspot/stadium', '/trainingpage': '/runspot', '/posts/221001': '/posts/22_10_01', '/admin': '/_emdash/admin', '/admin/images': '/_emdash/admin/media', '/posts': '/blog' };
  if (redirects[path]) return context.redirect(redirects[path] + context.url.search, 301);
  const response = await next();
  // OAuth consent uses Response.redirect(), whose headers are immutable.
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'private, no-store');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
});
