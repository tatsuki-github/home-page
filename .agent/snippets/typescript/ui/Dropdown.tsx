/**
 * Dropdown — ドロップダウンメニュー
 *
 * 設計原則（Refactoring UI §3-6 固定観念を超える）:
 * - セクション分割・アイコン・説明テキスト付きの高機能ドロップダウン
 * - ESCキー / 外部クリックで閉じる
 *
 * UX（Fitts's / Hick's）: メニュー項目は min-h-[44px]、トリガーは呼び出し側で 44px 以上を推奨
 */

import {
  ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
  KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";

interface MenuItem {
  type?: "item";
  label: ReactNode;
  description?: string;
  icon?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  /** 破壊的操作（赤色で表示）*/
  destructive?: boolean;
  href?: string;
}

interface MenuDivider {
  type: "divider";
}

interface MenuSection {
  type: "section";
  label: string;
  items: MenuItem[];
}

type MenuEntry = MenuItem | MenuDivider | MenuSection;

interface DropdownProps {
  trigger: ReactNode;
  items: MenuEntry[];
  placement?: "bottom-start" | "bottom-end";
  className?: string;
}

export function Dropdown({
  trigger,
  items,
  placement = "bottom-end",
  className = "",
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  // 外部クリックで閉じる
  useEffect(() => {
    if (!open) return;

    function handleClick(e: MouseEvent) {
      if (
        triggerRef.current?.contains(e.target as Node) ||
        menuRef.current?.contains(e.target as Node)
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

  // メニュー内キーボード操作
  function handleMenuKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const focusable = menuRef.current?.querySelectorAll<HTMLElement>(
      '[role="menuitem"]:not([disabled])'
    );
    if (!focusable || focusable.length === 0) return;

    const current = Array.from(focusable).indexOf(document.activeElement as HTMLElement);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusable[(current + 1) % focusable.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusable[(current - 1 + focusable.length) % focusable.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      focusable[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      focusable[focusable.length - 1]?.focus();
    }
  }

  function handleItemClick(item: MenuItem) {
    if (item.disabled) return;
    item.onClick?.();
    setOpen(false);
  }

  const placementClass =
    placement === "bottom-start" ? "left-0" : "right-0";

  function renderMenuItem(item: MenuItem, i: number) {
    const Tag = item.href ? "a" : "button";
    return (
      <Tag
        key={i}
        role="menuitem"
        href={item.href}
        type={item.href ? undefined : "button"}
        disabled={item.disabled}
        onClick={() => handleItemClick(item)}
        className={[
          "flex w-full items-center min-h-[44px] gap-3 px-4 py-2.5 text-left text-sm",
          "transition-colors duration-100",
          "focus:outline-none",
          item.destructive
            ? "text-red-600 hover:bg-red-50 focus:bg-red-50"
            : "text-slate-700 hover:bg-slate-100 focus:bg-slate-100",
          item.disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {item.icon && (
          <span className="flex-shrink-0 mt-0.5 text-base" aria-hidden="true">
            {item.icon}
          </span>
        )}
        <span className="flex-1 min-w-0">
          <span className="block font-medium leading-5">{item.label}</span>
          {item.description && (
            <span className="block text-xs text-slate-400 mt-0.5">
              {item.description}
            </span>
          )}
        </span>
      </Tag>
    );
  }

  function renderEntries(entries: MenuEntry[]) {
    return entries.map((entry, i) => {
      if (entry.type === "divider") {
        return <hr key={i} className="my-1 border-slate-100" />;
      }
      if (entry.type === "section") {
        return (
          <div key={i}>
            <p className="px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {entry.label}
            </p>
            {entry.items.map((item, j) => renderMenuItem(item, j))}
          </div>
        );
      }
      return renderMenuItem(entry, i);
    });
  }

  return (
    <div className={["relative inline-block", className].filter(Boolean).join(" ")}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 rounded"
      >
        {trigger}
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label="メニュー"
            onKeyDown={handleMenuKeyDown}
            className={[
              "fixed z-50 min-w-[14rem] rounded-xl bg-white py-1.5 shadow-xl",
              "border border-slate-200",
              "animate-in fade-in-0 zoom-in-95 duration-150 origin-top-right",
            ].join(" ")}
            style={(() => {
              const rect = triggerRef.current?.getBoundingClientRect();
              if (!rect) return {};
              return {
                top: rect.bottom + 8 + window.scrollY,
                ...(placement === "bottom-end"
                  ? { right: window.innerWidth - rect.right }
                  : { left: rect.left }),
              };
            })()}
          >
            {renderEntries(items)}
          </div>,
          document.body
        )}
    </div>
  );
}

// 使用例:
// <Dropdown
//   trigger={<Button variant="secondary" size="sm">操作 ▾</Button>}
//   items={[
//     { label: "編集", icon: "✏️", onClick: handleEdit },
//     { label: "複製", icon: "📋", onClick: handleDuplicate },
//     { type: "divider" },
//     { label: "削除", icon: "🗑", destructive: true, onClick: handleDelete },
//   ]}
// />
