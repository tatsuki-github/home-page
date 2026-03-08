/**
 * Popover — ポップオーバー（任意コンテンツを表示するフローティングパネル）
 *
 * 設計原則（Refactoring UI §6-1 ドロップダウン）:
 * - Tooltip とは異なりリッチコンテンツ（フォーム、リスト等）を含む
 * - ESCキー / 外部クリックで閉じる
 * - 配置は 4 方向対応（top / bottom / left / right）
 * - シャドウ + ボーダーで深度を表現
 */

import {
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

type PopoverPlacement = "top" | "bottom" | "left" | "right";

interface PopoverProps {
  trigger: ReactNode;
  children: ReactNode;
  placement?: PopoverPlacement;
  /** トリガーのクリックで開閉 */
  className?: string;
}

export function Popover({
  trigger,
  children,
  placement = "bottom",
  className = "",
}: PopoverProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  // 位置計算
  useEffect(() => {
    if (!open || !triggerRef.current) return;

    function updatePosition() {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const gap = 8;

      const pos = {
        top: { top: rect.top - gap, left: rect.left + rect.width / 2 },
        bottom: { top: rect.bottom + gap, left: rect.left + rect.width / 2 },
        left: { top: rect.top + rect.height / 2, left: rect.left - gap },
        right: { top: rect.top + rect.height / 2, left: rect.right + gap },
      };

      setPosition(pos[placement]);
    }

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, placement]);

  // 外部クリックで閉じる
  useEffect(() => {
    if (!open) return;

    function handleClick(e: MouseEvent) {
      if (
        triggerRef.current?.contains(e.target as Node) ||
        popoverRef.current?.contains(e.target as Node)
      )
        return;
      setOpen(false);
    }

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  // ESCキーで閉じる
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const transformOrigin: Record<PopoverPlacement, string> = {
    top: "origin-bottom",
    bottom: "origin-top",
    left: "origin-right",
    right: "origin-left",
  };

  const translateClass: Record<PopoverPlacement, string> = {
    top: "-translate-x-1/2 -translate-y-full",
    bottom: "-translate-x-1/2",
    left: "-translate-x-full -translate-y-1/2",
    right: "-translate-y-1/2",
  };

  return (
    <div className={["relative inline-block", className].filter(Boolean).join(" ")}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 rounded"
      >
        {trigger}
      </button>

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            className={[
              "fixed z-50 min-w-[200px] rounded-xl bg-white shadow-xl border border-slate-200 p-4",
              transformOrigin[placement],
              translateClass[placement],
            ].join(" ")}
            style={{ top: position.top, left: position.left }}
          >
            {children}
          </div>,
          document.body
        )}
    </div>
  );
}

// 使用例:
// <Popover
//   trigger={<Button variant="secondary" size="sm">設定</Button>}
//   placement="bottom"
// >
//   <div className="space-y-3">
//     <h4 className="text-sm font-semibold text-slate-900">通知設定</h4>
//     <label className="flex items-center gap-2 text-sm">
//       <Switch size="sm" checked={emailNotif} onChange={setEmailNotif} />
//       メール通知
//     </label>
//   </div>
// </Popover>
