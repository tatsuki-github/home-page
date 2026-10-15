/**
 * 折りたたみセクション — Miller's Law + Hick's Law
 * 情報量が多いリストを段階的に開示し、認知負荷を軽減する。
 * プログレッシブディスクロージャー: 必要時のみ詳細を表示。
 */
'use client';

import { useState, useRef, useEffect, type ReactNode } from 'react';

interface CollapsibleSectionProps {
  /** セクションの見出し */
  title: string;
  /** アイテム件数（見出し横に表示） */
  count?: number;
  /** 初期状態で開いているか */
  defaultOpen?: boolean;
  children: ReactNode;
}

export function CollapsibleSection({
  title,
  count,
  defaultOpen = false,
  children,
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | undefined>(
    defaultOpen ? undefined : 0
  );

  useEffect(() => {
    if (!contentRef.current) return;
    if (isOpen) {
      setHeight(contentRef.current.scrollHeight);
      // アニメーション完了後に auto に戻す（コンテンツサイズ変動対応）
      const timer = setTimeout(() => setHeight(undefined), 300);
      return () => clearTimeout(timer);
    } else {
      // 閉じる前に現在の高さを一旦セット → 0 にアニメーション
      setHeight(contentRef.current.scrollHeight);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setHeight(0));
      });
    }
  }, [isOpen]);

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left flex items-center justify-between gap-2 text-base md:text-lg font-bold text-[var(--neutral-700)] py-2.5 px-3 border-l-4 border-[var(--green-400)] hover:bg-[var(--green-50)] rounded-r-lg transition-colors group"
        aria-expanded={isOpen}
      >
        <span className="flex items-center gap-2">
          {title}
          {count !== undefined && (
            <span className="text-xs font-medium text-[var(--neutral-400)] bg-[var(--neutral-100)] px-2 py-0.5 rounded-full">
              {count}件
            </span>
          )}
        </span>
        <svg
          className={`w-4 h-4 text-[var(--neutral-400)] group-hover:text-[var(--green-600)] transition-transform duration-200 flex-shrink-0 ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <div
        ref={contentRef}
        className="overflow-hidden transition-[height] duration-300 ease-in-out"
        style={{ height: height !== undefined ? `${height}px` : 'auto' }}
        aria-hidden={!isOpen}
      >
        <div className="pt-3 pb-1">
          {children}
        </div>
      </div>
    </div>
  );
}
