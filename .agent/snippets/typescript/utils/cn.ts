/**
 * cn — Tailwind CSS クラス結合ユーティリティ
 *
 * clsx の軽量代替実装。
 * 条件付きクラス、配列、オブジェクト形式をすべてサポート。
 * tailwind-merge が使える場合は clsx + twMerge の組み合わせを推奨。
 */

type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | { [key: string]: boolean | null | undefined };

/**
 * クラス名を結合する（falsy な値は除外）
 * @example
 * cn("btn", isActive && "btn-active", { "btn-sm": size === "sm" })
 * // → "btn btn-active btn-sm"
 */
export function cn(...args: ClassValue[]): string {
  return args
    .flatMap(resolveClassValue)
    .filter(Boolean)
    .join(" ");
}

function resolveClassValue(value: ClassValue): string[] {
  if (!value && value !== 0) return [];
  if (typeof value === "string") return [value];
  if (typeof value === "number") return [String(value)];
  if (Array.isArray(value)) return value.flatMap(resolveClassValue);
  if (typeof value === "object") {
    return Object.entries(value)
      .filter(([, active]) => Boolean(active))
      .map(([cls]) => cls);
  }
  return [];
}

// ================================================================
// tailwind-merge との組み合わせ版（推奨）
// ================================================================

// npm install clsx tailwind-merge が使える場合:
//
// import { clsx, type ClassValue } from "clsx";
// import { twMerge } from "tailwind-merge";
//
// export function cn(...inputs: ClassValue[]) {
//   return twMerge(clsx(inputs));
// }

// ================================================================
// 使用例
// ================================================================

/*
// 基本
cn("px-4", "py-2")
// → "px-4 py-2"

// 条件付き（falsy は除外）
cn("btn", isActive && "btn-active", undefined, false, null)
// → "btn btn-active"

// オブジェクト形式
cn("text-sm", { "font-bold": isBold, "text-red-500": hasError })
// → "text-sm font-bold" (isBold=true, hasError=false の場合)

// 配列形式
cn(["px-4", "py-2"], isLarge && ["text-lg", "font-semibold"])
// → "px-4 py-2 text-lg font-semibold"

// コンポーネント内での使用例
function Button({ variant, size, className }: ButtonProps) {
  return (
    <button
      className={cn(
        "rounded font-semibold transition-colors",
        variant === "primary" && "bg-blue-600 text-white hover:bg-blue-700",
        variant === "secondary" && "border border-blue-600 text-blue-600",
        size === "sm" && "px-3 py-1.5 text-sm",
        size === "md" && "px-4 py-2 text-base",
        className
      )}
    />
  );
}
*/
