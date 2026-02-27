import { SearchFormSkeleton, PostGridSkeleton } from '@/components/ui/Skeleton';

export default function SearchLoading() {
  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-between flex-col md:flex-row pt-8 md:pt-12" id="search">
      <main className="w-full md:w-auto">
        <SearchFormSkeleton />
        <PostGridSkeleton count={6} />
      </main>
    </div>
  );
}
