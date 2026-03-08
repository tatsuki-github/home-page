/**
 * InfiniteScroll — 無限スクロールコンテナ
 *
 * 設計原則（Refactoring UI）:
 * - ローディングインジケーターは Skeleton で次のコンテンツを予告（Spinner より自然）
 * - エンド状態は「すべて表示しました」と明示（ユーザーを迷わせない）
 * - エラー状態はリトライボタン付きで復旧を促す
 * - Intersection Observer で scroll イベントを使わずパフォーマンス優良
 */

import { ReactNode, useEffect, useRef, useState, useCallback } from "react";

interface InfiniteScrollProps {
  children: ReactNode;
  onLoadMore: () => Promise<void>;
  hasMore: boolean;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  loader?: ReactNode;
  endMessage?: ReactNode;
  threshold?: number; // 0-1: 何割見えたらトリガーするか
  className?: string;
}

export function InfiniteScroll({
  children,
  onLoadMore,
  hasMore,
  loading = false,
  error = null,
  onRetry,
  loader,
  endMessage,
  threshold = 0.1,
  className = "",
}: InfiniteScrollProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const load = useCallback(async () => {
    if (isLoading || loading || !hasMore) return;
    setIsLoading(true);
    try {
      await onLoadMore();
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, loading, hasMore, onLoadMore]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          load();
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [load, threshold]);

  const showLoading = isLoading || loading;

  return (
    <div className={className}>
      {children}

      {/* センチネル要素（観測対象） */}
      <div ref={sentinelRef} aria-hidden="true" className="h-1" />

      {/* ローディング */}
      {showLoading && !error && (
        <div role="status" aria-label="読み込み中">
          {loader ?? <DefaultLoader />}
        </div>
      )}

      {/* エラー */}
      {error && (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 py-8 text-center"
        >
          <svg className="h-8 w-8 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4m0 4h.01" strokeLinecap="round" />
          </svg>
          <p className="text-sm text-slate-600">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              再試行
            </button>
          )}
        </div>
      )}

      {/* 終端メッセージ */}
      {!hasMore && !showLoading && !error && (
        <div className="py-6 text-center">
          {endMessage ?? (
            <p className="text-sm text-slate-400">すべて表示しました</p>
          )}
        </div>
      )}
    </div>
  );
}

function DefaultLoader() {
  return (
    <div className="space-y-3 px-1 py-4" aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-start gap-3 animate-pulse">
          <div className="h-10 w-10 flex-shrink-0 rounded-full bg-slate-200" />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-3 w-3/4 rounded bg-slate-200" />
            <div className="h-3 w-1/2 rounded bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── useInfiniteScroll フック ─────────────────────────────────────

interface UseInfiniteScrollOptions<T> {
  fetcher: (page: number) => Promise<{ items: T[]; hasMore: boolean }>;
  initialPage?: number;
}

export function useInfiniteScroll<T>({
  fetcher,
  initialPage = 1,
}: UseInfiniteScrollOptions<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // useCallback で参照を安定化（useEffect の依存配列に含める場合に必須）
  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    setError(null);
    try {
      const { items: newItems, hasMore: more } = await fetcher(page);
      setItems((prev) => [...prev, ...newItems]);
      setHasMore(more);
      setPage((p) => p + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "読み込みに失敗しました");
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, fetcher, page]);

  const retry = useCallback(() => {
    setError(null);
    loadMore();
  }, [loadMore]);

  return { items, hasMore, loading, error, loadMore, retry };
}

// 使用例:
// const { items, hasMore, loading, error, loadMore, retry } = useInfiniteScroll({
//   fetcher: async (page) => {
//     const res = await fetch(`/api/posts?page=${page}&limit=20`);
//     const data = await res.json();
//     return { items: data.posts, hasMore: data.hasMore };
//   },
// });
// // 初回ロード
// useEffect(() => { loadMore(); }, []);
//
// <InfiniteScroll
//   onLoadMore={loadMore}
//   hasMore={hasMore}
//   loading={loading}
//   error={error}
//   onRetry={retry}
// >
//   {items.map((post) => <PostCard key={post.id} post={post} />)}
// </InfiniteScroll>
