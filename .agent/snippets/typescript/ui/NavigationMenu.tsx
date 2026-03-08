/**
 * NavigationMenu — メガドロップダウン対応のナビゲーションメニュー
 *
 * 設計原則（Refactoring UI）:
 * - 複数列グループで豊富なナビゲーション構造を表現
 * - アイコン + タイトル + 説明の3層でリンクの優先度を伝える（視覚的階層）
 * - shadow-lg でパネルのエレベーション（浮き感）を演出
 * - ホバーで展開、ロゴ / アクションと共にヘッダー全体を構成
 */

import { ReactNode, useEffect, useRef, useState } from "react";

interface NavLink {
  label: string;
  href: string;
  description?: string;
  icon?: ReactNode;
}

interface NavGroup {
  heading?: string;
  links: NavLink[];
}

interface NavItem {
  label: string;
  href?: string;
  groups?: NavGroup[];
  featured?: ReactNode;
}

interface NavigationMenuProps {
  items: NavItem[];
  logo?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function NavigationMenu({
  items,
  logo,
  actions,
  className = "",
}: NavigationMenuProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (openIndex === null) return;
    function mouseHandler(e: MouseEvent) {
      if (!navRef.current?.contains(e.target as Node)) setOpenIndex(null);
    }
    function keyHandler(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenIndex(null);
    }
    document.addEventListener("mousedown", mouseHandler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", mouseHandler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, [openIndex]);

  return (
    <nav
      ref={navRef}
      className={[
        "relative flex items-center justify-between gap-6",
        "border-b border-slate-200 bg-white px-6 h-16",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label="メインナビゲーション"
    >
      {/* ロゴ */}
      {logo && <div className="flex-shrink-0">{logo}</div>}

      {/* ナビゲーションアイテム */}
      <ul className="flex items-center gap-0.5" role="list">
        {items.map((item, i) => {
          const hasDropdown = Boolean(item.groups?.length);
          const isOpen = openIndex === i;

          return (
            <li key={i} className="relative">
              {item.href && !hasDropdown ? (
                <a
                  href={item.href}
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  {item.label}
                </a>
              ) : (
                <button
                  type="button"
                  aria-haspopup={hasDropdown ? "menu" : undefined}
                  aria-expanded={hasDropdown ? isOpen : undefined}
                  onClick={() => hasDropdown && setOpenIndex(isOpen ? null : i)}
                  onMouseEnter={() =>
                    hasDropdown && openIndex !== null && setOpenIndex(i)
                  }
                  className={[
                    "flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                    isOpen
                      ? "text-blue-600 bg-blue-50"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50",
                  ].join(" ")}
                >
                  {item.label}
                  {hasDropdown && (
                    <svg
                      className={[
                        "h-3.5 w-3.5 transition-transform duration-200",
                        isOpen ? "rotate-180" : "",
                      ].join(" ")}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  )}
                </button>
              )}

              {/* ドロップダウンパネル */}
              {hasDropdown && isOpen && (
                <div
                  className="absolute left-0 top-full z-50 mt-2 rounded-xl border border-slate-200 bg-white shadow-lg"
                  role="menu"
                >
                  <div className="flex p-4 gap-6">
                    {/* グループカラム */}
                    <div className="flex flex-col gap-5 min-w-[240px]">
                      {item.groups!.map((group, gi) => (
                        <div key={gi}>
                          {group.heading && (
                            <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                              {group.heading}
                            </p>
                          )}
                          <ul role="none">
                            {group.links.map((link, li) => (
                              <li key={li}>
                                <a
                                  href={link.href}
                                  role="menuitem"
                                  className="group flex items-start gap-3 rounded-lg px-2 py-2.5 hover:bg-slate-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                >
                                  {link.icon && (
                                    <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-100 transition-colors">
                                      {link.icon}
                                    </span>
                                  )}
                                  <span>
                                    <span className="block text-sm font-medium text-slate-800 group-hover:text-blue-600 transition-colors">
                                      {link.label}
                                    </span>
                                    {link.description && (
                                      <span className="block text-xs text-slate-500 mt-0.5 leading-relaxed">
                                        {link.description}
                                      </span>
                                    )}
                                  </span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    {/* フィーチャードエリア（任意） */}
                    {item.featured && (
                      <div className="w-52 flex-shrink-0 border-l border-slate-100 pl-6">
                        {item.featured}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* アクション（ログイン・CTAボタン等） */}
      {actions && (
        <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>
      )}
    </nav>
  );
}

// 使用例:
// <NavigationMenu
//   logo={
//     <a href="/" className="flex items-center gap-2">
//       <div className="h-8 w-8 rounded-lg bg-blue-600" />
//       <span className="font-bold text-slate-900">MyApp</span>
//     </a>
//   }
//   items={[
//     { label: "ホーム", href: "/" },
//     {
//       label: "プロダクト",
//       groups: [
//         {
//           heading: "機能",
//           links: [
//             { label: "ダッシュボード", href: "/dashboard", description: "全体の概要を確認" },
//             { label: "分析", href: "/analytics", description: "データを深掘り" },
//             { label: "レポート", href: "/reports", description: "PDF・CSVエクスポート" },
//           ],
//         },
//       ],
//       featured: (
//         <div className="rounded-lg bg-blue-50 p-3">
//           <p className="text-xs font-semibold text-blue-700 mb-1">新機能</p>
//           <p className="text-xs text-blue-600">AIによるデータ分析</p>
//         </div>
//       ),
//     },
//     { label: "料金", href: "/pricing" },
//   ]}
//   actions={
//     <>
//       <Button variant="tertiary" size="sm">ログイン</Button>
//       <Button variant="primary" size="sm">無料で始める</Button>
//     </>
//   }
// />
