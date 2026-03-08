/**
 * Accordion — 折りたたみパネル（単一/複数展開対応）
 *
 * 設計原則（Refactoring UI §3-1 デフォルトの強化）:
 * - 矢印アイコンで開閉状態を明示
 * - アクセントボーダーでアクティブ項目を強調
 * - ARIA Accordion パターン準拠（aria-expanded / aria-controls）
 *
 * front-design:
 * - WCAG AA コントラスト準拠（text-slate-900 / text-blue-600 on bg-white）
 * - インタラクティブ領域は Fitts's Law に従い py-4 で 44px 以上確保
 *
 * ux-psychology（Miller's Law / Hick's Law）:
 * - 展開状態と折りたたみ状態で背景を変え、情報の区分を視覚的に明示
 * - 展開パネルは border-t でコンテンツと区別しチャンキングを促進
 */

import { ReactNode, useId, useState } from "react";

interface AccordionItem {
  value: string;
  trigger: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

interface AccordionProps {
  items: AccordionItem[];
  /** true: 複数パネルを同時展開可 / false: 1つだけ */
  multiple?: boolean;
  defaultOpen?: string[];
  className?: string;
}

export function Accordion({
  items,
  multiple = false,
  defaultOpen = [],
  className = "",
}: AccordionProps) {
  const baseId = useId();
  const [openValues, setOpenValues] = useState<Set<string>>(new Set(defaultOpen));

  function toggle(value: string) {
    setOpenValues((prev) => {
      const next = new Set(prev);
      if (next.has(value)) {
        next.delete(value);
      } else {
        if (!multiple) next.clear();
        next.add(value);
      }
      return next;
    });
  }

  return (
    <div
      className={["divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden", className]
        .filter(Boolean)
        .join(" ")}
    >
      {items.map((item) => {
        const isOpen = openValues.has(item.value);
        const triggerId = `${baseId}-trigger-${item.value}`;
        const panelId = `${baseId}-panel-${item.value}`;

        return (
          <div
            key={item.value}
            // 展開時: bg-white（コントラスト確保）/ 折りたたみ時: bg-slate-50/50（視覚的に区別）
            className={isOpen ? "bg-white" : "bg-slate-50/50"}
          >
            {/* トリガー */}
            <h3>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => !item.disabled && toggle(item.value)}
                className={[
                  // Fitts's Law: py-4 で最低 44px のタッチ領域を確保
                  "flex w-full items-center justify-between px-5 py-4",
                  "text-left text-sm font-medium text-slate-900",
                  "transition-colors duration-150",
                  isOpen ? "text-blue-600" : "",
                  item.disabled
                    ? "opacity-40 cursor-not-allowed"
                    : "cursor-pointer hover:bg-slate-50",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span>{item.trigger}</span>
                <svg
                  className={[
                    "h-5 w-5 flex-shrink-0 text-slate-400 transition-transform duration-200",
                    isOpen ? "rotate-180 text-blue-500" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </h3>

            {/* パネル */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              hidden={!isOpen}
            >
              {isOpen && (
                <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-600 leading-relaxed">
                  {item.content}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// 使用例:
// <Accordion
//   items={[
//     {
//       value: "q1",
//       trigger: "TypeScript の strict モードとは？",
//       content: "strict: true を tsconfig に設定すると...",
//     },
//     {
//       value: "q2",
//       trigger: "タグ付きユニオンの利点は？",
//       content: "不正な状態を型レベルで排除できます...",
//     },
//   ]}
//   multiple
// />
