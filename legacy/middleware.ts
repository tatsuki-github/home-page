import { auth } from '@/app/api/auth/[...nextauth]/route';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 除外リスト: ビルド資産、API、認証エンドポイント、ログインページ、SWAヘルスチェック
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
    '/blog',
  ];

  for (const prefix of allowList) {
    if (pathname.startsWith(prefix)) {
      return NextResponse.next();
    }
  }

  // ページ全体を保護: セッションがなければログインへリダイレクト
  const session = await auth();
  if (!session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/:path*'],
};
