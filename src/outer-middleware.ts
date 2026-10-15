import { defineMiddleware } from 'astro:middleware';
import { isDisabledAuthPath, safeReturnPath } from './lib/access';
// Runs outside EmDash so public setup and alternate authentication routes cannot bypass Google.
export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname;
  // Preserve MCP consent parameters before EmDash's setup/login redirects run.
  if (/^\/_emdash\/admin\/(login|setup|signup)(\/|$)/.test(path)) {
    const callback = safeReturnPath(context.url.searchParams.get('redirect') || '/_emdash/admin/');
    return context.redirect('/login?callbackUrl=' + encodeURIComponent(callback));
  }
  const localDev = import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(context.url.hostname);
  if (isDisabledAuthPath(path) && !(localDev && path === '/_emdash/api/auth/dev-bypass')) {
    return Response.json({ success: false, error: { code: 'FORBIDDEN', message: 'Googleログインを使用してください。' } }, { status: 403, headers: { 'Cache-Control': 'private, no-store' } });
  }
  return next();
});
