import { getPostsByCategory } from '@/lib/posts/repository';
import { PostCardArticle } from '@/components/ui/PostCardArticle';
import { Pagination } from '@/components/ui/Pagination';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FABPROマラソン部 | FABPRO',
  description: 'FABPROマラソン部の記事一覧',
};

interface FabproMarathonPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function FabproMarathonPage({ searchParams }: FabproMarathonPageProps) {
  const params = await searchParams;
  const currentPage = Number(params.page) || 1;
  const postsPerPage = 9;
  
  const allPosts = await getPostsByCategory('article');
  const filteredPosts = allPosts.filter(post => post.tags?.includes('FABPROマラソン部'));
  
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage
  );
  
  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-between flex-col md:flex-row mt-5">
      <main className="main w-full md:w-auto">
        <h2 className="main__title text-xl md:text-2xl lg:text-3xl mb-6">FABPROマラソン部</h2>
        {paginatedPosts.length > 0 ? (
          <>
            <section className="main__contents w-full flex flex-wrap justify-between gap-4 md:gap-6">
              {paginatedPosts.map((post) => (
                <PostCardArticle key={post.slug} post={post} />
              ))}
            </section>
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                baseUrl="/fabpro_marathon"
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
