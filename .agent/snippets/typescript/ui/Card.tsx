/**
 * Card — シャドウ / ボーダー / 背景色 の3スタイルバリエーション
 *
 * 設計原則（Refactoring UI）:
 * - カテゴリ（Tertiary）→ タイトル（Primary）→ 説明（Secondary）の視覚的階層
 * - 画像付き: object-fit: cover で UGC 対応
 * - シャドウはエレベーションシステムに沿う（sm/md/lg）
 * - hover: shadow-md → shadow-lg のエレベーション変化 + translateY でインタラクションを明示
 *
 * ui-design（Refactoring UI §深度・影）:
 * - shadow バリアント: hover で -translate-y-0.5 + shadow-lg を組み合わせ（エレベーション感）
 * - border バリアント: 静的なコンテンツ表示（hover エレベーション不要）
 * - accentBorder: カード上端にアクセントカラーを引き、Von Restorff Effect で注目を誘導
 *
 * front-design:
 * - WCAG AA コントラスト: text-slate-900 / text-slate-500 on bg-white は AA 準拠
 *
 * デザイントークン:
 * - Neutrals: slate-50/100/200/400/500/600/900（背景・ボーダー・テキスト）
 * - 影: shadow-md / shadow-lg（エレベーション）
 */

import { HTMLAttributes, PropsWithChildren, ReactNode } from "react";

type CardVariant = "shadow" | "border" | "filled";

// React 18 では HTMLAttributes から children が削除されたため PropsWithChildren で明示する
interface CardProps extends PropsWithChildren<HTMLAttributes<HTMLDivElement>> {
  variant?: CardVariant;
  hover?: boolean;
  /** カード上端のアクセントボーダー（Von Restorff Effect）。Tailwind の border-color クラスを渡す */
  accentBorder?: string;
}

interface CardImageProps {
  src: string;
  alt: string;
  aspectRatio?: "video" | "square" | "wide";
}

interface CardHeaderProps {
  category?: string;
  title: string;
  subtitle?: string;
}

interface CardBodyProps {
  children: ReactNode;
}

interface CardFooterProps {
  children: ReactNode;
  align?: "start" | "end" | "between";
}

const variantClasses: Record<CardVariant, string> = {
  shadow:
    "bg-white shadow-md",
  border:
    "bg-white border border-slate-200",
  filled:
    "bg-slate-50 border border-slate-100",
};

const aspectClasses = {
  video: "aspect-video",
  square: "aspect-square",
  wide: "aspect-[21/9]",
};

export function Card({
  variant = "shadow",
  hover = false,
  accentBorder,
  children,
  className = "",
  ...props
}: CardProps) {
  return (
    <div
      className={[
        "rounded-xl overflow-hidden",
        variantClasses[variant],
        // アクセントボーダー: border-top を 4px で引く（Von Restorff Effect）
        accentBorder ? `border-t-4 ${accentBorder}` : "",
        // hover: translate + shadow-lg でエレベーション変化を組み合わせる（Refactoring UI §Creating Depth）
        hover
          ? "cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
          : variant === "shadow"
          ? "transition-shadow duration-200"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}

Card.Image = function CardImage({
  src,
  alt,
  aspectRatio = "video",
}: CardImageProps) {
  return (
    <div className={`${aspectClasses[aspectRatio]} overflow-hidden`}>
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover ring-1 ring-slate-200/80"
      />
    </div>
  );
};

Card.Header = function CardHeader({
  category,
  title,
  subtitle,
}: CardHeaderProps) {
  return (
    <div className="px-6 pt-5 pb-2">
      {category && (
        // Tertiary: 小・薄・大文字 → カテゴリは添える情報
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
          {category}
        </p>
      )}
      {/* Primary: タイトルを最も目立たせる */}
      <h3 className="text-lg font-semibold text-slate-900 leading-snug">
        {title}
      </h3>
      {subtitle && (
        // Secondary: 補足情報はやや薄く
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      )}
    </div>
  );
};

Card.Body = function CardBody({ children }: CardBodyProps) {
  return (
    <div className="px-6 py-3 text-sm text-slate-600 leading-relaxed">
      {children}
    </div>
  );
};

Card.Footer = function CardFooter({
  children,
  align = "end",
}: CardFooterProps) {
  const alignClasses = {
    start: "justify-start",
    end: "justify-end",
    between: "justify-between",
  };

  return (
    <div
      className={`px-6 py-4 border-t border-slate-100 flex items-center gap-3 ${alignClasses[align]}`}
    >
      {children}
    </div>
  );
};

// 使用例:
// <Card variant="shadow" hover>
//   <Card.Image src="/photo.jpg" alt="記事画像" />
//   <Card.Header category="技術" title="TypeScriptの型設計" subtitle="2026-03-01" />
//   <Card.Body>タグ付きユニオンを使って...</Card.Body>
//   <Card.Footer>
//     <Button variant="tertiary" size="sm">詳細</Button>
//     <Button variant="primary" size="sm">読む</Button>
//   </Card.Footer>
// </Card>
//
// // アクセントボーダー付き（Von Restorff Effect: 注目カードを差別化）
// <Card variant="border" accentBorder="border-blue-500">
//   <Card.Header title="おすすめプラン" />
// </Card>
