'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from '@/lib/config/navigation';

export function Navigation() {
  const pathname = usePathname();

  return (
    <>
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`text-sm font-medium transition-colors border-b-2 pb-1 whitespace-nowrap ${
              isActive
                ? 'text-black dark:text-zinc-50 border-black dark:border-zinc-50'
                : 'text-zinc-600 dark:text-zinc-400 border-transparent hover:text-black dark:hover:text-zinc-50 hover:border-zinc-400 dark:hover:border-zinc-600'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}
