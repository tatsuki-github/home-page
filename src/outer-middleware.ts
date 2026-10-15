import { defineMiddleware } from 'astro:middleware';
import { isDisabledAuthPath } from './lib/access';
// Runs outside EmDash so public setup and alternate authentication routes cannot bypass Google.
export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname;
  const localDev = import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(context.url.hostname);
  if (isDisabledAuthPath(path) && !(localDev && path === '/_emdash/api/auth/dev-bypass')) {
    return Response.json({ success: false, error: { code: 'FORBIDDEN', message: 'Googleログインを使用してください。' } }, { status: 403, headers: { 'Cache-Control': 'private, no-store' } });
  }
  return next();
});
