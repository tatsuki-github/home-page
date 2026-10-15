/**
 * クラス名を結合するユーティリティ関数
 * 条件付きクラス名を簡単に扱えるようにする
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

