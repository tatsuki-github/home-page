/**
 * Navbar — 水平ナビゲーションバー
 *
 * 設計原則（Refactoring UI §5 ナビゲーション）:
 * - ロゴ + ナビリンク + アクション（右寄せ）の 3 ブロック構成
 * - アクティブ状態は Pill 型背景 or 底辺インジケーターで明示（色 + font-semibold）
 * - shadow-sm エレベーションで浮き感を演出
 *
 * front-design（WCAG AA）:
 * - text-blue-700 on bg-blue-50 → コントラスト比 4.5:1 以上確保
 * - text-slate-700 on white → 5.9:1（通常テキスト AA 適合）
 * - フォーカスリング: focus-visible:ring-2 focus-visible:ring-blue-500 で統一
 *
 * UX（Fitts's Law）: ナビリンク・ハンバーガーは min-h-[44px] min-w-[44px] でタッチターゲット確保
 * UX（Jakob's Law）: ロゴ左・ナビ中央・アクション右 の業界標準配置
 * UX（Hick's Law）: ナビリンクは 7 項目以内を推奨
 * UX（prefers-reduced-motion）: transition は motion-safe: で条件付き適用
 * アクセシビリティ:
 *   - skip-to-main-content リンクでキーボードユーザーの主コンテンツへの移動を補助
 *   - aria-current="page" でアクティブページをスクリーンリーダーに伝達
 *   - aria-expanded / aria-controls でモバイルメニュー状態管理
 *   - 矢印キー・Home・End でデスクトップリンクのキーボードナビゲーション対応
 */

import { KeyboardEvent, ReactNode, useId, useRef, useState } from "react";

interface NavLink {
  label: string;
  href: string;
  active?: boolean;
}

interface NavbarProps {
  logo: ReactNode;
  links: NavLink[];
  actions?: ReactNode;
  /** "pill" | "underline" */
  activeStyle?: "pill" | "underline";
  sticky?: boolean;
  className?: string;
}

export function Navbar({
  logo,
  links,
  actions,
  activeStyle = "pill",
  sticky = false,
  className = "",
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileMenuId = useId();
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const activeClasses =
    activeStyle === "pill"
      ? "bg-blue-50 text-blue-700 font-semibold"
      : "text-blue-700 font-semibold border-b-2 border-blue-600";

  const inactiveClasses =
    activeStyle === "pill"
      ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
      : "text-slate-700 hover:text-slate-900 border-b-2 border-transparent";

  // デスクトップリンクの矢印キー / Home / End ナビゲーション
  function handleKeyDown(e: KeyboardEvent<HTMLAnchorElement>, index: number) {
    const len = links.length;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      linkRefs.current[(index + 1) % len]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      linkRefs.current[(index - 1 + len) % len]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      linkRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      linkRefs.current[len - 1]?.focus();
    }
  }

  return (
    <>
      {/* スキップリンク: キーボードユーザーがメインコンテンツへ即移動できるよう補助 */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
      >
        メインコンテンツへスキップ
      </a>

      <nav
        className={[
          "bg-white border-b border-slate-200 shadow-sm",
          sticky ? "sticky top-0 z-40" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        aria-label="メインナビゲーション"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* ロゴ */}
            <div className="flex-shrink-0">{logo}</div>

            {/* デスクトップリンク */}
            <div
              className="hidden md:flex md:items-center md:gap-1"
              role="list"
              aria-label="ナビゲーションリンク"
            >
              {links.map((link, i) => (
                <a
                  key={link.href}
                  ref={(el) => {
                    linkRefs.current[i] = el;
                  }}
                  href={link.href}
                  role="listitem"
                  className={[
                    "inline-flex items-center min-h-[44px] rounded-md px-3 py-2 text-sm motion-safe:transition-colors motion-safe:duration-150",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1",
                    link.active ? activeClasses : inactiveClasses,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-current={link.active ? "page" : undefined}
                  onKeyDown={(e) => handleKeyDown(e, i)}
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* 右側アクション */}
            <div className="hidden md:flex md:items-center md:gap-3">
              {actions}
            </div>

            {/* モバイルハンバーガー */}
            <button
              type="button"
              className="inline-flex md:hidden items-center justify-center min-h-[44px] min-w-[44px] rounded-md p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-expanded={mobileOpen}
              aria-controls={mobileMenuId}
              aria-label={mobileOpen ? "メニューを閉じる" : "メニューを開く"}
              onClick={() => setMobileOpen((v) => !v)}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* モバイルメニュー */}
        <div
          id={mobileMenuId}
          hidden={!mobileOpen}
          className="border-t border-slate-200 md:hidden"
        >
          <nav className="space-y-1 px-4 py-3" aria-label="モバイルナビゲーション">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={[
                  "flex items-center min-h-[44px] rounded-md px-3 py-2 text-sm motion-safe:transition-colors",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1",
                  link.active
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-current={link.active ? "page" : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>
          {actions && (
            <div className="border-t border-slate-100 px-4 py-3 flex items-center gap-3">
              {actions}
            </div>
          )}
        </div>
      </nav>
    </>
  );
}

// 使用例:
// <Navbar
//   logo={<span className="text-lg font-bold text-slate-900">MyApp</span>}
//   links={[
//     { label: "ホーム", href: "/", active: true },
//     { label: "機能", href: "/features" },
//     { label: "料金", href: "/pricing" },
//   ]}
//   actions={<Button size="sm">ログイン</Button>}
//   sticky
// />
//
// ※ ページ本体に id="main-content" を付与することでスキップリンクが機能します:
// <main id="main-content" tabIndex={-1}>...</main>
