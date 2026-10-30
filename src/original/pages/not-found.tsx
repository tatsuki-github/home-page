import Link from '@original/compat/Link';


export const metadata = {
  title: '404 - ページが見つかりません | 福岡ランナーズ基地',
  description: 'ページが見つかりません',
};

const RECOVERY_LINKS = [
  { href: '/', label: 'ホーム' },
  { href: '/runspot', label: 'ランスポット' },
  { href: '/race', label: '大会情報' },
  { href: '/blog', label: 'ブログ' },
] as const;

export default function NotFound() {
  return (
    <main id="main" className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
      <h1 className="text-2xl md:text-3xl text-[var(--neutral-900)] mb-6">ページが見つかりません</h1>
      <ul className="flex flex-wrap gap-x-6 gap-y-1">
        {RECOVERY_LINKS.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="inline-flex items-center min-h-[44px] font-bold text-[var(--mustard-700)] hover:underline underline-offset-4">{link.label}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
