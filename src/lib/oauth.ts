import type { StateStore, OAuthState } from '@emdash-cms/auth';
// Same challenge storage contract used by EmDash's OAuth implementation (TTL: 10 minutes).
export function oauthStateStore(db: NonNullable<App.Locals['emdash']>['db']): StateStore {
  return {
    async set(state, data) {
      await db.insertInto('auth_challenges').values({ challenge: state, type: 'oauth', user_id: null, data: JSON.stringify(data), expires_at: new Date(Date.now() + 600_000).toISOString() }).execute();
    },
    async get(state) {
      const row = await db.selectFrom('auth_challenges').selectAll().where('challenge', '=', state).where('type', '=', 'oauth').executeTakeFirst();
      if (!row?.data || new Date(row.expires_at).getTime() <= Date.now()) return null;
      const parsed = JSON.parse(row.data) as OAuthState;
      return parsed.provider === 'google' && typeof parsed.redirectUri === 'string' ? parsed : null;
    },
    async delete(state) { await db.deleteFrom('auth_challenges').where('challenge', '=', state).where('type', '=', 'oauth').execute(); },
  };
}
