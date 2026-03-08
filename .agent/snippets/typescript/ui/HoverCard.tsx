/**
 * HoverCard — ホバー時に表示するリッチなプレビューカード
 *
 * 設計原則（Refactoring UI）:
 * - Tooltip より情報量が多い場面で使用（プロフィール・リンクプレビュー等）
 * - shadow-lg でポップオーバーと同エレベーションを表現
 * - 表示遅延（delay）で意図しないホバーを防止
 * - side で展開方向を制御（bottom / top / left / right）
 */

import { ReactNode, useEffect, useRef, useState } from "react";

type HoverCardSide = "top" | "bottom" | "left" | "right";

interface HoverCardProps {
  trigger: ReactNode;
  children: ReactNode;
  side?: HoverCardSide;
  delay?: number;
  className?: string;
}

const sideClasses: Record<HoverCardSide, string> = {
  bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
  top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
  left: "right-full top-1/2 -translate-y-1/2 mr-2",
  right: "left-full top-1/2 -translate-y-1/2 ml-2",
};

export function HoverCard({
  trigger,
  children,
  side = "bottom",
  delay = 300,
  className = "",
}: HoverCardProps) {
  const [visible, setVisible] = useState(false);
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // アンマウント時にタイマーをクリーンアップ
  useEffect(() => {
    return () => {
      if (showTimer.current) clearTimeout(showTimer.current);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, []);

  const show = () => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
    showTimer.current = setTimeout(() => setVisible(true), delay);
  };

  const hide = () => {
    if (showTimer.current) {
      clearTimeout(showTimer.current);
      showTimer.current = null;
    }
    hideTimer.current = setTimeout(() => setVisible(false), 100);
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {trigger}

      {visible && (
        <div
          className={[
            "absolute z-50 min-w-[220px] rounded-xl border border-slate-200 bg-white shadow-lg",
            // Tailwind v3 標準クラスでのフェードイン
            // （tailwindcss-animate プラグインが不要なアプローチ）
            "transition-opacity duration-150 opacity-100",
            sideClasses[side],
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          role="tooltip"
          onMouseEnter={show}
          onMouseLeave={hide}
        >
          {children}
        </div>
      )}
    </div>
  );
}

// ================================================================
// HoverCard.Content — 内部コンテンツのラッパー
// ================================================================

HoverCard.Content = function HoverCardContent({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={["p-4", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
};

// ================================================================
// HoverCard.Header — アバター + 名前のプロフィールヘッダー
// ================================================================

HoverCard.Header = function HoverCardHeader({
  avatar,
  name,
  description,
}: {
  avatar?: ReactNode;
  name: string;
  description?: string;
}) {
  return (
    <div className="flex items-start gap-3 p-4 pb-3">
      {avatar && (
        <div className="flex-shrink-0">{avatar}</div>
      )}
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-900 truncate">{name}</p>
        {description && (
          <p className="text-xs text-slate-500 mt-0.5 truncate">{description}</p>
        )}
      </div>
    </div>
  );
};

// ================================================================
// HoverCard.Footer
// ================================================================

HoverCard.Footer = function HoverCardFooter({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="border-t border-slate-100 px-4 py-3 flex items-center gap-4 text-xs text-slate-500">
      {children}
    </div>
  );
};

// 使用例:
// <HoverCard
//   trigger={
//     <a href="/profile" className="text-blue-600 underline cursor-pointer text-sm">
//       @tanaka
//     </a>
//   }
// >
//   <HoverCard.Header
//     avatar={<Avatar src="/user.jpg" alt="田中" size="md" />}
//     name="田中 太郎"
//     description="@tanaka · フロントエンドエンジニア"
//   />
//   <HoverCard.Content>
//     <p className="text-sm text-slate-600">Reactとデザインシステムが好きです。</p>
//   </HoverCard.Content>
//   <HoverCard.Footer>
//     <span><strong className="text-slate-700">128</strong> フォロー中</span>
//     <span><strong className="text-slate-700">2.4K</strong> フォロワー</span>
//   </HoverCard.Footer>
// </HoverCard>
