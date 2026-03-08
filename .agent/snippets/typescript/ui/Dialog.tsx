/**
 * Dialog — 確認ダイアログ（Modal ベースの特化型）
 *
 * 設計原則（Refactoring UI §8 モーダル）:
 * - 破壊的操作前の確認に特化（削除、送信、変更適用等）
 * - アイコン + タイトル + 説明 + アクションボタンの構造
 * - Danger バリアントでは赤系カラーで警告を表現
 * - Modal の原則を踏襲（ESC / 背景クリック / フォーカストラップ）
 *
 * 深度・影: shadow-2xl（モーダル最前面）、エレベーション一貫
 */

import { ReactNode, useEffect, useId, useRef, KeyboardEvent } from "react";
import { createPortal } from "react-dom";

type DialogVariant = "info" | "danger" | "warning";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  variant?: DialogVariant;
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  loading?: boolean;
}

const variantConfig: Record<
  DialogVariant,
  { iconBg: string; iconColor: string; confirmBg: string }
> = {
  info: {
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    confirmBg: "bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-500",
  },
  danger: {
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
    confirmBg: "bg-red-600 hover:bg-red-700 focus-visible:ring-red-500",
  },
  warning: {
    iconBg: "bg-yellow-100",
    iconColor: "text-yellow-600",
    confirmBg: "bg-yellow-600 hover:bg-yellow-700 focus-visible:ring-yellow-500",
  },
};

const defaultIcons: Record<DialogVariant, ReactNode> = {
  info: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  danger: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
    </svg>
  ),
  warning: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

export function Dialog({
  open,
  onClose,
  variant = "info",
  icon,
  title,
  description,
  confirmLabel = "確認",
  cancelLabel = "キャンセル",
  onConfirm,
  loading = false,
}: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const ids = useId();
  const titleId = `${ids}-dialog-title`;
  const descId = `${ids}-dialog-desc`;
  const config = variantConfig[variant];

  const handleClose = () => {
    if (!loading) onClose();
  };

  // ESCキーで閉じる
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape" && !loading) onClose();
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
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // フォーカス
  useEffect(() => {
    if (open) dialogRef.current?.focus();
  }, [open]);

  // フォーカストラップ
  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Tab") {
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
  }

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={description ? descId : undefined}>
      {/* オーバーレイ */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleClose} aria-hidden="true" />

      {/* ダイアログ本体 */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-md bg-white rounded-xl shadow-2xl outline-none"
      >
        <div className="p-6">
          {/* アイコン */}
          <div className={["mx-auto flex h-12 w-12 items-center justify-center rounded-full", config.iconBg, config.iconColor].join(" ")}>
            {icon ?? defaultIcons[variant]}
          </div>

          {/* テキスト */}
          <div className="mt-4 text-center">
            <h3 id={titleId} className="text-lg font-semibold text-slate-900">
              {title}
            </h3>
            {description && (
              <p id={descId} className="mt-2 text-sm text-slate-500 leading-relaxed">
                {description}
              </p>
            )}
          </div>
        </div>

        {/* アクション */}
        <div className="border-t border-slate-200 px-6 py-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="w-full sm:w-auto rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={[
              "w-full sm:w-auto rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              config.confirmBg,
            ].join(" ")}
          >
            {loading ? "処理中..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// 使用例:
// const [open, setOpen] = useState(false);
// <Dialog
//   open={open}
//   onClose={() => setOpen(false)}
//   variant="danger"
//   title="プロジェクトを削除しますか？"
//   description="この操作は取り消せません。すべてのデータが永久に失われます。"
//   confirmLabel="削除する"
//   onConfirm={handleDelete}
// />
