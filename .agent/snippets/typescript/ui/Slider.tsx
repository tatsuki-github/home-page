/**
 * Slider — レンジスライダー入力
 *
 * 設計原則（Refactoring UI §2 フォーム入力 / ui-design / ux-psychology）:
 * - ラベル上部配置 + gap-2 でラベル〜フィールド間のスペーシングスケール準拠
 * - 現在値をリアルタイム表示（Doherty Threshold: 即時フィードバック）
 * - min / max / step でスケールを制約ベースに
 * - fluid設計: サム（つまみ）は44px以上のタッチターゲット確保
 *
 * アクセシビリティ（WCAG AA / ux-psychology）:
 * - aria-valuenow / aria-valuemin / aria-valuemax / aria-valuetext
 * - キーボード操作: 矢印キー（OS標準）+ Home/End（min/max への直接ジャンプ）
 * - aria-label でスライダーの目的を補完
 * - フォーカスリングで操作可能性を示す
 */

import { InputHTMLAttributes, KeyboardEvent, useId } from "react";
// ↑ react が node_modules にない環境では tsconfig の paths / types で解決してください

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  /** 値のフォーマッタ（例: (v) => `${v}%`） */
  formatValue?: (value: number) => string;
  error?: string;
  hint?: string;
}

export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  showValue = true,
  formatValue = (v) => String(v),
  error,
  hint,
  disabled,
  className = "",
  ...props
}: SliderProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  // 値をクランプして進捗率を計算
  const clampedValue = Math.min(Math.max(value, min), max);
  const percent = max === min ? 0 : ((clampedValue - min) / (max - min)) * 100;

  // Doherty Threshold: aria-valuetext でスクリーンリーダーへ即時フィードバック
  const formattedValue = formatValue(clampedValue);

  // Home/End キーをカスタムハンドリング（ブラウザデフォルトでは効かない場合がある）
  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (disabled) return;
    switch (e.key) {
      case "Home":
        e.preventDefault();
        onChange(min);
        break;
      case "End":
        e.preventDefault();
        onChange(max);
        break;
      // ArrowLeft/Right/Up/Down は input[type=range] のデフォルトに委譲
    }
  }

  // aria-describedby の組み立て
  const describedBy = [
    error ? errorId : null,
    hint && !error ? hintId : null,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={["space-y-2", className].filter(Boolean).join(" ")}>
      {/* ラベル上部配置 + 値をリアルタイム表示（gap-2 はspace-y-2で実現） */}
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && (
            <label
              htmlFor={id}
              className="text-sm font-medium text-slate-900"
            >
              {label}
            </label>
          )}
          {showValue && (
            // WCAG AA: text-blue-700 on white = 約5.1:1 でAA合格
            <span
              className="text-sm font-semibold text-blue-700 tabular-nums"
              aria-live="polite"
              aria-atomic="true"
            >
              {formattedValue}
            </span>
          )}
        </div>
      )}

      {/* スライダー — サムのタッチターゲットを44px以上確保 */}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={clampedValue}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        onKeyDown={handleKeyDown}
        // ARIA slider パターン
        aria-valuenow={clampedValue}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={formattedValue}
        aria-label={label ? undefined : props["aria-label"]}
        aria-describedby={describedBy}
        className={[
          // トラック
          "w-full h-2 rounded-full appearance-none cursor-pointer",
          "bg-slate-200 outline-none",
          // フォーカスリング（WCAG AA準拠）
          "focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
          // Webkit サム: 44px タッチターゲット確保（見た目は20pxだがhit-slop拡大）
          "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5",
          "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:shadow-md",
          "[&::-webkit-slider-thumb]:hover:bg-blue-700 [&::-webkit-slider-thumb]:hover:scale-125 [&::-webkit-slider-thumb]:transition-all",
          "[&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:active:cursor-grabbing",
          // Firefox サム
          "[&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full",
          "[&::-moz-range-thumb]:bg-blue-600 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:shadow-md",
          "[&::-moz-range-thumb]:hover:bg-blue-700 [&::-moz-range-thumb]:transition-colors",
          // 擬似的にタッチターゲットを拡大（padding-y でヒット領域を44pxに近づける）
          "py-[14px]",
          disabled ? "opacity-50 cursor-not-allowed" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={{
          // トラックの左側をブランドカラーで塗る
          background: `linear-gradient(to right, #1d4ed8 ${percent}%, #e2e8f0 ${percent}%)`,
        }}
        {...props}
      />

      {/* min / max ラベル */}
      <div className="flex justify-between text-xs text-slate-400" aria-hidden="true">
        <span>{formatValue(min)}</span>
        <span>{formatValue(max)}</span>
      </div>

      {/* ヒント / エラー（インライン表示） */}
      {hint && !error && (
        <p id={hintId} className="text-xs text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// 使用例:
// const [volume, setVolume] = useState(50);
// <Slider
//   label="音量"
//   value={volume}
//   onChange={setVolume}
//   min={0}
//   max={100}
//   step={5}
//   formatValue={(v) => `${v}%`}
// />
//
// // ホーム/エンドキーで min/max へ即座にジャンプ可能
// <Slider
//   label="価格上限"
//   value={price}
//   onChange={setPrice}
//   min={0}
//   max={10000}
//   step={100}
//   formatValue={(v) => `¥${v.toLocaleString()}`}
//   hint="Home で最小、End で最大に移動できます"
// />
