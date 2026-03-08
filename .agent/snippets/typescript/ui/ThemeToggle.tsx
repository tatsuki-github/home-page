/**
 * ThemeToggle — ダーク/ライトモード切替
 *
 * 設計原則（Refactoring UI）:
 * - トグルのアニメーションは 200ms 以内（速すぎず遅すぎず）
 * - アイコンは太陽（ライト）と月（ダーク）で意味が明確
 * - 3択（Light/Dark/System）はセグメントコントロールで提示
 * - class ストラテジー（html.dark）と data-theme ストラテジー両対応
 */

import { useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";

interface ThemeToggleProps {
  defaultTheme?: Theme;
  onChange?: (theme: Theme) => void;
  variant?: "icon" | "switch" | "segment";
  storageKey?: string;
}

function getSystemTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const resolved = theme === "system" ? getSystemTheme() : theme;
  if (resolved === "dark") {
    root.classList.add("dark");
    root.setAttribute("data-theme", "dark");
  } else {
    root.classList.remove("dark");
    root.setAttribute("data-theme", "light");
  }
}

export function useTheme(storageKey = "theme") {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") return "system";
    return (localStorage.getItem(storageKey) as Theme) ?? "system";
  });

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem(storageKey, theme);
  }, [theme, storageKey]);

  // システムテーマ変更を監視
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  return { theme, setTheme };
}

// ── アイコン切替ボタン ───────────────────────────────────────────

export function ThemeToggle({
  defaultTheme = "system",
  onChange,
  variant = "icon",
  storageKey = "theme",
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme(storageKey);

  const isDark =
    theme === "dark" || (theme === "system" && typeof window !== "undefined" && getSystemTheme() === "dark");

  function toggle() {
    const next: Theme = isDark ? "light" : "dark";
    setTheme(next);
    onChange?.(next);
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label={isDark ? "ライトモードに切替" : "ダークモードに切替"}
        className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
      >
        <span
          className="transition-transform duration-200"
          style={{ transform: isDark ? "rotate(0deg)" : "rotate(180deg)" }}
        >
          {isDark ? <MoonIcon /> : <SunIcon />}
        </span>
      </button>
    );
  }

  if (variant === "switch") {
    return (
      <label className="inline-flex items-center gap-3 cursor-pointer">
        <SunIcon className="h-4 w-4 text-slate-500" />
        <button
          role="switch"
          type="button"
          aria-checked={isDark}
          onClick={toggle}
          className={[
            "relative h-6 w-11 rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500",
            isDark ? "bg-blue-600" : "bg-slate-300",
          ].join(" ")}
        >
          <span
            className={[
              "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200",
              isDark ? "translate-x-5" : "translate-x-0",
            ].join(" ")}
          />
        </button>
        <MoonIcon className="h-4 w-4 text-slate-500" />
      </label>
    );
  }

  // segment: Light / System / Dark の 3択
  const options: { value: Theme; label: string }[] = [
    { value: "light", label: "ライト" },
    { value: "system", label: "自動" },
    { value: "dark", label: "ダーク" },
  ];

  return (
    <div
      role="group"
      aria-label="テーマ選択"
      className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => { setTheme(opt.value); onChange?.(opt.value); }}
          className={[
            "px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
            theme === opt.value
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:text-slate-700",
          ].join(" ")}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function SunIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="5" />
      <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// 使用例:
// // アイコン切替（ナビバーに配置）
// <ThemeToggle variant="icon" />
//
// // スイッチ（設定ページに配置）
// <ThemeToggle variant="switch" onChange={(t) => console.log(t)} />
//
// // セグメント 3択
// <ThemeToggle variant="segment" />
