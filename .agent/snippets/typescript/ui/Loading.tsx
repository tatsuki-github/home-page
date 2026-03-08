/**
 * Loading — ローディングバリエーション集
 *
 * 設計原則（Refactoring UI §仕上げ / §深度）:
 * - 既存の Spinner（回転円）・Skeleton（形状プレースホルダー）を補完する追加パターン
 * - LoadingDots: インラインの 3 点バウンスアニメーション（チャット等の「入力中」表示に）
 * - LoadingOverlay: セクション単位のオーバーレイ（部分的な再読み込みに）
 * - LoadingBar: ページ上部のインデタミネートプログレスバー（NProgress 風）
 * - ContentPlaceholder: テキスト + アクション付きのローディング状態
 * - すべてに role="status" + aria-label でアクセシビリティを確保
 * - アニメーションは prefers-reduced-motion を尊重
 */

import { ReactNode, useEffect, useId, useRef, useState } from "react";

// ================================================================
// 1. LoadingDots — 3 点バウンスアニメーション
// ================================================================

type DotsSize = "sm" | "md" | "lg";

interface LoadingDotsProps {
  size?: DotsSize;
  /** ドットのカラー（Tailwind bg-* クラス） */
  color?: string;
  label?: string;
  className?: string;
}

const dotSizeClasses: Record<DotsSize, string> = {
  sm: "h-1.5 w-1.5",
  md: "h-2 w-2",
  lg: "h-3 w-3",
};

const dotGapClasses: Record<DotsSize, string> = {
  sm: "gap-1",
  md: "gap-1.5",
  lg: "gap-2",
};

/**
 * インラインの 3 点バウンスローディング。
 * チャットの「入力中...」やボタン内のローディング表示に最適。
 *
 * CSS アニメーションは Tailwind の @keyframes を利用し、
 * animation-delay で順番にバウンスさせる。
 */
