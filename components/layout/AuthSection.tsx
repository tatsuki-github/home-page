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
        <span className="hidden lg:inline text-sm text-[var(--neutral-500)] truncate max-w-[200px]">
          {session.user?.email}
        </span>
        <button
          onClick={handleLogout}
          className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-[var(--neutral-600)] hover:text-[var(--neutral-900)] transition-colors border border-[var(--neutral-300)] rounded-lg hover:bg-[var(--neutral-100)] whitespace-nowrap"
        >
          ログアウト
        </button>
      </div>
    );
  }

  return (
    <Link
      href="/login"
      className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[var(--green-600)] rounded-lg hover:bg-[var(--green-700)] transition-colors whitespace-nowrap"
    >
      ログイン
    </Link>
  );
}
