/**
 * CodeBlock — シンタックスハイライト風コード表示（コピー機能付き）
 *
 * 設計原則（Refactoring UI）:
 * - コードは等幅フォントで視覚的に区別（KBD コンポーネントと対照的なブロック表示）
 * - アクセントボーダー（上辺）でコードブロックとしての役割を強調
 * - コピーボタンは右上隅に控えめに配置（Tertiary アクション）
 * - 言語ラベルは Tertiary テキスト（小さく薄い色）
 */

import { ReactNode, useEffect, useRef, useState } from "react";

type CodeLanguage =
  | "typescript"
  | "javascript"
  | "tsx"
  | "jsx"
  | "css"
  | "html"
  | "json"
  | "bash"
  | "shell"
  | "python"
  | "rust"
  | "go"
  | "text";

interface CodeBlockProps {
  code: string;
  language?: CodeLanguage;
  title?: string;
  showLineNumbers?: boolean;
  copyable?: boolean;
  maxHeight?: string | number;
  className?: string;
}

const languageLabels: Record<CodeLanguage, string> = {
  typescript: "TypeScript",
  javascript: "JavaScript",
  tsx: "TSX",
  jsx: "JSX",
  css: "CSS",
  html: "HTML",
  json: "JSON",
  bash: "Bash",
  shell: "Shell",
  python: "Python",
  rust: "Rust",
  go: "Go",
  text: "Text",
};

export function CodeBlock({
  code,
  language = "text",
  title,
  showLineNumbers = false,
  copyable = true,
  maxHeight,
  className = "",
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // アンマウント時にタイマーをクリーンアップ（メモリリーク防止）
  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  const handleCopy = async () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      resetTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // フォールバック（古い環境）
      const el = document.createElement("textarea");
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      resetTimer.current = setTimeout(() => setCopied(false), 2000);
    }
  };

  const lines = code.split("\n");

  return (
    <div
      className={[
        "group relative rounded-xl overflow-hidden border border-slate-800",
        "bg-slate-900 shadow-md",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ヘッダー */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-700/50 bg-slate-800/50 px-4 py-2.5">
        <div className="flex items-center gap-2">
          {/* macOS 風ドット（装飾） */}
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />

          {title && (
            <span className="ml-2 text-xs text-slate-400 font-medium">
              {title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* 言語ラベル */}
          <span className="text-xs text-slate-500 font-mono">
            {languageLabels[language]}
          </span>

          {/* コピーボタン */}
          {copyable && (
            <button
              type="button"
              onClick={handleCopy}
              className={[
                "flex items-center gap-1.5 rounded-md px-2 py-1 text-xs transition-all",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400",
                copied
                  ? "bg-green-500/20 text-green-400"
                  : "text-slate-400 hover:bg-slate-700 hover:text-slate-200",
              ].join(" ")}
              aria-label={copied ? "コピーしました" : "コードをコピー"}
            >
              {copied ? (
                <>
                  <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  コピー済み
                </>
              ) : (
                <>
                  <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                  コピー
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* コード本体 */}
      <div
        className="overflow-auto"
        style={{ maxHeight }}
      >
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, i) => (
              <tr key={i} className="group/line hover:bg-slate-800/50">
                {showLineNumbers && (
                  <td className="select-none py-0 pl-4 pr-3 text-right text-xs text-slate-600 font-mono leading-6 w-10 align-top">
                    {i + 1}
                  </td>
                )}
                <td className="py-0 pl-4 pr-4 font-mono text-sm leading-6 text-slate-100 align-top whitespace-pre">
                  {line || "\u00A0"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ================================================================
// InlineCode — インラインコードスニペット
// ================================================================

export function InlineCode({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <code
      className={[
        "rounded px-1.5 py-0.5 font-mono text-sm",
        "bg-slate-100 text-slate-800 border border-slate-200",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </code>
  );
}

// 使用例:
// // 基本的な使用法
// <CodeBlock
//   language="typescript"
//   title="Button.tsx"
//   code={`
// export function Button({ children, variant = "primary" }: ButtonProps) {
//   return (
//     <button className={variantClasses[variant]}>
//       {children}
//     </button>
//   );
// }`.trim()}
//   showLineNumbers
// />
//
// // インラインコード
// <p className="text-sm">
//   <InlineCode>npm install</InlineCode> を実行してください
// </p>
