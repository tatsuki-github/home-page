/**
 * Heading — 各見出しレベル（h1〜h6）のUI
 *
 * 設計原則:
 * - front-design: タイポグラフィスケール（12–72px）に準拠、過度な装飾を避ける
 * - ui-design (Refactoring UI §視覚的階層 / §タイポグラフィ):
 *   Primary（見出し）+ Secondary（subtitle）+ Tertiary（meta）の 3 段階
 *   サイズ・色・ウェイトの 3 レバーで階層を表現
 *   セマンティクス（level）と視覚的スタイル（size）の分離をサポート
 * - ux-psychology: 見出しによるチャンキング（Miller's Law）、アクセントは控えめに（Von Restorff）
 *
 * デザイントークン:
 * - Primary: text-slate-900, font-bold / font-semibold
 * - Secondary: text-slate-500, text-sm / text-base
 * - Tertiary: text-slate-400, text-xs
 * - スペーシング（ui-design spacing-and-layout）: スケール 4–8–12–16–24–32 に準拠。
 *   見出し・subtitle・meta は密接に関連 → 8px（gap-2）で統一。accent 時は pb-2 / pl-3（8px / 12px）。
 */

import { ReactNode } from "react";

// ================================================================
// 型定義
// ================================================================

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** 視覚的サイズ（level と独立させ、サイドバーの h2 を小さくする等に使用） */
export type HeadingSize = "xs" | "sm" | "md" | "lg" | "xl";

export type HeadingAccent = "bottom" | "left" | false;

interface HeadingProps {
  /** セマンティックな見出しレベル（h1〜h6） */
  level: HeadingLevel;
  /** 視覚的サイズのオーバーライド（未指定時は level から導出） */
  size?: HeadingSize;
  /** サブタイトル・説明文（Secondary テキスト） */
  subtitle?: ReactNode;
  /** description のエイリアス（subtitle と同一） */
  description?: ReactNode;
  /** メタ情報（Tertiary テキスト） */
  meta?: ReactNode;
  /** アクセントボーダー（下線 or 左ボーダー）。使用は 1–2 箇所に限定推奨 */
  accent?: HeadingAccent;
  className?: string;
  children: ReactNode;
}

// ================================================================
// スタイルマップ（level デフォルト）
// typography-guide: 48–72(h1), 30–36(h2), 20–24(h3), 18(h4), 16(h5), 14(h6)
// ================================================================

const levelToDefaultClasses: Record<HeadingLevel, string> = {
  1: "text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-tight",
  2: "text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight",
  3: "text-2xl font-semibold text-slate-900 leading-snug",
  4: "text-xl font-semibold text-slate-900 leading-snug",
  5: "text-base font-semibold text-slate-900 leading-normal",
  6: "text-sm font-semibold text-slate-900 leading-normal",
};

/** size オーバーライド時（視覚的階層の分離） */
const sizeToClasses: Record<HeadingSize, string> = {
  xs: "text-xs font-semibold text-slate-900 leading-normal",
  sm: "text-sm font-semibold text-slate-900 leading-normal",
  md: "text-base font-semibold text-slate-900 leading-normal",
  lg: "text-lg font-semibold text-slate-900 leading-snug",
  xl: "text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug",
};

const subtitleClasses = "text-sm text-slate-500";
const metaClasses = "text-xs text-slate-400";

const accentClasses: Record<Exclude<HeadingAccent, false>, string> = {
  bottom: "border-b-2 border-slate-200 pb-2",
  left: "border-l-4 border-slate-300 pl-3",
};

// ================================================================
// メインコンポーネント
// ================================================================

const TagByLevel = { 1: "h1", 2: "h2", 3: "h3", 4: "h4", 5: "h5", 6: "h6" } as const;

export function Heading({
  level,
  size,
  subtitle,
  description,
  meta,
  accent = false,
  className = "",
  children,
}: HeadingProps) {
  if (children == null || children === "") {
    return null;
  }

  const Tag = TagByLevel[level];
  const resolvedSubtitle = subtitle ?? description;
  const headingClasses = size != null ? sizeToClasses[size] : levelToDefaultClasses[level];
  const wrapperClasses = [
    "flex flex-col gap-2",
    accent ? accentClasses[accent] : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClasses}>
      <Tag className={headingClasses}>{children}</Tag>
      {resolvedSubtitle != null && resolvedSubtitle !== "" && (
        <p className={subtitleClasses}>{resolvedSubtitle}</p>
      )}
      {meta != null && meta !== "" && (
        <div className={metaClasses} aria-label="メタ情報">
          {meta}
        </div>
      )}
    </div>
  );
}

// ================================================================
// 使用例
// ================================================================
//
// <Heading level={1}>ページタイトル</Heading>
//
// <Heading level={2} subtitle="セクションの説明文">
//   セクション見出し
// </Heading>
//
// <Heading level={3} meta="2024年1月15日">
//   サブセクション
// </Heading>
//
// // サイドバーで h2 を小さく表示（セマンティクスと視覚の分離）
// <Heading level={2} size="sm">ナビゲーション</Heading>
//
// <Heading level={2} accent="bottom">強調セクション</Heading>
