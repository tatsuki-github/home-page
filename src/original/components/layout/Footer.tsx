import Link from '@original/compat/Link';
import Image from '@original/compat/Image';

const SOCIAL_LINKS = [
  { href: 'https://x.com/FABproject', label: 'X (formerly Twitter)', icon: <span className="text-2xl md:text-3xl font-bold" aria-hidden="true">X</span> },
  { href: 'https://www.youtube.com/channel/UCdkbd8F4ppChr2kKREQ-nKQ', label: 'YouTube', icon: <i className="fab fa-youtube text-2xl md:text-3xl" aria-hidden="true" /> },
  { href: 'https://www.instagram.com/fabpro40/', label: 'Instagram', icon: <i className="fab fa-instagram text-2xl md:text-3xl" aria-hidden="true" /> },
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
    <footer
      className="bg-[var(--ink)] relative overflow-hidden border-t-[10px] border-[var(--green-600)]"
      style={{ marginTop: 'var(--space-16)', paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-8)' }}
    >
      {/* Peak-End Rule: ポジティブな終了体験 — 探索の招待 */}
      <div className="relative max-w-3xl mx-auto text-center px-4 md:px-6" style={{ marginBottom: 'var(--space-8)' }}>
        <Image
          src="/images/brand/logo-withlete-cream.webp"
          alt="福岡ランナーズ基地 FUKUOKA RUNNERS BASE produced by WITHLETE"
          width={1217}
          height={80}
          className="w-full max-w-[640px] h-auto mx-auto"
          style={{ marginBottom: 'var(--space-6)' }}
        />
        <p className="font-medium text-[var(--neutral-200)]" style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-6)' }}>
          走りたい気持ちを、迷わず行動へ。
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {items.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-semibold border border-[var(--neutral-400)] hover:border-[var(--mustard-400)] transition-all duration-200 min-h-[44px] flex items-center"
              style={{ fontSize: 'var(--text-sm)', padding: 'var(--space-2) var(--space-4)' }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      {/* ソーシャルリンク */}
      <div className="relative px-4 md:px-6" style={{ marginBottom: 'var(--space-8)' }}>
        <nav aria-label="ソーシャルメディア">
          <ul className="flex justify-center gap-4 md:gap-5">
            {SOCIAL_LINKS.map((social) => (
              <li key={social.href}>
                <Link
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="inline-flex items-center justify-center w-11 h-11 border border-[var(--neutral-400)] transition-all duration-200 hover:border-[var(--mustard-400)] hover:-translate-y-0.5"
                >
                  {social.icon}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="relative border-t border-[var(--neutral-600)] text-center" style={{ paddingTop: 'var(--space-6)' }}>
        <small className="stencil-label text-[var(--neutral-300)]" style={{ fontSize: 'var(--text-xs)' }}>&copy; FUKUOKA RUNNERS BASE</small>
      </div>
    </footer>
  );
}
