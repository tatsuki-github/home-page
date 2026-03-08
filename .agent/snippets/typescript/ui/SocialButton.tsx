/**
 * SocialButton — ソーシャルログイン / OAuth ボタン
 *
 * 設計原則（Refactoring UI）:
 * - ブランドカラーは認知性のために使用するが、過度に主張しない
 * - ロゴとテキストのセットで「何でログインするか」を明確に
 * - ホワイトベース + ボーダースタイルで複数プロバイダーが並んでも統一感
 * - ローディング状態は Spinner で進行中を示す
 */

import { ButtonHTMLAttributes } from "react";

type SocialProvider =
  | "google"
  | "github"
  | "twitter"
  | "facebook"
  | "apple"
  | "microsoft"
  | "slack"
  | "discord"
  | "linkedin";

interface SocialButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  provider: SocialProvider;
  label?: string;
  loading?: boolean;
  variant?: "default" | "icon" | "branded";
}

const PROVIDERS: Record<
  SocialProvider,
  { label: string; bgColor: string; textColor: string; borderColor: string; icon: () => JSX.Element }
> = {
  google: {
    label: "Googleで続ける",
    bgColor: "bg-white hover:bg-slate-50",
    textColor: "text-slate-700",
    borderColor: "border-slate-300",
    icon: GoogleIcon,
  },
  github: {
    label: "GitHubで続ける",
    bgColor: "bg-[#24292e] hover:bg-[#1a1e22]",
    textColor: "text-white",
    borderColor: "border-transparent",
    icon: GitHubIcon,
  },
  twitter: {
    label: "Xで続ける",
    bgColor: "bg-black hover:bg-slate-900",
    textColor: "text-white",
    borderColor: "border-transparent",
    icon: XIcon,
  },
  facebook: {
    label: "Facebookで続ける",
    bgColor: "bg-[#1877F2] hover:bg-[#166FE5]",
    textColor: "text-white",
    borderColor: "border-transparent",
    icon: FacebookIcon,
  },
  apple: {
    label: "Appleで続ける",
    bgColor: "bg-black hover:bg-slate-900",
    textColor: "text-white",
    borderColor: "border-transparent",
    icon: AppleIcon,
  },
  microsoft: {
    label: "Microsoftで続ける",
    bgColor: "bg-white hover:bg-slate-50",
    textColor: "text-slate-700",
    borderColor: "border-slate-300",
    icon: MicrosoftIcon,
  },
  slack: {
    label: "Slackで続ける",
    bgColor: "bg-white hover:bg-slate-50",
    textColor: "text-slate-700",
    borderColor: "border-slate-300",
    icon: SlackIcon,
  },
  discord: {
    label: "Discordで続ける",
    bgColor: "bg-[#5865F2] hover:bg-[#4752C4]",
    textColor: "text-white",
    borderColor: "border-transparent",
    icon: DiscordIcon,
  },
  linkedin: {
    label: "LinkedInで続ける",
    bgColor: "bg-[#0A66C2] hover:bg-[#095AB3]",
    textColor: "text-white",
    borderColor: "border-transparent",
    icon: LinkedInIcon,
  },
};

export function SocialButton({
  provider,
  label,
  loading = false,
  variant = "default",
  disabled,
  className = "",
  ...props
}: SocialButtonProps) {
  const p = PROVIDERS[provider];
  const displayLabel = label ?? p.label;
  const isIconOnly = variant === "icon";

  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-label={isIconOnly ? displayLabel : undefined}
      aria-busy={loading}
      className={[
        "inline-flex items-center justify-center gap-3 rounded-lg border font-medium",
        "transition-all duration-150",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        "shadow-sm",
        isIconOnly ? "h-10 w-10" : "h-11 px-5 text-sm w-full",
        p.bgColor,
        p.textColor,
        p.borderColor,
        className,
      ].join(" ")}
      {...props}
    >
      {loading ? (
        <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
          <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      ) : (
        <span className="flex-shrink-0 h-5 w-5" aria-hidden="true">
          <p.icon />
        </span>
      )}
      {!isIconOnly && <span>{displayLabel}</span>}
    </button>
  );
}

// ── プロバイダーアイコン ─────────────────────────────────────────

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.54 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full">
      <path fill="#F35325" d="M1 1h10v10H1z" />
      <path fill="#81BC06" d="M13 1h10v10H13z" />
      <path fill="#05A6F0" d="M1 13h10v10H1z" />
      <path fill="#FFBA08" d="M13 13h10v10H13z" />
    </svg>
  );
}

function SlackIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full">
      <path d="M5.042 15.165a2.528 2.528 0 01-2.52 2.52 2.528 2.528 0 01-2.522-2.52 2.528 2.528 0 012.522-2.521h2.52v2.521zm1.271 0a2.528 2.528 0 012.521-2.521 2.528 2.528 0 012.521 2.52v6.313a2.528 2.528 0 01-2.52 2.522 2.528 2.528 0 01-2.522-2.522v-6.312zM8.834 5.042a2.528 2.528 0 01-2.521-2.52A2.528 2.528 0 018.834 0a2.528 2.528 0 012.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 012.521 2.521 2.528 2.528 0 01-2.52 2.521H2.522A2.528 2.528 0 010 8.834a2.528 2.528 0 012.522-2.52h6.312zm10.122 2.521a2.528 2.528 0 012.522-2.521A2.528 2.528 0 0124 8.834a2.528 2.528 0 01-2.522 2.521h-2.52V8.834zm-1.268 0a2.528 2.528 0 01-2.523 2.521 2.528 2.528 0 01-2.52-2.52V2.522A2.528 2.528 0 0115.165 0a2.528 2.528 0 012.523 2.522v6.312zm-2.523 10.122a2.528 2.528 0 012.523 2.522A2.528 2.528 0 0115.165 24a2.528 2.528 0 01-2.52-2.522v-2.52h2.52zm0-1.268a2.528 2.528 0 01-2.52-2.523 2.528 2.528 0 012.52-2.52h6.313A2.528 2.528 0 0124 15.165a2.528 2.528 0 01-2.522 2.523h-6.313z" fill="#E01E5A" />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
      <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

// 使用例:
// <div className="flex flex-col gap-3 max-w-sm">
//   <SocialButton provider="google" onClick={() => signIn("google")} />
//   <SocialButton provider="github" onClick={() => signIn("github")} />
//   <SocialButton provider="apple" onClick={() => signIn("apple")} />
// </div>
//
// // アイコンのみ（横並び）
// <div className="flex gap-2">
//   {(["google", "github", "twitter"] as const).map((p) => (
//     <SocialButton key={p} provider={p} variant="icon" />
//   ))}
// </div>
