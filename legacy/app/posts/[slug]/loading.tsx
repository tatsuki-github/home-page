import { PostDetailSkeleton } from '@/components/ui/Skeleton';

export default function PostLoading() {
  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 pt-8 md:pt-12 mb-0">
      <main className="w-full">
        <PostDetailSkeleton />
      </main>
    </div>
  );
}
