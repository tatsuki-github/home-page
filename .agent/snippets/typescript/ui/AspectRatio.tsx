/**
 * AspectRatio — アスペクト比コンテナ
 *
 * 設計原則（Refactoring UI §2 画像 / §3 スペーシング）:
 * - UGC 画像やメディアを一貫したアスペクト比で表示
 * - object-fit: cover でコンテナにフィット
 * - 一般的なアスペクト比のプリセット + カスタム比率対応
 */

import { HTMLAttributes, ReactNode } from "react";

interface AspectRatioProps extends HTMLAttributes<HTMLDivElement> {
  /** "video" = 16:9 / "square" = 1:1 / "portrait" = 3:4 / "wide" = 21:9 / カスタム数値 */
  ratio?: "video" | "square" | "portrait" | "wide" | number;
  children: ReactNode;
}

const ratioValues: Record<string, number> = {
  video: 16 / 9,
  square: 1,
  portrait: 3 / 4,
  wide: 21 / 9,
};

export function AspectRatio({
  ratio = "video",
  children,
  className = "",
  style,
  ...props
}: AspectRatioProps) {
  const numericRatio = typeof ratio === "number" ? ratio : ratioValues[ratio];
  const safeRatio = numericRatio > 0 ? numericRatio : 1;
  const paddingBottom = `${(1 / safeRatio) * 100}%`;

  return (
    <div
      className={["relative w-full overflow-hidden", className]
        .filter(Boolean)
        .join(" ")}
      style={{ ...style, paddingBottom }}
      {...props}
    >
      <div className="absolute inset-0">
        {children}
      </div>
    </div>
  );
}

// 使用例:
// <AspectRatio ratio="video">
//   <img src="/hero.jpg" alt="ヒーロー画像" className="h-full w-full object-cover" />
// </AspectRatio>
//
// <AspectRatio ratio="square" className="rounded-xl">
//   <img src="/avatar.jpg" alt="プロフィール" className="h-full w-full object-cover" />
// </AspectRatio>
//
// <AspectRatio ratio={4 / 3}>
//   <iframe src="https://example.com" className="h-full w-full" />
// </AspectRatio>
