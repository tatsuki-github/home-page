import Link from 'next/link';

const FOOTER_NAV = [
  { href: '/runspot', label: 'ランスポット' },
  { href: '/article', label: '記事' },
  { href: '/about_fabpro', label: 'FABPROとは' },
  { href: '/contact', label: 'お問い合わせ' },
];

const SOCIAL_LINKS = [
  { href: 'https://x.com/FABproject', label: 'X (formerly Twitter)', icon: <span className="text-2xl md:text-3xl font-bold" aria-hidden="true">X</span> },
  { href: 'https://www.facebook.com/fabpro40', label: 'Facebook', icon: <i className="fab fa-facebook-f text-2xl md:text-3xl" aria-hidden="true" /> },
  { href: 'https://www.youtube.com/channel/UCdkbd8F4ppChr2kKREQ-nKQ', label: 'YouTube', icon: <i className="fab fa-youtube text-2xl md:text-3xl" aria-hidden="true" /> },
  { href: 'https://www.instagram.com/fabpro40/', label: 'Instagram', icon: <i className="fab fa-instagram text-2xl md:text-3xl" aria-hidden="true" /> },
];

export function Footer() {
  return (
    <footer className="mt-16 md:mt-24 bg-[var(--green-600)] pt-12 md:pt-16 px-4 md:px-6 lg:px-8 pb-8">
      {/* サイトナビゲーション */}
      <nav aria-label="フッターナビゲーション" className="max-w-3xl mx-auto mb-8">
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {FOOTER_NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="text-sm font-medium transition-colors hover:underline underline-offset-4 min-h-[44px] flex items-center"
                style={{ color: 'rgba(255,255,255,0.85)' }}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* ソーシャルリンク */}
      <div className="mb-8">
        <nav aria-label="ソーシャルメディア">
          <ul className="flex justify-center gap-4 md:gap-6">
            {SOCIAL_LINKS.map((social) => (
              <li key={social.href}>
                <Link
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="inline-flex items-center justify-center w-12 h-12 rounded-full transition-colors hover:bg-white/10"
                  style={{ color: '#fff' }}
                >
                  {social.icon}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="pt-6 border-t border-white/20 text-center">
        <small style={{ color: 'rgba(255,255,255,0.8)' }} className="text-sm">&copy; FABPRO</small>
      </div>
    </footer>
  );
}