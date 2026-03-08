/**
 * Sidebar — 垂直ナビゲーションサイドバー
 *
 * 設計原則（Refactoring UI §5 ナビゲーション）:
 * - 左ボーダー（border-l-[3px] border-blue-600）+ 背景ハイライトでアクティブ項目を明示
 * - 色 + font-semibold の二重強調でアクティブ状態を色覚異常でも識別可能に
 * - セクションごとにグルーピング（ラベル付き）— Miller's Law チャンキング
 *
 * front-design（WCAG AA）:
 * - text-blue-700 on bg-blue-50 → コントラスト比 4.5:1 以上確保
 * - text-slate-700 on white → 5.9:1（AA 適合）
 * - バッジ: text-blue-700 on bg-blue-100 → 4.5:1 確保
 *
 * UX（Fitts's Law）: リンクは min-h-[44px]、折りたたみボタンは min-h-[44px] min-w-[44px]
 * UX（Jakob's Law）: 左サイドバー配置は業界標準（管理画面）
 * UX（Miller's Law）: sections でグルーピング、セクション内は 7 項目以内を推奨
 * UX（prefers-reduced-motion）: width アニメーションは motion-safe: で条件付き適用
 * アクセシビリティ:
 *   - aria-current="page" でアクティブページをスクリーンリーダーに伝達
 *   - aria-expanded / aria-label で折りたたみ状態管理
 *   - collapsed 時はツールチップ（title）でラベルを補完
 *   - フォーカスリング: focus-visible:ring-2 focus-visible:ring-blue-500 で統一
 *   - 矢印キー・Home・End でアイテム間のキーボードナビゲーション対応
 */

import { KeyboardEvent, ReactNode, useRef, useState } from "react";

interface SidebarItem {
  label: string;
  href: string;
  icon?: ReactNode;
  active?: boolean;
  badge?: string | number;
}

interface SidebarSection {
  title?: string;
  items: SidebarItem[];
}

interface SidebarProps {
  sections: SidebarSection[];
  header?: ReactNode;
  footer?: ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  className?: string;
}

export function Sidebar({
  sections,
  header,
  footer,
  collapsible = false,
  defaultCollapsed = false,
  className = "",
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  // 全アイテムをフラットに集めてキーボードナビゲーション用 ref を管理
  const allItems = sections.flatMap((s) => s.items);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  function handleItemKeyDown(e: KeyboardEvent<HTMLAnchorElement>, index: number) {
    const len = allItems.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      itemRefs.current[(index + 1) % len]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      itemRefs.current[(index - 1 + len) % len]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      itemRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      itemRefs.current[len - 1]?.focus();
    }
  }

  let globalIndex = 0;

  return (
    <aside
      className={[
        "flex flex-col bg-white border-r border-slate-200",
        "motion-safe:transition-[width] motion-safe:duration-200",
        collapsed ? "w-16" : "w-64",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={collapsed ? "サイドバー（折りたたみ中）" : "サイドバー"}
    >
      {/* ヘッダー */}
      {header && (
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
          {!collapsed && <div className="flex-1 min-w-0">{header}</div>}
          {collapsible && (
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className={[
                "flex-shrink-0 inline-flex items-center justify-center",
                "min-h-[44px] min-w-[44px] rounded-md p-1.5",
                "text-slate-500 hover:text-slate-700 hover:bg-slate-100",
                "motion-safe:transition-colors",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
              ].join(" ")}
              aria-label={collapsed ? "サイドバーを展開" : "サイドバーを折りたたむ"}
              aria-expanded={!collapsed}
            >
              <svg
                className={[
                  "h-5 w-5 motion-safe:transition-transform motion-safe:duration-200",
                  collapsed ? "rotate-180" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
              </svg>
            </button>
          )}
        </div>
      )}

      {/* ナビゲーション */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-4 space-y-6"
        aria-label="サイドバーナビゲーション"
      >
        {sections.map((section, si) => (
          <div key={si}>
            {section.title && !collapsed && (
              <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {section.title}
              </p>
            )}
            <ul className="space-y-1" role="list">
              {section.items.map((item) => {
                const currentIndex = globalIndex++;
                return (
                  <li key={item.href}>
                    <a
                      ref={(el) => {
                        itemRefs.current[currentIndex] = el;
                      }}
                      href={item.href}
                      className={[
                        "group flex items-center min-h-[44px] gap-3 rounded-lg px-3 py-2 text-sm",
                        "motion-safe:transition-colors motion-safe:duration-150",
                        "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1",
                        item.active
                          ? "bg-blue-50 text-blue-700 font-semibold border-l-[3px] border-blue-600"
                          : "text-slate-700 hover:bg-slate-100 hover:text-slate-900",
                        collapsed ? "justify-center" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      aria-current={item.active ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                      onKeyDown={(e) => handleItemKeyDown(e, currentIndex)}
                    >
                      {item.icon && (
                        <span
                          className={[
                            "flex-shrink-0",
                            item.active
                              ? "text-blue-600"
                              : "text-slate-400 group-hover:text-slate-600",
                          ].join(" ")}
                          aria-hidden="true"
                        >
                          {item.icon}
                        </span>
                      )}
                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge != null && (
                            <span className="ml-auto flex-shrink-0 rounded-full bg-blue-100 text-blue-700 px-2 py-0.5 text-xs font-medium">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* フッター */}
      {footer && !collapsed && (
        <div className="border-t border-slate-200 px-4 py-4">
          {footer}
        </div>
      )}
    </aside>
  );
}

// 使用例:
// <Sidebar
//   header={<span className="font-bold text-slate-900">管理画面</span>}
//   sections={[
//     {
//       title: "メイン",
//       items: [
//         { label: "ダッシュボード", href: "/", icon: <HomeIcon />, active: true },
//         { label: "プロジェクト", href: "/projects", icon: <FolderIcon />, badge: 3 },
//       ],
//     },
//     {
//       title: "設定",
//       items: [
//         { label: "プロフィール", href: "/settings/profile", icon: <UserIcon /> },
//         { label: "チーム", href: "/settings/team", icon: <UsersIcon /> },
//       ],
//     },
//   ]}
//   collapsible
// />
