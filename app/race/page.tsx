import { getPostsByCategory } from '@/lib/posts/repository';
import { PostCardCategory } from '@/components/ui/PostCardCategory';
import { SearchForm } from '@/components/ui/SearchForm';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '大会情報 | 福岡ランナーズ基地',
  description: '福岡の陸上競技大会情報',
};

interface RacePageProps {
  searchParams: Promise<{ page?: string; s?: string; check01?: string; check02?: string }>;
}

export default async function RacePage({ searchParams }: RacePageProps) {
  const params = await searchParams;
  const currentPage = parseInt(params.page || '1', 10);
  const postsPerPage = 30;
  
  let posts = await getPostsByCategory('race');
  
  // 検索フィルタリング（簡易実装）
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

  // タグ定義（実際のデータから動的に取得する場合は変更が必要）
  const tags = {
    region: [
      '福岡市',
      '大牟田市',
      '久留米市',
      '北九州市',
      '小郡市',
      '築上町',
      '唐津市',
      '熊本県',
      '長崎県',
    ],
    division: ['小学生', '中学生', '高校生', '一般'],
    event: ['短距離', '中距離', '長距離', 'リレー', 'フィールド', '駅伝', 'ハーフマラソン', 'マラソン', 'ロードレース', '競歩'],
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-between flex-col md:flex-row pt-8 md:pt-12">
      <main className="main w-full md:w-auto">
        <h1 className="section-heading arial mb-8 md:mb-12">大会情報</h1>
        {/* Googleカレンダー — カレンダーID設定後に有効化 */}
        <div className="mb-6 md:mb-8 rounded-lg border border-[var(--neutral-200)] bg-[var(--neutral-50)] p-8 md:p-12 text-center">
          <div className="text-4xl mb-4" role="img" aria-label="カレンダー">📅</div>
          <p className="text-lg font-semibold text-[var(--neutral-700)] mb-2">大会カレンダー準備中</p>
          <p className="text-sm text-[var(--neutral-400)]">大会スケジュールは近日公開予定です</p>
        </div>

        {/* 検索フォーム */}
        <SearchForm category="race" tags={tags} />

        {/* 記事一覧 */}
        {paginatedPosts.length > 0 ? (
          <>
            <section className="main__contents w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {paginatedPosts.map((post) => (
                <PostCardCategory key={post.slug} post={post} />
              ))}
            </section>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              baseUrl="/race"
            />
          </>
        ) : (
          <EmptyState
            emoji="🔍"
            heading="該当する記事が見つかりません"
            description="検索条件を変更して再度お試しください"
          />
        )}
      </main>
    </div>
  );
}