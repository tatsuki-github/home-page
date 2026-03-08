/**
 * async-state — 非同期処理のタグ付きユニオン型
 *
 * 設計原則（Effective TypeScript 項目29, 34）:
 * - 不正な状態（isLoading=true かつ error あり）を型レベルで排除
 * - switch 文での網羅性チェックに対応
 * - 有効な状態のみ表現するタグ付きユニオン
 */

// ================================================================
// 型定義
// ================================================================

/** 非同期処理の状態を表すタグ付きユニオン */
export type AsyncState<T, E = string> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; error: E }
  | { status: "success"; data: T };

// ================================================================
// 状態ファクトリ（コンストラクタ関数）
// ================================================================

export const AsyncState = {
  idle: (): AsyncState<never> => ({ status: "idle" }),
  loading: <T, E = string>(): AsyncState<T, E> => ({ status: "loading" }),
  error: <T, E = string>(error: E): AsyncState<T, E> => ({
    status: "error",
    error,
  }),
  success: <T, E = string>(data: T): AsyncState<T, E> => ({
    status: "success",
    data,
  }),
} as const;

// ================================================================
// 型ガード
// ================================================================

export function isIdle<T, E>(
  state: AsyncState<T, E>
): state is Extract<AsyncState<T, E>, { status: "idle" }> {
  return state.status === "idle";
}

export function isLoading<T, E>(
  state: AsyncState<T, E>
): state is Extract<AsyncState<T, E>, { status: "loading" }> {
  return state.status === "loading";
}

export function isError<T, E>(
  state: AsyncState<T, E>
): state is Extract<AsyncState<T, E>, { status: "error" }> {
  return state.status === "error";
}

export function isSuccess<T, E>(
  state: AsyncState<T, E>
): state is Extract<AsyncState<T, E>, { status: "success" }> {
  return state.status === "success";
}

// ================================================================
// マッチング（パターンマッチ風ユーティリティ）
// ================================================================

interface AsyncStateHandlers<T, E, R> {
  idle: () => R;
  loading: () => R;
  error: (error: E) => R;
  success: (data: T) => R;
}

/**
 * AsyncState に対するパターンマッチ
 * @example
 * const view = matchAsyncState(state, {
 *   idle:    () => <EmptyState />,
 *   loading: () => <Spinner />,
 *   error:   (e) => <Alert variant="error">{e}</Alert>,
 *   success: (data) => <UserList users={data} />,
 * });
 */
export function matchAsyncState<T, E, R>(
  state: AsyncState<T, E>,
  handlers: AsyncStateHandlers<T, E, R>
): R {
  switch (state.status) {
    case "idle":
      return handlers.idle();
    case "loading":
      return handlers.loading();
    case "error":
      return handlers.error(state.error);
    case "success":
      return handlers.success(state.data);
    default: {
      // 新しいバリアント追加時にコンパイルエラーで検出
      const _exhaustive: never = state;
      throw new Error(`未定義の状態: ${JSON.stringify(_exhaustive)}`);
    }
  }
}

// ================================================================
// 使用例
// ================================================================

/*
import { useState } from "react";
import { AsyncState, matchAsyncState } from "./async-state";

// React での使用例
function UserProfile({ userId }: { userId: string }) {
  const [state, setState] = useState<AsyncState<User>>(AsyncState.idle());

  async function fetchUser() {
    setState(AsyncState.loading());
    try {
      const user = await api.getUser(userId);
      setState(AsyncState.success(user));
    } catch (e) {
      setState(AsyncState.error(e instanceof Error ? e.message : "Unknown error"));
    }
  }

  return matchAsyncState(state, {
    idle:    () => <button onClick={fetchUser}>読み込む</button>,
    loading: () => <Spinner />,
    error:   (e) => <Alert variant="error">{e}</Alert>,
    success: (user) => <div>{user.name}</div>,
  });
}
*/
