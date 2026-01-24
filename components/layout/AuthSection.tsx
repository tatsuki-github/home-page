'use client';

import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import type { Session } from 'next-auth';

interface AuthSectionProps {
  session: Session | null;
}

export function AuthSection({ session }: AuthSectionProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push('/login');
    router.refresh();
  };

  if (session) {
    return (
      <div className="flex items-center gap-2 sm:gap-3">
        {/* メールアドレスはデスクトップのみ表示 */}
        <span className="hidden lg:inline text-sm text-zinc-600 dark:text-zinc-400 truncate max-w-[200px]">
          {session.user?.email}
        </span>
        <button
          onClick={handleLogout}
          className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-zinc-50 transition-colors border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 whitespace-nowrap"
        >
          ログアウト
        </button>
      </div>
    );
  }

  return (
    <Link
      href="/login"
      className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white dark:text-black bg-black dark:bg-white rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors whitespace-nowrap"
    >
      ログイン
    </Link>
  );
}
