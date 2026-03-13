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
      className="bg-white relative overflow-hidden border-t border-[var(--neutral-200)]"
      style={{ marginTop: 'var(--space-16)', paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-8)' }}
    >
      {/* Peak-End Rule: ポジティブな終了体験 — 探索の招待 */}
      <div className="relative max-w-md mx-auto text-center px-4 md:px-6" style={{ marginBottom: 'var(--space-8)' }}>
        <Image
          src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
          alt="FABPRO"
          width={160}
          height={160}
          className="w-32 h-auto mx-auto opacity-90"
          style={{ marginBottom: 'var(--space-4)' }}
        />
        <p className="font-medium" style={{ color: 'var(--neutral-600)', fontSize: 'var(--text-base)', marginBottom: 'var(--space-4)' }}>
          福岡の陸上・ランニング情報を、まるっと。
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {EXPLORE_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-semibold rounded-full border border-[var(--neutral-300)] hover:bg-[var(--green-50)] hover:border-[var(--green-300)] transition-all duration-200 min-h-[44px] flex items-center hover:text-[var(--green-700)]"
              style={{ fontSize: 'var(--text-sm)', padding: 'var(--space-2) var(--space-4)', color: 'var(--neutral-700)' }}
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
                  className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[var(--neutral-300)] transition-all duration-200 hover:bg-[var(--green-50)] hover:border-[var(--green-300)] hover:-translate-y-0.5"
                  style={{ color: 'var(--neutral-600)' }}
                >
                  {social.icon}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="relative border-t border-[var(--neutral-200)] text-center" style={{ paddingTop: 'var(--space-6)' }}>
        <small style={{ color: 'var(--neutral-400)', fontSize: 'var(--text-xs)' }} className="tracking-wide">&copy; 福岡ランナーズ基地</small>
      </div>
    </footer>
  );
}