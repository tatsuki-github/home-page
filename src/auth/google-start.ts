import type { APIRoute } from 'astro';
import { createAuthorizationUrl } from '@emdash-cms/auth';
import { oauthStateStore } from '../lib/oauth';
import { settings } from '../lib/env';
import { safeReturnPath } from '../lib/access';
export const GET: APIRoute = async ({ locals, session, url, redirect }) => {
  const config = settings();
  if (!locals.emdash?.db || !session || !config.GOOGLE_CLIENT_ID || !config.GOOGLE_CLIENT_SECRET || !config.ADMIN_EMAILS) return new Response('Google認証が設定されていません。', { status: 503 });
  const { url: authUrl, state } = await createAuthorizationUrl({ baseUrl: (config.EMDASH_SITE_URL || url.origin) + '/_emdash', providers: { google: { clientId: config.GOOGLE_CLIENT_ID, clientSecret: config.GOOGLE_CLIENT_SECRET } } }, 'google', oauthStateStore(locals.emdash.db));
  session.set('googleOAuthState', state);
  session.set('loginReturnPath', safeReturnPath(url.searchParams.get('callbackUrl')));
  const target = new URL(authUrl); target.searchParams.set('hl', 'ja'); target.searchParams.set('prompt', 'select_account');
  return redirect(target.toString());
};
