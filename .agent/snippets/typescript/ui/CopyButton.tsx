/**
 * CopyButton — クリップボードコピー ボタン
 *
 * 設計原則（Refactoring UI）:
 * - コピー完了フィードバックは控えめなアニメーション（アイコン変化 + 短いトースト不要）
 * - アイコンのみボタンは aria-label を必須とする（アクセシビリティ）
 * - 成功状態は Primary カラーを使わず緑系で「完了」を表現
 * - リセットタイミングは 2秒（短すぎず長すぎず）
 */

import { useState, useCallback } from "react";

type CopyButtonVariant = "icon" | "icon-text" | "text";
type CopyButtonSize = "sm" | "md" | "lg";

interface CopyButtonProps {
  text: string; // コピーするテキスト
  variant?: CopyButtonVariant;
  size?: CopyButtonSize;
  label?: string; // "コピー" などのラベル文字列
  successLabel?: string; // コピー成功時のラベル
  resetDelay?: number; // 成功表示のリセット時間(ms)
  onCopy?: (text: string) => void;
  className?: string;
}

const sizeClasses: Record<CopyButtonSize, { button: string; icon: string }> = {
  sm: { button: "h-7 px-2 text-xs gap-1", icon: "h-3.5 w-3.5" },
  md: { button: "h-8 px-2.5 text-sm gap-1.5", icon: "h-4 w-4" },
  lg: { button: "h-10 px-3 text-sm gap-2", icon: "h-5 w-5" },
};

export function CopyButton({
  text,
  variant = "icon",
  size = "md",
  label = "コピー",
  successLabel = "コピー済み",
  resetDelay = 2000,
  onCopy,
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopy?.(text);
      setTimeout(() => setCopied(false), resetDelay);
    } catch {
      // フォールバック: execCommand
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      onCopy?.(text);
      setTimeout(() => setCopied(false), resetDelay);
    }
  }, [text, onCopy, resetDelay]);

  const { button, icon } = sizeClasses[size];
  const isIconOnly = variant === "icon";

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={isIconOnly ? (copied ? successLabel : label) : undefined}
      title={isIconOnly ? (copied ? successLabel : label) : undefined}
      className={[
        "inline-flex items-center justify-center rounded-md font-medium",
        "border transition-all duration-150",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
        copied
          ? "border-green-300 bg-green-50 text-green-700 focus-visible:ring-green-500"
          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-blue-500",
        button,
        className,
      ].join(" ")}
    >
      {/* アイコン */}
      {(variant === "icon" || variant === "icon-text") && (
        <span className={`flex-shrink-0 ${icon} transition-transform duration-150 ${copied ? "scale-110" : ""}`} aria-hidden="true">
          {copied ? <CheckIcon /> : <CopyIcon />}
        </span>
      )}

      {/* テキスト */}
      {(variant === "icon-text" || variant === "text") && (
        <span className="transition-colors">{copied ? successLabel : label}</span>
      )}
    </button>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-full w-full">
      <rect x="5" y="5" width="9" height="10" rx="1.5" />
      <path d="M3 11H2a1 1 0 01-1-1V2a1 1 0 011-1h8a1 1 0 011 1v2" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" className="h-full w-full">
      <path d="M3 8l4 4 6-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── インライン使用: テキスト + コピーボタンの組み合わせ ─────────

interface CopyFieldProps {
  value: string;
  label?: string;
  mono?: boolean;
}

export function CopyField({ value, label, mono = true }: CopyFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <span className="text-xs font-medium text-slate-600">{label}</span>
      )}
      <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
        <span
          className={[
            "flex-1 truncate text-sm text-slate-700",
            mono ? "font-mono" : "",
          ].join(" ")}
        >
          {value}
        </span>
        <CopyButton text={value} variant="icon" size="sm" />
      </div>
    </div>
  );
}

// 使用例:
// // アイコンのみ（コードブロックの右上など）
// <CopyButton text={code} />
//
// // アイコン + テキスト
// <CopyButton text={url} variant="icon-text" size="lg" />
//
// // API キー表示欄
// <CopyField label="APIキー" value="sk-abc123..." />
