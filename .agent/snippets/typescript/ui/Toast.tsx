/**
 * Toast — トースト通知システム（Context + Hook ベース）
 *
 * 設計原則（Refactoring UI）:
 * - セマンティックカラー（4種類）
 * - 右下に積み上げ表示
 * - 自動消去（デフォルト4秒）+ 手動閉じ可能
 *
 * 深度・影: shadow-lg（ポップオーバー／浮きパネル相当）、光源は上から
 */

import {
  createContext,
  useCallback,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { createPortal } from "react-dom";

type ToastVariant = "info" | "success" | "warning" | "error";

interface Toast {
  id: string;
  variant: ToastVariant;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastContextValue {
  toasts: Toast[];
  toast: (options: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const toastConfig: Record<
  ToastVariant,
  { bg: string; border: string; icon: string; titleColor: string; textColor: string }
> = {
  info: {
    bg: "bg-white",
    border: "border-l-4 border-blue-500",
    icon: "ℹ",
    titleColor: "text-slate-900",
    textColor: "text-slate-600",
  },
  success: {
    bg: "bg-white",
    border: "border-l-4 border-green-500",
    icon: "✓",
    titleColor: "text-slate-900",
    textColor: "text-slate-600",
  },
  warning: {
    bg: "bg-white",
    border: "border-l-4 border-yellow-500",
    icon: "⚠",
    titleColor: "text-slate-900",
    textColor: "text-slate-600",
  },
  error: {
    bg: "bg-white",
    border: "border-l-4 border-red-500",
    icon: "✕",
    titleColor: "text-slate-900",
    textColor: "text-slate-600",
  },
};

const iconColors: Record<ToastVariant, string> = {
  info: "text-blue-500",
  success: "text-green-500",
  warning: "text-yellow-500",
  error: "text-red-500",
};

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  const config = toastConfig[toast.variant];

  useEffect(() => {
    const duration = toast.duration ?? 4000;
    const timer = setTimeout(() => onDismiss(toast.id), duration);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  return (
    <div
      role="alert"
      aria-live="polite"
      className={[
        "flex items-start gap-3 w-80 rounded-lg shadow-lg p-4",
        "animate-in slide-in-from-right-5 duration-300",
        config.bg,
        config.border,
      ].join(" ")}
    >
      <span
        className={`flex-shrink-0 font-bold text-sm ${iconColors[toast.variant]}`}
        aria-hidden="true"
      >
        {config.icon}
      </span>
      <div className="flex-1 min-w-0">
        {toast.title && (
          <p className={`font-semibold text-sm ${config.titleColor}`}>
            {toast.title}
          </p>
        )}
        <p className={`text-sm ${config.textColor}`}>{toast.message}</p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="閉じる"
        className="flex-shrink-0 text-slate-400 hover:text-slate-600 transition-colors"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((options: Omit<Toast, "id">) => {
    // crypto.randomUUID は Web Crypto API（モダンブラウザ + Node.js 14.17+）
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts((prev) => [...prev, { ...options, id }]);
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
      {createPortal(
        <div
          className="fixed bottom-4 right-4 z-50 flex flex-col gap-2"
          aria-label="通知"
        >
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
          ))}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): Pick<ToastContextValue, "toast"> {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast は ToastProvider の内部で使用してください");
  }
  return { toast: ctx.toast };
}

// セットアップ:
// // main.tsx / App.tsx のルートで:
// <ToastProvider>
//   <App />
// </ToastProvider>

// 使用例:
// const { toast } = useToast();
// toast({ variant: "success", title: "保存完了", message: "変更が保存されました。" });
// toast({ variant: "error", message: "通信エラーが発生しました。" });
