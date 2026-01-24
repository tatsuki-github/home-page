import Link from 'next/link';
import { getSession } from '@/lib/auth/session';
import { Navigation } from './Navigation';
import { MobileMenu } from './MobileMenu';
import { AuthSection } from './AuthSection';

export async function Header() {
  const session = await getSession();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* 近接: ロゴとナビゲーションをグループ化 */}
          <div className="flex items-center gap-4 md:gap-8 min-w-0 flex-1">
            {/* コントラスト: ロゴ/タイトルを強調 */}
            <Link
              href="/"
              className="text-lg sm:text-xl font-bold text-black dark:text-zinc-50 hover:opacity-80 transition-opacity whitespace-nowrap flex-shrink-0"
            >
              記事投稿サイト
            </Link>
            
            {/* デスクトップナビゲーション（モバイルでは非表示） */}
            <nav className="hidden md:flex items-center gap-6">
              <Navigation />
            </nav>
          </div>

          {/* 整列: 認証セクションとモバイルメニューを右揃え */}
          <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
            {/* デスクトップ認証セクション（モバイルでは非表示） */}
            <div className="hidden md:block">
              <AuthSection session={session} />
            </div>
            
            {/* モバイルメニューボタン（デスクトップでは非表示） */}
            <MobileMenu session={session} />
          </div>
        </div>
      </div>
    </header>
  );
}