export function LoadingDots({
  size = "md",
  color = "bg-slate-500",
  label = "読み込み中",
  className = "",
}: LoadingDotsProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={["inline-flex items-center", dotGapClasses[size], className]
        .filter(Boolean)
        .join(" ")}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={[
            "rounded-full motion-safe:animate-bounce",
            dotSizeClasses[size],
            color,
          ].join(" ")}
          style={{ animationDelay: `${i * 150}ms`, animationDuration: "0.6s" }}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

// ================================================================
// 2. LoadingOverlay — セクション単位のオーバーレイ
// ================================================================

interface LoadingOverlayProps {
  /** オーバーレイを表示するか */
  visible: boolean;
  /** オーバーレイ中央に表示するコンテンツ（デフォルト: Spinner 風） */
  indicator?: ReactNode;
  /** ラベルテキスト */
  label?: string;
  /** 背景の不透明度（0–1） */
  opacity?: number;
  /** 子要素（オーバーレイの下に表示される対象コンテンツ） */
  children: ReactNode;
  className?: string;
}

export function LoadingOverlay({
  visible,
  indicator,
  label = "読み込み中",
  opacity = 0.65,
  children,
  className = "",
}: LoadingOverlayProps) {
  const clampedOpacity = Math.max(0, Math.min(1, opacity));

  return (
    <div className={["relative", className].filter(Boolean).join(" ")}>
      {children}
      {visible && (
        <div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-[inherit]"
          style={{ backgroundColor: `rgba(255, 255, 255, ${clampedOpacity})` }}
          role="status"
          aria-label={label}
        >
          {indicator ?? (
            <span
              className="inline-block h-8 w-8 rounded-full border-[3px] border-slate-200 border-t-blue-600 motion-safe:animate-spin"
              aria-hidden="true"
            />
          )}
          {label && (
            <span className="text-sm font-medium text-slate-600">{label}</span>
          )}
        </div>
      )}
    </div>
  );
}

// ================================================================
// 3. LoadingBar — ページ上部のインデタミネートバー
// ================================================================

interface LoadingBarProps {
  /** バーを表示するか */
  visible: boolean;
  /** バーのカラー（Tailwind bg-* クラス） */
  color?: string;
  /** バーの高さ（px） */
  height?: number;
  label?: string;
  className?: string;
}

/**
 * ページ上部に固定表示するインデタミネートプログレスバー。
 * NProgress 風の左右往復アニメーション。
 *
 * CSS アニメーションは inline style の @keyframes で実装し、
 * グローバルCSS汚染を避ける。
 */
export function LoadingBar({
  visible,
  color = "bg-blue-600",
  height = 3,
  label = "読み込み中",
  className = "",
}: LoadingBarProps) {
  const animationId = useId().replace(/:/g, "_");

  if (!visible) return null;

  return (
    <>
      <style>{`
        @keyframes loading-bar-${animationId} {
          0%   { transform: translateX(-100%); }
          50%  { transform: translateX(0%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
      <div
        className={["fixed top-0 left-0 right-0 z-50 overflow-hidden", className]
          .filter(Boolean)
          .join(" ")}
        style={{ height: `${Math.max(1, height)}px` }}
        role="status"
        aria-label={label}
      >
        <div
          className={["h-full w-1/3 rounded-r-full", color].filter(Boolean).join(" ")}
          style={{
            animation: `loading-bar-${animationId} 1.5s ease-in-out infinite`,
          }}
          aria-hidden="true"
        />
      </div>
    </>
  );
}

// ================================================================
// 4. ContentPlaceholder — ローディング状態のプレースホルダー
// ================================================================

interface ContentPlaceholderProps {
  /** アイコン（ローディングインジケーターの上に表示） */
  icon?: ReactNode;
  /** プレースホルダーのタイトル */
  title?: string;
  /** 説明文 */
  description?: string;
  /** アクション（リトライボタン等） */
  action?: ReactNode;
  /** ローディング中の表示か（true ならアニメーション付き） */
  loading?: boolean;
  className?: string;
}

export function ContentPlaceholder({
  icon,
  title = "読み込み中...",
  description,
  action,
  loading = true,
  className = "",
}: ContentPlaceholderProps) {
  return (
    <div
      className={[
        "flex flex-col items-center justify-center py-16 px-6 text-center",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role={loading ? "status" : undefined}
      aria-label={loading ? title : undefined}
    >
      {icon ? (
        <div className="mb-4 text-slate-400">{icon}</div>
      ) : loading ? (
        <span
          className="mb-4 inline-block h-10 w-10 rounded-full border-[3px] border-slate-200 border-t-blue-600 motion-safe:animate-spin"
          aria-hidden="true"
        />
      ) : null}
      <p className="text-base font-medium text-slate-700">{title}</p>
      {description && (
        <p className="mt-1 text-sm text-slate-500 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ================================================================
// 5. PulseLoader — パルス円アニメーション
// ================================================================

type PulseSize = "sm" | "md" | "lg";

interface PulseLoaderProps {
  size?: PulseSize;
  color?: string;
  label?: string;
  className?: string;
}

const pulseSizeClasses: Record<PulseSize, { outer: string; inner: string }> = {
  sm: { outer: "h-6 w-6", inner: "h-2.5 w-2.5" },
  md: { outer: "h-10 w-10", inner: "h-4 w-4" },
  lg: { outer: "h-14 w-14", inner: "h-6 w-6" },
};

/**
 * 脈動するパルスローダー。
 * 中心の円から波紋が広がるアニメーションで「処理中」を示す。
 */
export function PulseLoader({
  size = "md",
  color = "bg-blue-500",
  label = "処理中",
  className = "",
}: PulseLoaderProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={[
        "relative inline-flex items-center justify-center",
        pulseSizeClasses[size].outer,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* 波紋 */}
      <span
        className={[
          "absolute inset-0 rounded-full opacity-30 motion-safe:animate-ping",
          color,
        ].join(" ")}
        aria-hidden="true"
      />
      {/* 中心円 */}
      <span
        className={["rounded-full", pulseSizeClasses[size].inner, color].join(" ")}
        aria-hidden="true"
      />
    </span>
  );
}

// ================================================================
// 6. useDelayedLoading — チラつき防止フック
// ================================================================

/**
 * ローディング状態のチラつき（flash）を防止するフック。
 * isLoading が短時間で切り替わる場合に、最小表示時間を保証する。
 *
 * @param isLoading - 実際のローディング状態
 * @param delay - ローディング表示を開始するまでの遅延（ms）
 * @param minDuration - ローディング表示の最小継続時間（ms）
 */
export function useDelayedLoading(
  isLoading: boolean,
  delay = 200,
  minDuration = 500,
): boolean {
  const [showLoading, setShowLoading] = useState(false);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shownAtRef = useRef<number>(0);

  useEffect(() => {
    if (isLoading) {
      // hideTimer が走っていれば取り消し
      if (hideTimerRef.current !== null) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      // delay 後に表示
      showTimerRef.current = setTimeout(() => {
        shownAtRef.current = Date.now();
        setShowLoading(true);
      }, delay);
    } else {
      // showTimer が走っていれば取り消し（表示前にロード完了）
      if (showTimerRef.current !== null) {
        clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }
      // 既に表示中なら minDuration を保証してから非表示に
      const elapsed = Date.now() - shownAtRef.current;
      const remaining = Math.max(0, minDuration - elapsed);
      hideTimerRef.current = setTimeout(() => {
        setShowLoading(false);
      }, remaining);
    }

    return () => {
      if (showTimerRef.current !== null) clearTimeout(showTimerRef.current);
      if (hideTimerRef.current !== null) clearTimeout(hideTimerRef.current);
    };
  }, [isLoading, delay, minDuration]);

  return showLoading;
}

// 使用例:
// ================================================================
//
// // LoadingDots（インライン）
// <p>メッセージを送信中 <LoadingDots size="sm" /></p>
// <button disabled>送信中 <LoadingDots size="sm" color="bg-white" /></button>
//
// // LoadingOverlay（セクション単位）
// <LoadingOverlay visible={isFetching} label="データを更新中...">
//   <Table data={rows} />
// </LoadingOverlay>
//
// // LoadingBar（ページ上部）
// <LoadingBar visible={isNavigating} />
//
// // ContentPlaceholder（初回ローディング）
// <ContentPlaceholder
//   title="データを読み込んでいます"
//   description="しばらくお待ちください"
// />
//
// // PulseLoader
// <PulseLoader size="lg" color="bg-green-500" />
//
// // useDelayedLoading（チラつき防止）
// const showSpinner = useDelayedLoading(isLoading, 200, 500);
// {showSpinner && <Spinner />}
