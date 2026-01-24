import { auth } from '@/app/api/auth/[...nextauth]/route';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 管理画面へのアクセスを保護
  if (pathname.startsWith('/admin')) {
    const session = await auth();
    
    if (!session) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * 以下のパスをマッチ:
     * - /admin (管理画面)
     * - /admin/:path* (管理画面のサブパス)
     */
    '/admin/:path*',
  ],
};

