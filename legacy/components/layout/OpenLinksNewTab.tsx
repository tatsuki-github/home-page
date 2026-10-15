'use client';
import { useEffect } from 'react';

export default function OpenLinksNewTab() {
  useEffect(() => {
    function setTargets() {
      const anchors = Array.from(document.querySelectorAll('a')) as HTMLAnchorElement[];
      anchors.forEach((a) => {
        // skip anchors that explicitly opt out
        if (a.hasAttribute('data-same-tab')) return;

        // determine whether link is same-origin (internal)
        try {
          const url = new URL(a.href, location.href);
          if (url.origin === location.origin) return; // internal link -> keep same tab
        } catch (e) {
          // invalid URL (e.g., javascript:, mailto:), treat as external and continue
        }

        // set target and rel for external links
        a.setAttribute('target', '_blank');
        const rel = a.getAttribute('rel') || '';
        const relParts = new Set(rel.split(' ').filter(Boolean));
        relParts.add('noopener');
        relParts.add('noreferrer');
        a.setAttribute('rel', Array.from(relParts).join(' '));
      });
    }

    setTargets();

    // Observe DOM changes to catch dynamically injected links
    const obs = new MutationObserver(() => setTargets());
    obs.observe(document.body, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, []);

  return null;
}
