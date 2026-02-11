import { getAllPublishedPosts } from '@/lib/posts/repository';
import { PostCardCategory } from '@/components/ui/PostCardCategory';
import { Pagination } from '@/components/ui/Pagination';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '飛貴倶楽部 | FABPRO',
  description: '飛貴倶楽部の記事一覧',
};

interface AsukiClubPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function AsukiClubPage({ searchParams }: AsukiClubPageProps) {
  const params = await searchParams;
  const currentPage = Number(params.page) || 1;
  const postsPerPage = 9;
  
  const allPosts = await getAllPublishedPosts();
  // articleカテゴリ、asuki_clubタグの記事をフィルタリング
  const filteredPosts = allPosts.filter(
    post => post.category === 'article' && post.tags?.includes('asuki_club')
  );
  
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage
  );
  
  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-between flex-col md:flex-row">
      <main className="main w-full md:w-auto">
        <h2 className="main__title text-xl md:text-2xl lg:text-3xl mb-6">飛貴倶楽部</h2>
        <h2 className="text-xl md:text-2xl lg:text-3xl mb-6">coming soon...</h2>
        {paginatedPosts.length > 0 ? (
          <>
            <section className="main__contents w-full flex flex-wrap gap-4 md:gap-6">
              {paginatedPosts.map((post) => (
                <PostCardCategory key={post.slug} post={post} />
              ))}
            </section>
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                baseUrl="/asuki_club"
              />
            )}
          </>
        ) : (
          <p className="text-center py-10">記事がありません</p>
        )}
      </main>
    </div>
  );
}
