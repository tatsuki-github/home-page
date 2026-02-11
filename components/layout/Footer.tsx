import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-12 md:mt-20 bg-[var(--color-green)] pt-8 md:pt-12 px-4 md:px-6 lg:px-8 pb-6">
      <div className="mb-6 md:mb-8">
        <nav>
          <ul className="flex justify-center gap-3 md:gap-4">
            <li>
              <Link
                href="https://x.com/FABproject"
                target="_blank"
                rel="noopener noreferrer"
                title="X (formerly Twitter)"
                className="text-white font-bold hover:text-[var(--color-darkgray)] transition-colors inline-flex items-center justify-center w-11 h-11 md:w-12 md:h-12 min-w-[44px] min-h-[44px]"
              >
                <span className="text-2xl md:text-[40px] text-white font-bold">X</span>
              </Link>
            </li>
            <li>
              <Link
                href="https://www.facebook.com/fabpro40"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white font-bold hover:text-[var(--color-darkgray)] transition-colors inline-flex items-center justify-center w-11 h-11 md:w-12 md:h-12 min-w-[44px] min-h-[44px]"
              >
                <i className="fab fa-facebook-f text-2xl md:text-[40px] text-white" />
              </Link>
            </li>
            <li>
              <Link
                href="https://www.youtube.com/channel/UCdkbd8F4ppChr2kKREQ-nKQ"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white font-bold hover:text-[var(--color-darkgray)] transition-colors inline-flex items-center justify-center w-11 h-11 md:w-12 md:h-12 min-w-[44px] min-h-[44px]"
              >
                <i className="fab fa-youtube text-2xl md:text-[40px] text-white" />
              </Link>
            </li>
            <li>
              <Link
                href="https://www.instagram.com/fabpro40/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white font-bold hover:text-[var(--color-darkgray)] transition-colors inline-flex items-center justify-center w-11 h-11 md:w-12 md:h-12 min-w-[44px] min-h-[44px]"
              >
                <i className="fab fa-instagram text-2xl md:text-[40px] text-white" />
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="pt-4 border-t border-white/20 text-center">
        <small className="text-white text-sm md:text-base">&copy; FABPRO</small>
      </div>
    </footer>
  );
}