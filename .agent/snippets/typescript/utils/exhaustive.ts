/**
 * exhaustive — 網羅性チェックユーティリティ
 *
 * 設計原則（Effective TypeScript 項目59）:
 * - switch / if-else の全ケースを型レベルで強制
 * - 新しいバリアントを追加した際に漏れをコンパイルエラーで検出
 */

// ================================================================
// 基本の assertUnreachable
// ================================================================

/**
 * never 型を期待することで、switch 文の網羅性を強制する
 * @example
 * switch (shape.kind) {
 *   case "circle": return area(shape);
 *   case "square": return area(shape);
 *   default: return assertUnreachable(shape); // Shape に新バリアント追加でエラー
 * }
 */
export function assertUnreachable(value: never, message?: string): never {
  throw new Error(
    message ?? `実行されるべきでないコードに到達しました: ${JSON.stringify(value)}`
  );
}

// ================================================================
// match — パターンマッチング
// ================================================================

/**
 * タグ付きユニオン（tag フィールドで識別）に対するパターンマッチ
 * @example
 * const label = matchTag(action, {
 *   increment: (a) => `+${a.amount}`,
 *   decrement: (a) => `-${a.amount}`,
 *   reset:     ()  => "reset",
 * });
 */
export function matchTag<
  T extends Record<string, unknown> & { readonly tag: string },
  R
>(
  value: T,
  handlers: { [K in T["tag"]]: (v: Extract<T, { tag: K }>) => R }
): R {
  const handler = (handlers as Record<string, (v: T) => R>)[value.tag];
  if (!handler) {
    throw new Error(`ハンドラが見つかりません: tag="${value.tag}"`);
  }
  return handler(value);
}

// ================================================================
// 実践的なユーティリティ: Record で全キーの網羅を強制
// ================================================================

/**
 * ユニオン型の全バリアントに対してマッピングを定義することを強制する
 * @example
 * type Color = "red" | "green" | "blue";
 * const labels = exhaustiveRecord<Color, string>({
 *   red:   "赤",
 *   green: "緑",
 *   blue:  "青",
 * });
 * // Color に "yellow" を追加するとコンパイルエラー
 */
export function exhaustiveRecord<K extends string, V>(
  record: Record<K, V>
): Record<K, V> {
  return record;
}

// ================================================================
// 使用例
// ================================================================

/*
// 1. assertUnreachable の使用
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number }
  | { kind: "triangle"; base: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":   return Math.PI * shape.radius ** 2;
    case "square":   return shape.side ** 2;
    case "triangle": return (shape.base * shape.height) / 2;
    default:         return assertUnreachable(shape);
  }
}

// 2. exhaustiveRecord の使用
type Status = "active" | "inactive" | "pending";

const statusLabel = exhaustiveRecord<Status, string>({
  active:   "公開中",
  inactive: "非公開",
  pending:  "審査中",
});

const statusColor = exhaustiveRecord<Status, string>({
  active:   "text-green-600",
  inactive: "text-slate-500",
  pending:  "text-yellow-600",
});
// → Status に新バリアントを追加すると両方でエラー

// 3. matchTag の使用
type Action =
  | { tag: "increment"; amount: number }
  | { tag: "decrement"; amount: number }
  | { tag: "reset" };

function reduce(state: number, action: Action): number {
  return matchTag(action, {
    increment: (a) => state + a.amount,
    decrement: (a) => state - a.amount,
    reset:     ()  => 0,
  });
}
*/
