import { useState, useEffect } from 'react';

const DEFAULT_HEADER_HEIGHT = 64; // h-16 = 4rem = 64px

export function useHeaderHeight() {
  const [height, setHeight] = useState(DEFAULT_HEADER_HEIGHT);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const updateHeight = () => {
      const header = document.querySelector('header');
      if (header) {
        const rect = header.getBoundingClientRect();
        setHeight(rect.height);
      }
    };

    // 初回更新
    updateHeight();
    
    // 少し遅延させて確実に取得
    const timeoutId1 = setTimeout(updateHeight, 100);
    const timeoutId2 = setTimeout(updateHeight, 300);
    
    window.addEventListener('resize', updateHeight);
    
    return () => {
      clearTimeout(timeoutId1);
      clearTimeout(timeoutId2);
      window.removeEventListener('resize', updateHeight);
    };
  }, [mounted]);

  return { height, mounted };
}

