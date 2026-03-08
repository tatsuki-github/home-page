/**
 * useDebounce — デバウンス Hook（検索入力など）
 *
 * ジェネリックで任意の型に対応（Effective TypeScript 項目50）
 */

import { useEffect, useState } from "react";

/**
 * 値の変化を指定ミリ秒遅延させる
 * @param value - デバウンス対象の値
 * @param delay - 遅延ミリ秒（デフォルト: 300ms）
 * @returns デバウンスされた値
 *
 * @example
 * const [query, setQuery] = useState("");
 * const debouncedQuery = useDebounce(query, 500);
 * useEffect(() => { search(debouncedQuery); }, [debouncedQuery]);
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

/**
 * 関数をデバウンスする（イベントハンドラ向け）
 * @example
 * const debouncedSave = useDebouncedCallback(save, 500);
 */
export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay = 300
): (...args: Args) => void {
  const [timer, setTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [timer]);

  return (...args: Args) => {
    if (timer) clearTimeout(timer);
    setTimer(setTimeout(() => callback(...args), delay));
  };
}

// 使用例:
// const debouncedQuery = useDebounce(searchInput, 400);
// const debouncedSave = useDebouncedCallback(handleSave, 600);
