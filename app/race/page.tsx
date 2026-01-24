import { getPostsByCategory } from '@/lib/posts/repository';
import { PostCardCategory } from '@/components/ui/PostCardCategory';
import { SearchForm } from '@/components/ui/SearchForm';
import { Pagination } from '@/components/ui/Pagination';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '大会情報 | FABPRO',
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
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-between flex-col md:flex-row mt-5">
      <main className="main w-full md:w-auto">
        {/* Googleカレンダー */}
        <div className="googleCalendar mb-6 md:mb-8">
          <iframe
            src="https://calendar.google.com/calendar/embed?src=YOUR_CALENDAR_ID&ctz=Asia%2FTokyo"
            style={{ border: 0 }}
            width="100%"
            height="400"
            className="md:h-[600px]"
            frameBorder="0"
            scrolling="no"
          />
        </div>

        {/* 検索フォーム */}
        <SearchForm category="race" tags={tags} />

        {/* 記事一覧 */}
        {paginatedPosts.length > 0 ? (
          <>
            <section className="main__contents w-full flex flex-wrap justify-between gap-4 md:gap-6">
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
          <p className="text-center py-10">記事がありません</p>
        )}
      </main>
    </div>
  );
}