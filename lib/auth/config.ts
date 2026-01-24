import { NextAuthConfig } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';

export const authConfig: NextAuthConfig = {
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
        const hashedPassword = process.env.ADMIN_PASSWORD_HASH;

        // メールアドレスの確認
        if (credentials.email !== adminEmail) {
          return null;
        }

        // パスワードの確認
        let isValid = false;
        if (hashedPassword) {
          // ハッシュ化されたパスワードと比較
          isValid = await bcrypt.compare(credentials.password as string, hashedPassword);
        } else {
          // プレーンテキストのパスワードと比較（開発用）
          isValid = credentials.password === adminPassword;
        }

        if (!isValid) {
          return null;
        }

        return {
          id: '1',
          email: adminEmail,
        };
      },
    }),
  ],
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnAdmin = nextUrl.pathname.startsWith('/admin');
      
      if (isOnAdmin) {
        if (isLoggedIn) return true;
        return false; // 未認証ユーザーはリダイレクト
      }
      return true;
    },
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30日
  },
  secret: process.env.AUTH_SECRET,
};

