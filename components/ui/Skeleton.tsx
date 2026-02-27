/**
 * スケルトンローディングコンポーネント群
 * — Doherty Threshold: 400ms 以内の知覚応答を演出
 */

/* ─── ベース Skeleton バー ─── */
export function Skeleton({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[var(--neutral-200)] ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

/* ─── PostCard スケルトン (32% 幅カード) ─── */
export function PostCardSkeleton() {
  return (
    <div
      className="w-full md:w-[32%] bg-[var(--neutral-50)] overflow-hidden rounded-lg border-t-4 border-[var(--neutral-200)]"
      style={{ boxShadow: 'var(--shadow-md)' }}
    >
      <Skeleton className="w-full" />
      <div style={{ aspectRatio: '1200/630' }}>
        <Skeleton className="w-full h-full rounded-none" />
      </div>
      <div className="p-5 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}

/* ─── カードグリッド スケルトン ─── */
export function PostGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="w-full flex flex-wrap gap-4 md:gap-6" role="status" aria-label="読み込み中">
      {Array.from({ length: count }).map((_, i) => (
        <PostCardSkeleton key={i} />
      ))}
      <span className="sr-only">読み込み中…</span>
    </div>
  );
}

/* ─── 記事詳細 スケルトン ─── */
export function PostDetailSkeleton() {
  return (
    <div role="status" aria-label="読み込み中">
      <div
        className="bg-[var(--neutral-50)] mt-5 rounded-lg overflow-hidden"
        style={{ boxShadow: 'var(--shadow-md)' }}
      >
        <div className="p-4 md:p-6 lg:p-8 space-y-3">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-8 w-3/4" />
        </div>
        <div className="px-4 md:px-6 lg:px-8">
          <Skeleton className="w-full" style={{ aspectRatio: '1200/630' }} />
        </div>
        <div className="p-4 md:p-6 lg:p-8 space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
      <span className="sr-only">読み込み中…</span>
    </div>
  );
}

/* ─── 検索フォーム スケルトン ─── */
export function SearchFormSkeleton() {
  return (
    <div className="mb-6 space-y-4" aria-hidden="true">
      <Skeleton className="h-11 w-full" />
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-16" />
        ))}
      </div>
    </div>
  );
}

/* ─── article セクション スケルトン ─── */
export function ArticleSectionSkeleton() {
  return (
    <div className="w-full flex flex-wrap justify-center mb-12 md:mb-20 gap-0">
      <div
        className="w-full md:w-1/2 h-auto p-4 md:p-6 bg-[var(--neutral-50)] rounded-l-lg"
        style={{ boxShadow: 'var(--shadow-md)' }}
      >
        <Skeleton className="w-full rounded-lg" style={{ aspectRatio: '4/3' }} />
      </div>
      <div
        className="w-full md:w-1/2 h-auto p-4 md:p-6 bg-[var(--neutral-50)] rounded-r-lg space-y-4"
        style={{ boxShadow: 'var(--shadow-md)' }}
      >
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 py-3">
            <Skeleton className="w-[30%] h-20 shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-5 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
