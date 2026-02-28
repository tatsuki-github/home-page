import Link from 'next/link';
import Image from 'next/image';

const SOCIAL_LINKS = [
  { href: 'https://x.com/FABproject', label: 'X (formerly Twitter)', icon: <span className="text-2xl md:text-3xl font-bold" aria-hidden="true">X</span> },
  { href: 'https://www.facebook.com/fabpro40', label: 'Facebook', icon: <i className="fab fa-facebook-f text-2xl md:text-3xl" aria-hidden="true" /> },
  { href: 'https://www.youtube.com/channel/UCdkbd8F4ppChr2kKREQ-nKQ', label: 'YouTube', icon: <i className="fab fa-youtube text-2xl md:text-3xl" aria-hidden="true" /> },
  { href: 'https://www.instagram.com/fabpro40/', label: 'Instagram', icon: <i className="fab fa-instagram text-2xl md:text-3xl" aria-hidden="true" /> },
];

/** Peak-End Rule: フッターの探索CTA pill リンク（サイト内主要導線を集約） */
const EXPLORE_LINKS = [
  { href: '/runspot', label: 'ランスポット' },
  { href: '/article', label: 'ブログ' },
  { href: '/race', label: '大会情報' },
  { href: '/links', label: 'リンク集' },
  { href: '/withlete', label: 'Withlete' },
  { href: '/contact', label: 'お問い合わせ' },
] as const;

export function Footer() {
  return (
    <footer
      className="bg-[var(--green-600)] relative overflow-hidden"
      style={{ marginTop: 'var(--space-16)', paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-8)' }}
    >
      {/* 微細なテクスチャ — HEROと統一感を出す */}
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />

      {/* Peak-End Rule: ポジティブな終了体験 — 探索の招待 */}
      <div className="relative max-w-md mx-auto text-center px-4 md:px-6" style={{ marginBottom: 'var(--space-8)' }}>
        <Image
          src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
          alt="FABPRO"
          width={80}
          height={80}
          className="w-16 h-auto mx-auto opacity-90"
          style={{ marginBottom: 'var(--space-4)' }}
        />
        <p className="font-medium" style={{ color: 'rgba(255,255,255,0.9)', fontSize: 'var(--text-base)', marginBottom: 'var(--space-4)' }}>
          福岡の陸上・ランニング情報を、まるっと。
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {EXPLORE_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-semibold rounded-full border border-white/30 hover:bg-white/15 transition-all duration-200 min-h-[44px] flex items-center"
              style={{ color: '#fff', fontSize: 'var(--text-sm)', padding: 'var(--space-2) var(--space-4)' }}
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
                  className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-white/20 transition-all duration-200 hover:bg-white/15 hover:border-white/40 hover:-translate-y-0.5"
                  style={{ color: '#fff' }}
                >
                  {social.icon}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="relative border-t border-white/20 text-center" style={{ paddingTop: 'var(--space-6)' }}>
        <small style={{ color: 'rgba(255,255,255,0.7)', fontSize: 'var(--text-xs)' }} className="tracking-wide">&copy; FABPRO</small>
      </div>
    </footer>
  );
}