/**
 * Spinner — ローディングインジケーター
 *
 * 設計原則（Refactoring UI §仕上げ / ui-design）:
 * - role="status" + aria-label でスクリーンリーダーに意味を伝える
 * - <span className="sr-only"> でスクリーンリーダー向けテキストを提供
 * - motion-safe:animate-spin で prefers-reduced-motion を尊重（前庭障害への配慮）
 *   ※ motion-reduce:animate-none ではなく motion-safe:animate-spin を採用することで
 *      reduced-motion 設定時はデフォルトで静止状態になる（より明示的）
 *
 * UX（Doherty Threshold / ux-psychology):
 * - 400ms 以上の処理に対して必ずフィードバックを提供する
 * - スピナーは処理時間が予測不能な短〜中程度の待ち時間に適用する
 *   （長時間処理にはプログレスバーを使うこと）
 *
 * アクセシビリティ（WCAG AA / front-design）:
 * - blue バリアントのトラック色 border-blue-200 はコントラスト 3:1 以上を確保
 * - gray バリアントは border-slate-300 でトラック色を強化（視認性向上）
 */

type SpinnerSize = "sm" | "md" | "lg" | "xl";
type SpinnerVariant = "blue" | "white" | "gray";

interface SpinnerProps {
  size?: SpinnerSize;
  variant?: SpinnerVariant;
  label?: string;
  className?: string;
}

const sizeClasses: Record<SpinnerSize, string> = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-8 w-8 border-[3px]",
  xl: "h-12 w-12 border-4",
};

// UGCと背景両方でWCAG AA（4.5:1）を確保したカラー設定
// blue: border-t-blue-600（#2563EB）on white → 4.5:1 以上
// gray: border-t-slate-600（#475569）on white → 4.5:1 以上
// white: 暗背景前提のため border-t-white
const variantClasses: Record<SpinnerVariant, string> = {
  blue: "border-blue-200 border-t-blue-600",
  white: "border-white/30 border-t-white",
  gray: "border-slate-300 border-t-slate-600",
};

export function Spinner({
  size = "md",
  variant = "blue",
  label = "読み込み中",
  className = "",
}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={[
        // motion-safe: で reduced-motion 設定時は静止（より明示的なパターン）
        "inline-block rounded-full motion-safe:animate-spin",
        sizeClasses[size],
        variantClasses[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* スクリーンリーダー向けテキスト（aria-label と重複するが、一部 SR は span を好む） */}
      <span className="sr-only">{label}</span>
    </span>
  );
}

// フルページローダー
// Peak-End Rule: ページ全体をブロックする最も重要なローディング体験。
// backdrop-blur-sm でコンテンツが透けて見え、遷移後のギャップを軽減する。
export function PageLoader({ label = "読み込み中..." }: { label?: string }) {
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-white/80 backdrop-blur-sm z-50"
      role="status"
      aria-label={label}
      aria-live="polite"
    >
      <Spinner size="xl" />
      <p className="text-sm font-medium text-slate-600" aria-hidden="true">
        {label}
      </p>
    </div>
  );
}

// 使用例:
// <Spinner />
// <Spinner size="lg" variant="white" />
// <Spinner size="sm" label="データを取得中" />
// <PageLoader label="データを読み込んでいます..." />
//
// // Doherty Threshold: 400ms 以上かかる処理にのみ使用する
// // 短時間処理（< 400ms）ではチラつきを防ぐため useDelayedLoading フックを使うこと
// const showSpinner = useDelayedLoading(isLoading, 200, 500);
// {showSpinner && <Spinner />}
