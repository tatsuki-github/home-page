import type { APIRoute } from 'astro';
import { handleOAuthCallback, Role } from '@emdash-cms/auth';
import { createKyselyAdapter } from '@emdash-cms/auth/adapters/kysely';
import { OptionsRepository } from 'emdash';
import { oauthStateStore } from '../lib/oauth';
import { settings } from '../lib/env';
import { isAllowedEmail, safeReturnPath } from '../lib/access';
export const GET: APIRoute = async ({ locals, session, url, redirect }) => {
  const config = settings();
  const code = url.searchParams.get('code'); const state = url.searchParams.get('state');
  const expectedState = await session?.get('googleOAuthState');
  session?.delete('googleOAuthState');
  if (!locals.emdash?.db || !session || !code || !state || state !== expectedState || !config.GOOGLE_CLIENT_ID || !config.GOOGLE_CLIENT_SECRET) return redirect('/login?error=oauth');
  try {
    const user = await handleOAuthCallback({ baseUrl: (config.EMDASH_SITE_URL || url.origin) + '/_emdash', providers: { google: { clientId: config.GOOGLE_CLIENT_ID, clientSecret: config.GOOGLE_CLIENT_SECRET } }, canSelfSignup: async (email) => isAllowedEmail(email, config.ADMIN_EMAILS) ? { allowed: true, role: Role.ADMIN } : null }, createKyselyAdapter(locals.emdash.db as unknown as Parameters<typeof createKyselyAdapter>[0]), 'google', code, state, oauthStateStore(locals.emdash.db));
    if (!isAllowedEmail(user.email, config.ADMIN_EMAILS) || user.disabled || !user.emailVerified) return redirect('/login?error=forbidden');
    await new OptionsRepository(locals.emdash.db).set('emdash:setup_complete', true);
    session.set('user', { id: user.id });
    const path = safeReturnPath(await session.get('loginReturnPath') as string | undefined);
    session.delete('loginReturnPath');
    return redirect(path);
  } catch (error) {
    console.error('Google sign-in failed', error instanceof Error ? error.name : 'OAuthError');
    return redirect('/login?error=oauth');
  }
};
