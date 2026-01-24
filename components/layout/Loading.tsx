'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

export function Loading() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // ページ読み込み完了後、800ms後にフェードアウト
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <div
      className={`fixed flex items-center justify-center w-screen h-screen top-0 left-0 bg-[#f8faf9] z-30 transition-opacity duration-500 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <Image
        src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
        alt="FABPRO"
        width={400}
        height={400}
        className="w-[40vw] h-auto md:w-[40vw] max-w-[400px]"
        priority
      />
    </div>
  );
}