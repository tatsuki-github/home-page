import Link from '@original/compat/Link';
import Image from '@original/compat/Image';

const SOCIAL_LINKS = [
  { href: 'https://x.com/FABproject', label: 'X (formerly Twitter)', icon: <span className="text-xl font-bold" aria-hidden="true">X</span> },
  { href: 'https://www.youtube.com/channel/UCdkbd8F4ppChr2kKREQ-nKQ', label: 'YouTube', icon: <i className="fab fa-youtube text-xl" aria-hidden="true" /> },
  { href: 'https://www.instagram.com/fabpro40/', label: 'Instagram', icon: <i className="fab fa-instagram text-xl" aria-hidden="true" /> },
];

/** Peak-End Rule: フッターの探索CTA pill リンク（サイト内主要導線を集約） */
const EXPLORE_LINKS = [
  { href: '/runspot', label: 'ランスポット' },
  { href: '/blog', label: 'ブログ' },
  { href: '/race', label: '大会情報' },
  { href: '/links', label: 'リンク集' },
  { href: '/withlete', label: 'Withlete' },
  { href: '/contact', label: 'お問い合わせ' },
] as const;

export function Footer({items=EXPLORE_LINKS}:{items?:readonly {href:string;label:string}[]}) {
  return (
    <footer className="bg-[var(--ink)] mt-16 md:mt-24 py-10 md:py-12">
      <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
        <Image
          src="/images/brand/logo-withlete-cream.webp"
          alt="福岡ランナーズ基地 FUKUOKA RUNNERS BASE produced by WITHLETE"
          width={1217}
          height={80}
          className="w-full max-w-[520px] h-auto"
        />
        <div className="mt-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <nav aria-label="フッター">
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {items.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-flex items-center min-h-[44px] text-sm font-medium">{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="ソーシャルメディア">
            <ul className="flex gap-2 -ml-2.5 md:ml-0">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.href}>
                  <Link
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="inline-flex items-center justify-center w-11 h-11"
                  >
                    {social.icon}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
