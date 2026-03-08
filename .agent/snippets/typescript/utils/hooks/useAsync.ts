/**
 * useAsync — 非同期処理を AsyncState で管理する Hook
 *
 * 設計原則（Effective TypeScript 項目29 + React ベストプラクティス）:
 * - AsyncState のタグ付きユニオンで不正状態を型レベルで排除
 * - アンマウント後の setState を防止
 * - AbortController でキャンセル対応
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { AsyncState } from "../async-state";
import { toErrorMessage } from "../type-guards";

interface UseAsyncOptions<T> {
  /** マウント時に即実行するか */
  immediate?: boolean;
  /** 初期データ（success 状態として開始） */
  initialData?: T;
}

interface UseAsyncReturn<T> {
  state: AsyncState<T>;
  execute: (signal?: AbortSignal) => Promise<void>;
  reset: () => void;
}

/**
 * 非同期関数を実行し、状態を AsyncState で管理する
 *
 * @important `asyncFn` は毎レンダーで同じ参照を渡すこと。
 * レンダーごとに新しい関数を渡すと `immediate: true` 時に無限ループになる。
 * → `useCallback` でメモ化するか、コンポーネント外で定義すること。
 *
 * @example
 * const fetchUsers = useCallback((signal: AbortSignal) => api.fetchUsers(signal), []);
 * const { state, execute } = useAsync(fetchUsers, { immediate: true });
 */
export function useAsync<T>(
  asyncFn: (signal: AbortSignal) => Promise<T>,
  options: UseAsyncOptions<T> = {}
): UseAsyncReturn<T> {
  const { immediate = false, initialData } = options;

  const [state, setState] = useState<AsyncState<T>>(
    initialData !== undefined
      ? AsyncState.success(initialData)
      : AsyncState.idle<T>()
  );

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const execute = useCallback(
    async (signal?: AbortSignal) => {
      if (mountedRef.current) {
        setState(AsyncState.loading());
      }
      try {
        const abortController = signal ? null : new AbortController();
        const effectiveSignal = signal ?? abortController!.signal;
        const data = await asyncFn(effectiveSignal);
        if (mountedRef.current && !effectiveSignal.aborted) {
          setState(AsyncState.success(data));
        }
      } catch (e) {
        if (mountedRef.current) {
          const errorMessage = toErrorMessage(e);
          setState(AsyncState.error(errorMessage));
        }
      }
    },
    [asyncFn]
  );

  const reset = useCallback(() => {
    if (mountedRef.current) {
      setState(AsyncState.idle());
    }
  }, []);

  useEffect(() => {
    if (!immediate) return;
    const controller = new AbortController();
    void execute(controller.signal);
    return () => controller.abort();
  }, [execute, immediate]);

  return { state, execute, reset };
}

// ================================================================
// 使用例
// ================================================================

/*
function UserProfile({ userId }: { userId: string }) {
  const { state, execute } = useAsync(
    (signal) => fetch(`/api/users/${userId}`, { signal }).then(r => r.json()),
    { immediate: true }
  );

  return matchAsyncState(state, {
    idle:    () => <button onClick={() => execute()}>読み込む</button>,
    loading: () => <Spinner />,
    error:   (e) => <Alert variant="error">{e}</Alert>,
    success: (user) => <div>{user.name}</div>,
  });
}
*/
