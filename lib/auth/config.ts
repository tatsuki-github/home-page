import { NextAuthConfig } from 'next-auth';
import Google from 'next-auth/providers/google';

export const authConfig: NextAuthConfig = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      authorization: {
        params: {
          // Google の認証ページ表示言語を日本語に指定
          hl: 'ja',
          // OpenID の ui_locales も念のため指定
          ui_locales: 'ja',
        },
      },
    }),
  ],
  pages: {
    signIn: '/login',
  },
  callbacks: {
    // OAuth サインイン時に許可されたメールのみログインを許可する
    async signIn({ user, account, profile }) {
      const adminEmailsEnv = process.env.ADMIN_EMAILS || 'admin@example.com';
      const adminEmails = adminEmailsEnv
        .split(',')
        .map(email => email.trim())
        .filter(email => email.length > 0)
        .map(email => email.toLowerCase());

      const email = (profile?.email || user?.email || '').toString().toLowerCase();
      if (!email) return false;
      return adminEmails.includes(email);
    },
    async jwt({ token, user }) {
      if (user?.email) token.email = user.email;
      return token;
    },
    async session({ session, token }) {
      if (token?.email) session.user = { ...(session.user || {}), email: token.email } as any;
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const pathname = nextUrl.pathname;

      // サイト保護の例外パス（ログインページや静的資産など）
      const allowList = [
        '/.swa',
        '/_next',
        '/api',
        '/static',
        '/favicon.ico',
        '/login',
        '/api/auth',
        '/images',
        '/robots.txt',
        '/sitemap.xml',
      ];

      for (const prefix of allowList) {
        if (pathname.startsWith(prefix)) return true;
      }

      // それ以外はログインが必要
      return isLoggedIn;
    },
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30日
  },
  secret: process.env.AUTH_SECRET,
};

