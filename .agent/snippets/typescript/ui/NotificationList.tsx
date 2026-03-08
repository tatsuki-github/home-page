/**
 * NotificationList / NotificationBell — 通知一覧 + ベルアイコン
 *
 * 設計原則（Refactoring UI）:
 * - 未読は左アクセントボーダーと背景色で視覚的に区別
 * - タイムスタンプは Tertiary テキスト（薄い色・小さいサイズ）
 * - 通知数バッジは Badge と同じデザイントークンで統一
 * - Popover 内に収める（画面をブロックしない）
 */

import { ReactNode, useState, useRef, useEffect } from "react";

export interface Notification {
  id: string | number;
  title: string;
  message?: string;
  timestamp: string; // 表示用文字列（"5分前" など）
  read: boolean;
  icon?: ReactNode;
  href?: string;
  onClick?: () => void;
}

interface NotificationBellProps {
  notifications: Notification[];
  onMarkAllRead?: () => void;
  onMarkRead?: (id: string | number) => void;
  maxVisible?: number;
}

export function NotificationBell({
  notifications,
  onMarkAllRead,
  onMarkRead,
  maxVisible = 8,
}: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const visible = notifications.slice(0, maxVisible);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`通知 ${unreadCount > 0 ? `${unreadCount}件の未読` : ""}`}
        aria-expanded={open}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white"
            aria-hidden="true"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 z-50 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
          role="dialog"
          aria-label="通知一覧"
        >
          {/* ヘッダー */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">
              通知
              {unreadCount > 0 && (
                <span className="ml-2 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-100 px-1.5 text-xs font-medium text-red-600">
                  {unreadCount}
                </span>
              )}
            </h2>
            {unreadCount > 0 && onMarkAllRead && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-xs text-blue-600 hover:text-blue-800 focus:outline-none focus-visible:underline"
              >
                すべて既読
              </button>
            )}
          </div>

          {/* リスト */}
          <ul
            role="list"
            className="max-h-[360px] overflow-y-auto divide-y divide-slate-50"
          >
            {visible.length === 0 ? (
              <li className="px-4 py-10 text-center text-sm text-slate-400">
                通知はありません
              </li>
            ) : (
              visible.map((n) => (
                <NotificationItem
                  key={n.id}
                  notification={n}
                  onRead={() => onMarkRead?.(n.id)}
                />
              ))
            )}
          </ul>

          {/* フッター */}
          {notifications.length > maxVisible && (
            <div className="border-t border-slate-100 px-4 py-2 text-center">
              <button
                type="button"
                className="text-xs text-blue-600 hover:text-blue-800 focus:outline-none focus-visible:underline"
              >
                すべての通知を見る
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface NotificationItemProps {
  notification: Notification;
  onRead?: () => void;
}

function NotificationItem({ notification: n, onRead }: NotificationItemProps) {
  const Tag = n.href ? "a" : "button";

  return (
    <li
      className={[
        "relative transition-colors",
        !n.read ? "bg-blue-50" : "hover:bg-slate-50",
      ].join(" ")}
    >
      {!n.read && (
        <span
          className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500"
          aria-hidden="true"
        />
      )}
      <Tag
        {...(n.href ? { href: n.href } : { type: "button" as const })}
        onClick={() => { n.onClick?.(); onRead?.(); }}
        className="flex w-full gap-3 px-4 py-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
      >
        {/* アイコン */}
        {n.icon ? (
          <span className="mt-0.5 flex-shrink-0">{n.icon}</span>
        ) : (
          <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <BellIcon className="h-4 w-4" />
          </span>
        )}

        {/* テキスト */}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-slate-900 leading-snug">
            {n.title}
          </span>
          {n.message && (
            <span className="mt-0.5 block text-xs text-slate-500 line-clamp-2 leading-relaxed">
              {n.message}
            </span>
          )}
          <span className="mt-1 block text-xs text-slate-400">{n.timestamp}</span>
        </span>

        {/* 未読ドット */}
        {!n.read && (
          <span className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
        )}
      </Tag>
    </li>
  );
}

function BellIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// 使用例:
// const [notifs, setNotifs] = useState<Notification[]>([
//   { id: 1, title: "新しいコメント", message: "田中さんがコメントしました", timestamp: "5分前", read: false },
//   { id: 2, title: "タスク完了", message: "レビューが完了しました", timestamp: "1時間前", read: true },
// ]);
// <NotificationBell
//   notifications={notifs}
//   onMarkAllRead={() => setNotifs((prev) => prev.map((n) => ({ ...n, read: true })))}
//   onMarkRead={(id) => setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n))}
// />
