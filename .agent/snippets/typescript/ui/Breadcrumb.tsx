/**
 * Breadcrumb — パンくずリスト
 *
 * 設計原則（Refactoring UI）:
 * - Tertiary テキストカラーで現在地を主張しすぎない
 * - 最後の項目（現在ページ）は aria-current="page" でマーク
 *
 * UX: クリック可能項目は min-h-[44px] でタッチターゲット確保（Fitts's Law）
 */

import { ReactNode } from "react";

interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
  onClick?: () => void;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  separator?: ReactNode;
  className?: string;
}

const defaultSeparator = (
  <svg
    className="h-4 w-4 text-slate-300"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);

export function Breadcrumb({
  items,
  separator = defaultSeparator,
  className = "",
}: BreadcrumbProps) {
  return (
    <nav
      aria-label="パンくずリスト"
      className={["flex items-center flex-wrap gap-1", className]
        .filter(Boolean)
        .join(" ")}
    >
      <ol className="flex items-center flex-wrap gap-1 text-sm list-none m-0 p-0">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;

          return (
            <li key={i} className="flex items-center gap-1">
              {isLast ? (
                <span
                  aria-current="page"
                  className="font-medium text-slate-900 truncate max-w-[12rem]"
                >
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  href={item.href}
                  className="inline-flex items-center min-h-[44px] text-slate-400 hover:text-slate-600 transition-colors duration-150 truncate max-w-[12rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 rounded"
                >
                  {item.label}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={item.onClick}
                  className="inline-flex items-center min-h-[44px] text-slate-400 hover:text-slate-600 transition-colors duration-150 truncate max-w-[12rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 rounded"
                >
                  {item.label}
                </button>
              )}

              {!isLast && (
                <span aria-hidden="true" className="flex-shrink-0">
                  {separator}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// 使用例:
// <Breadcrumb
//   items={[
//     { label: "ホーム", href: "/" },
//     { label: "プロジェクト", href: "/projects" },
//     { label: "TypeScript スニペット" },  // 最後は href なし → 現在ページ
//   ]}
// />
