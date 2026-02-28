import { SearchFormSkeleton, PostGridSkeleton } from '@/components/ui/Skeleton';

export default function RunspotLoading() {
  return (
    <div
      className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-center flex-col md:flex-row"
      style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}
    >
      <main className="w-full" role="status" aria-label="読み込み中">
        <SearchFormSkeleton />
        <PostGridSkeleton count={6} />
        <span className="sr-only">読み込み中…</span>
      </main>
    </div>
  );
}
