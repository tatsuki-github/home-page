/**
 * Sheet — サイドシートパネル（Drawer の軽量版）
 *
 * 設計原則（Refactoring UI）:
 * - Drawer は全画面に近い操作パネル、Sheet はより軽量な補足情報パネル
 * - 上下左右 4 方向対応
 * - shadow-2xl でモーダルと同等のエレベーション
 * - スライドインアニメーションで自然な出現感
 */

import { KeyboardEvent, ReactNode, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

type SheetSide = "left" | "right" | "top" | "bottom";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  side?: SheetSide;
  title?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sideConfig: Record<
  SheetSide,
  { panel: string; enter: string; backdrop: string }
> = {
  right: {
    panel: "inset-y-0 right-0 h-full",
    enter: "translate-x-0",
    backdrop: "fixed inset-0",
  },
  left: {
    panel: "inset-y-0 left-0 h-full",
    enter: "translate-x-0",
    backdrop: "fixed inset-0",
  },
  top: {
    panel: "inset-x-0 top-0 w-full",
    enter: "translate-y-0",
    backdrop: "fixed inset-0",
  },
  bottom: {
    panel: "inset-x-0 bottom-0 w-full",
    enter: "translate-y-0",
    backdrop: "fixed inset-0",
  },
};

const sizeClasses: Record<
  SheetSide,
  Record<"sm" | "md" | "lg", string>
> = {
  right: { sm: "w-72", md: "w-96", lg: "w-[480px]" },
  left: { sm: "w-72", md: "w-96", lg: "w-[480px]" },
  top: { sm: "h-48", md: "h-64", lg: "h-96" },
  bottom: { sm: "h-48", md: "h-64", lg: "h-96" },
};

export function Sheet({
  open,
  onClose,
  side = "right",
  title,
  description,
  children,
  footer,
  size = "md",
  className = "",
}: SheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const config = sideConfig[side];

  // ESC で閉じる
  useEffect(() => {
    if (!open) return;
    function handler(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // スクロールロック
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (open) sheetRef.current?.focus();
  }, [open]);

  // フォーカストラップ
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return;
    const focusable = sheetRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]),[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'
    );
    if (!focusable || focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
    >
      {/* オーバーレイ */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* シートパネル */}
      <div
        ref={sheetRef}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className={[
          "absolute flex flex-col bg-white shadow-2xl outline-none",
          config.panel,
          sizeClasses[side][size],
          "transition-transform duration-300",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {/* ヘッダー */}
        {(title || description) && (
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
            <div>
              {title && (
                <h2
                  id={titleId}
                  className="text-base font-semibold text-slate-900"
                >
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-1 text-sm text-slate-500">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="閉じる"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        )}

        {/* コンテンツ */}
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {/* フッター */}
        {footer && (
          <div className="border-t border-slate-200 px-6 py-4 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

// 使用例:
// const [open, setOpen] = useState(false);
// <Sheet
//   open={open}
//   onClose={() => setOpen(false)}
//   title="フィルター"
//   description="表示する項目を絞り込む"
//   footer={
//     <>
//       <Button variant="secondary" onClick={() => setOpen(false)}>キャンセル</Button>
//       <Button variant="primary" onClick={handleApply}>適用</Button>
//     </>
//   }
// >
//   <div className="flex flex-col gap-4">
//     <Select label="カテゴリ" options={categories} />
//     <DatePicker label="期間（開始）" />
//     <Switch label="公開のみ表示" />
//   </div>
// </Sheet>
