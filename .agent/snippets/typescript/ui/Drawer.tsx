/**
 * Drawer — スライドインパネル（左 / 右から出現）
 *
 * 設計原則（Refactoring UI §8 モーダル）:
 * - 背景暗転 + スライドアニメーションで注意を誘導
 * - ESCキー / 背景クリック / ×ボタンで閉じる
 * - フォーカストラップによるアクセシビリティ確保
 * - max-width で幅を制限（デフォルト: 320px / 480px）
 */

import {
  ReactNode,
  useEffect,
  useRef,
  KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";

type DrawerPlacement = "left" | "right";
type DrawerSize = "sm" | "md" | "lg" | "xl";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  placement?: DrawerPlacement;
  size?: DrawerSize;
}

const sizeClasses: Record<DrawerSize, string> = {
  sm: "max-w-xs",   // 320px
  md: "max-w-md",   // 448px
  lg: "max-w-lg",   // 512px
  xl: "max-w-xl",   // 576px
};

export function Drawer({
  open,
  onClose,
  title,
  children,
  placement = "right",
  size = "md",
}: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // ESCキーで閉じる
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  // スクロールロック
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // フォーカス管理
  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  // フォーカストラップ
  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Tab") {
      const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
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
    }
  }

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "drawer-title" : undefined}
      aria-label={title ? undefined : "パネル"}
    >
      {/* オーバーレイ */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* パネル */}
      <div
        ref={panelRef}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className={[
          "relative flex flex-col w-full bg-white shadow-2xl outline-none",
          sizeClasses[size],
          placement === "left" ? "mr-auto" : "ml-auto",
        ].join(" ")}
      >
        {/* ヘッダー */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          {title && (
            <h2
              id="drawer-title"
              className="text-lg font-semibold text-slate-900"
            >
              {title}
            </h2>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="ml-auto rounded-md p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* コンテンツ */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}

Drawer.Footer = function DrawerFooter({ children }: { children: ReactNode }) {
  return (
    <div className="border-t border-slate-200 px-6 py-4 flex items-center justify-end gap-3">
      {children}
    </div>
  );
};

// 使用例:
// const [open, setOpen] = useState(false);
// <Drawer open={open} onClose={() => setOpen(false)} title="フィルター">
//   <p>フィルタリング内容...</p>
//   <Drawer.Footer>
//     <Button variant="secondary" onClick={() => setOpen(false)}>キャンセル</Button>
//     <Button variant="primary" onClick={handleApply}>適用</Button>
//   </Drawer.Footer>
// </Drawer>
