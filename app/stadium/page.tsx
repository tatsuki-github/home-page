import { getPostsByCategory } from '@/lib/posts/repository';
import { PostCardCategory } from '@/components/ui/PostCardCategory';
import { SearchForm } from '@/components/ui/SearchForm';
import { Pagination } from '@/components/ui/Pagination';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '競技場情報 | FABPRO',
  description: '福岡の競技場情報',
};

interface StadiumPageProps {
  searchParams: Promise<{ page?: string; s?: string; check01?: string; check02?: string }>;
}

export default async function StadiumPage({ searchParams }: StadiumPageProps) {
  const params = await searchParams;
  const currentPage = parseInt(params.page || '1', 10);
  const postsPerPage = 30;
  
  let posts = await getPostsByCategory('stadium');
  
  // 検索フィルタリング
  if (params.s) {
    const keyword = params.s.toLowerCase();
    posts = posts.filter(
      (post) =>
        post.title.toLowerCase().includes(keyword) ||
        post.excerpt?.toLowerCase().includes(keyword)
    );
  }
  
  if (params.check01) {
    const selectedTags = params.check01.split(',');
    posts = posts.filter(
      (post) => post.tags && selectedTags.every((tag) => post.tags!.includes(tag))
    );
  }
  
  if (params.check02) {
    const selectedTags = params.check02.split(',');
    posts = posts.filter(
      (post) => post.tags && selectedTags.every((tag) => post.tags!.includes(tag))
    );
  }
  
  const totalPages = Math.ceil(posts.length / postsPerPage);
  const paginatedPosts = posts.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage
  );

  const tags = {
    region: [
      '福岡市',
      '久留米市',
      '北九州市',
    ],
    event: ['短距離', '中距離', '長距離', 'リレー', 'フィールド'],
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-between flex-col md:flex-row mt-5">
      <main className="main w-full md:w-auto">
        {/* 検索フォーム */}
        <SearchForm category="stadium" tags={tags} />

        {/* 記事一覧 */}
        {paginatedPosts.length > 0 ? (
          <>
            <section className="main__contents w-full flex justify-between flex-wrap gap-4 md:gap-6">
              {paginatedPosts.map((post) => (
                <PostCardCategory key={post.slug} post={post} />
              ))}
            </section>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              baseUrl="/stadium"
            />
          </>
        ) : (
          <p className="text-center py-10">記事がありません</p>
        )}
      </main>
    </div>
  );
}