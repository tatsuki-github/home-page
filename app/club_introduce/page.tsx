import { getPostsByCategory } from '@/lib/posts/repository';
import { PostCardArticle } from '@/components/ui/PostCardArticle';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'クラブ紹介 | FABPRO',
  description: 'FABPROクラブ紹介の記事一覧',
};

interface ClubIntroducePageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function ClubIntroducePage({ searchParams }: ClubIntroducePageProps) {
  const params = await searchParams;
  const currentPage = Number(params.page) || 1;
  const postsPerPage = 9;
  
  const allPosts = await getPostsByCategory('article');
  const filteredPosts = allPosts.filter(post => post.tags?.includes('クラブ紹介'));
  
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage
  );
  
  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-between flex-col md:flex-row pt-8 md:pt-12">
      <main className="main w-full md:w-auto">
        <h2 className="main__title text-xl md:text-2xl lg:text-3xl mb-6">クラブ紹介</h2>
        {paginatedPosts.length > 0 ? (
          <>
            <section className="main__contents w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {paginatedPosts.map((post) => (
                <PostCardArticle key={post.slug} post={post} />
              ))}
            </section>
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                baseUrl="/club_introduce"
              />
            )}
          </>
        ) : (
          <EmptyState
            emoji="🏃"
            heading="記事がまだありません"
            description="クラブ紹介の記事をお届けします"
          />
        )}
      </main>
    </div>
  );
}
