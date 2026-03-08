/**
 * ChatBubble / ChatMessage — チャットメッセージ UI
 *
 * 設計原則（Refactoring UI）:
 * - 自分のメッセージ: 右寄せ + Primary カラー背景
 * - 相手のメッセージ: 左寄せ + Neutral 背景（ページから浮き出ない程度）
 * - アバターはメッセージ群の最初にのみ表示（視覚的ノイズ削減）
 * - タイムスタンプは Tertiary で控えめに
 * - ステータスアイコン（送信中/既読）は右下に小さく
 */

import { useState, KeyboardEvent, ReactNode } from "react";

export type MessageStatus = "sending" | "sent" | "delivered" | "read" | "error";

export interface Message {
  id: string | number;
  content: ReactNode;
  sender: "me" | "other";
  avatar?: string;
  senderName?: string;
  timestamp: string;
  status?: MessageStatus;
  showAvatar?: boolean; // 連続メッセージでアバターを省略する場合
}

interface ChatBubbleProps {
  message: Message;
}

export function ChatBubble({ message: m }: ChatBubbleProps) {
  const isMe = m.sender === "me";

  return (
    <div
      className={[
        "flex gap-2.5 items-end",
        isMe ? "flex-row-reverse" : "flex-row",
      ].join(" ")}
    >
      {/* アバター */}
      <div className={`flex-shrink-0 w-8 ${!m.showAvatar ? "invisible" : ""}`}>
        {m.avatar ? (
          <img
            src={m.avatar}
            alt={m.senderName ?? ""}
            className="h-8 w-8 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-600">
            {m.senderName?.[0]?.toUpperCase() ?? "?"}
          </span>
        )}
      </div>

      {/* バブル本体 */}
      <div className={`flex flex-col gap-0.5 max-w-[70%] ${isMe ? "items-end" : "items-start"}`}>
        {/* 送信者名（相手のメッセージかつアバター表示時のみ） */}
        {!isMe && m.showAvatar && m.senderName && (
          <span className="ml-1 text-xs font-medium text-slate-500">
            {m.senderName}
          </span>
        )}

        <div
          className={[
            "rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm",
            isMe
              ? "rounded-br-sm bg-blue-600 text-white"
              : "rounded-bl-sm bg-slate-100 text-slate-900",
          ].join(" ")}
        >
          {m.content}
        </div>

        {/* タイムスタンプ + ステータス */}
        <div className={`flex items-center gap-1 ${isMe ? "flex-row-reverse" : "flex-row"}`}>
          <span className="text-[10px] text-slate-400 px-1">{m.timestamp}</span>
          {isMe && m.status && <StatusIcon status={m.status} />}
        </div>
      </div>
    </div>
  );
}

function StatusIcon({ status }: { status: MessageStatus }) {
  if (status === "sending") {
    return (
      <svg className="h-3 w-3 animate-spin text-slate-400" viewBox="0 0 24 24" fill="none" aria-label="送信中">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
        <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (status === "sent") {
    return (
      <svg className="h-3.5 w-3.5 text-slate-400" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-label="送信済み">
        <path d="M3 8l4 4 6-7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (status === "delivered") {
    return (
      <svg className="h-3.5 w-3.5 text-slate-400" viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="2" aria-label="配信済み">
        <path d="M1 8l4 4 6-7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7 8l4 4 6-7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (status === "read") {
    return (
      <svg className="h-3.5 w-3.5 text-blue-500" viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="2" aria-label="既読">
        <path d="M1 8l4 4 6-7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7 8l4 4 6-7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (status === "error") {
    return (
      <svg className="h-3.5 w-3.5 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-label="送信失敗">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4m0 4h.01" strokeLinecap="round" />
      </svg>
    );
  }
  return null;
}

// ── チャット全体コンテナ ──────────────────────────────────────────

interface ChatContainerProps {
  messages: Message[];
  className?: string;
}

export function ChatContainer({ messages, className = "" }: ChatContainerProps) {
  return (
    <div className={`flex flex-col gap-3 px-4 py-4 overflow-y-auto ${className}`}>
      {messages.map((msg) => (
        <ChatBubble key={msg.id} message={msg} />
      ))}
    </div>
  );
}

// ── チャット入力欄 ───────────────────────────────────────────────

interface ChatInputProps {
  onSend?: (text: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function ChatInput({
  onSend,
  placeholder = "メッセージを入力...",
  disabled = false,
}: ChatInputProps) {
  const [text, setText] = useState("");

  function handleSend() {
    if (!text.trim()) return;
    onSend?.(text.trim());
    setText("");
  }

  function handleKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex items-end gap-2 border-t border-slate-200 bg-white px-4 py-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKey}
        disabled={disabled}
        placeholder={placeholder}
        rows={1}
        className="flex-1 resize-none rounded-2xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
        style={{ maxHeight: "120px", overflowY: "auto" }}
      />
      <button
        type="button"
        onClick={handleSend}
        disabled={disabled || !text.trim()}
        aria-label="送信"
        className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm hover:bg-blue-700 active:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 transition-colors"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}

// 使用例:
// const [messages, setMessages] = useState<Message[]>([
//   { id: 1, content: "こんにちは！", sender: "other", senderName: "田中", timestamp: "10:00", showAvatar: true },
//   { id: 2, content: "よろしくお願いします", sender: "me", timestamp: "10:01", status: "read", showAvatar: true },
// ]);
// function handleSend(text: string) {
//   setMessages((prev) => [...prev, {
//     id: Date.now(), content: text, sender: "me",
//     timestamp: new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" }),
//     status: "sending", showAvatar: true,
//   }]);
// }
// <div className="flex flex-col h-[500px] border rounded-xl overflow-hidden">
//   <ChatContainer messages={messages} className="flex-1" />
//   <ChatInput onSend={handleSend} />
// </div>
