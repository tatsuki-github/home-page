/**
 * Skeleton — スケルトンローディング（コンテンツ形状を模したプレースホルダー）
 *
 * 設計原則（Refactoring UI §仕上げ / ui-design）:
 * - ローディング中もレイアウトを維持し、がたつきをなくす
 * - コンテンツの実際の形状に合わせたプレースホルダーを使う
 *   （テキスト行 / カード / テーブル / アバター等のプリセットを用意）
 *
 * UX（Doherty Threshold / Peak-End / ux-psychology）:
 * - スケルトンスクリーンはスピナーより読み込みを「速く感じさせる」
 *   → コンテンツ構造が見えることで認知的な期待感（anticipation）が生まれる
 * - prefers-reduced-motion: animate-pulse を motion-safe: で囲み、
 *   モーション感度の高いユーザー（前庭障害等）に配慮する
 *
 * スケルトン vs スピナーの選択基準（Miller's Law / Doherty Threshold）:
 * - スケルトン: コンテンツ構造が予測できる場合（カード、リスト、テーブル）
 * - スピナー:   コンテンツ構造が不定な場合、または初回以外のトリガー操作後
 */

import { HTMLAttributes } from "react";

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** 角丸 */
  rounded?: boolean | "full";
  width?: string;
  height?: string;
}

export function Skeleton({
  rounded = true,
  width,
  height,
  className = "",
  style,
  ...props
}: SkeletonProps) {
  const roundedClass =
    rounded === "full" ? "rounded-full" : rounded ? "rounded-md" : "rounded-none";

  return (
    <div
      aria-hidden="true"
      className={[
        // motion-safe: で prefers-reduced-motion を尊重
        // reduced-motion 設定時はパルスなしのフラット表示（視覚的なノイズを排除）
        "motion-safe:animate-pulse bg-slate-200",
        roundedClass,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ width, height, ...style }}
      {...props}
    />
  );
}

// ================================================================
// プリセット: コンテンツ形状に合わせたスケルトンパターン
// ================================================================

/** テキスト行のスケルトン（複数行対応）
 *
 * 最終行を短くすることで自然な段落末尾を模倣する（Refactoring UI §テキスト）。
 */
export function SkeletonText({
  lines = 3,
  className = "",
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={["space-y-2", className].filter(Boolean).join(" ")} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton
          key={i}
          height="1rem"
          // 最終行は短くして段落末尾の自然な形状を模倣
          width={i === lines - 1 ? "65%" : "100%"}
        />
      ))}
    </div>
  );
}

/** カードのスケルトン
 *
 * 画像エリア → タイトル → テキスト → フッターの順で
 * 実際のカードレイアウトと1:1で対応させる。
 */
export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={[
        "rounded-xl border border-slate-200 bg-white p-5 space-y-4",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* 画像エリア（16:9 相当） */}
      <Skeleton height="10rem" width="100%" />
      {/* タイトル行（70% 幅で本物のタイトルの字数感を模倣） */}
      <Skeleton height="1.25rem" width="70%" />
      {/* 本文テキスト */}
      <SkeletonText lines={2} />
      {/* フッター: アバター + 日付 */}
      <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
        <Skeleton rounded="full" height="2rem" width="2rem" />
        <Skeleton height="0.875rem" width="6rem" />
      </div>
    </div>
  );
}

/** テーブル行のスケルトン
 *
 * ヘッダーとデータ行を別スタイルで表示し、
 * 実際のテーブル構造を忠実に模倣する。
 */
export function SkeletonTable({
  rows = 5,
  columns = 4,
  className = "",
}: {
  rows?: number;
  columns?: number;
  className?: string;
}) {
  return (
    <div
      className={[
        "rounded-lg border border-slate-200 overflow-hidden",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* ヘッダー行（少し小さめの高さで列見出しを模倣） */}
      <div className="bg-slate-50 px-4 py-3 flex gap-4">
        {Array.from({ length: columns }, (_, i) => (
          <Skeleton key={i} height="0.75rem" width={`${100 / columns}%`} />
        ))}
      </div>
      {/* データ行 */}
      {Array.from({ length: rows }, (_, r) => (
        <div
          key={r}
          className="border-t border-slate-100 px-4 py-3 flex gap-4 items-center"
        >
          {Array.from({ length: columns }, (_, c) => (
            <Skeleton
              key={c}
              height="0.875rem"
              // 最終列（例：アクション列）は幅を短くして実際の構造を反映
              width={c === columns - 1 ? "10%" : `${90 / (columns - 1)}%`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/** プロフィールブロックのスケルトン
 *
 * アバター円 + 名前 + サブテキストの組み合わせ。
 * Avatar コンポーネントと同じサイズ感を維持する。
 */
export function SkeletonProfile({ className = "" }: { className?: string }) {
  return (
    <div
      className={["flex items-center gap-3", className].filter(Boolean).join(" ")}
      aria-hidden="true"
    >
      {/* アバター円（Avatar md サイズ = 2.5rem と対応） */}
      <Skeleton rounded="full" height="2.5rem" width="2.5rem" className="flex-shrink-0" />
      <div className="space-y-1.5 flex-1">
        {/* 名前（60%幅） */}
        <Skeleton height="0.875rem" width="60%" />
        {/* サブテキスト（40%幅） */}
        <Skeleton height="0.75rem" width="40%" />
      </div>
    </div>
  );
}

/** 統計カードのスケルトン
 *
 * 数値ダッシュボードのウィジェット形状を模倣。
 * 大きな数値 + ラベル + トレンド指標の3要素。
 */
export function SkeletonStat({ className = "" }: { className?: string }) {
  return (
    <div
      className={[
        "rounded-xl border border-slate-200 bg-white p-5 space-y-3",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* ラベル */}
      <Skeleton height="0.75rem" width="50%" />
      {/* 大きな数値 */}
      <Skeleton height="2rem" width="70%" />
      {/* トレンド指標 */}
      <Skeleton height="0.75rem" width="40%" />
    </div>
  );
}

// 使用例:
// // 個別
// <Skeleton height="2rem" width="12rem" />
// <Skeleton rounded="full" height="3rem" width="3rem" />
//
// // プリセット
// <SkeletonCard />
// <SkeletonText lines={4} />
// <SkeletonTable rows={5} columns={4} />
// <SkeletonProfile />
// <SkeletonStat />
//
// // isLoading での切り替え
// {isLoading ? <SkeletonCard /> : <Card>...</Card>}
//
// // スケルトン vs スピナーの選択
// // 構造が予測できる → スケルトン
// {isLoading ? <SkeletonTable rows={10} /> : <DataTable data={rows} />}
// // 構造不定 / 短時間操作後 → スピナー
// {isSubmitting && <Spinner size="sm" />}
