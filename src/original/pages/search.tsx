import { PostCardCategory } from '@original/components/ui/PostCardCategory';
import { SearchForm } from '@original/components/ui/SearchForm';
import { EmptyState } from '@original/components/ui/EmptyState';


export const metadata = {
  title: '検索結果 | 福岡ランナーズ基地',
  description: '記事検索結果',
};


export default function SearchPage({allPosts,searchParams:params={}}: {allPosts: import("@original/types/post").PostMetadata[];searchParams?:Record<string,string>}) {
  const keyword = params.s || '';
  const selectedTags = params.check01 ? params.check01.split(',') : [];
  const category = params.category as 'race' | 'stadium' | 'training' | 'article' | undefined;

  const posts=allPosts.filter(post=>(!category||post.category===category)&&selectedTags.every(tag=>post.tags?.includes(tag))&&(!keyword||`${post.title} ${post.excerpt||''}`.toLowerCase().includes(keyword.toLowerCase())));

  const tags = {
    region: [
      '福岡',
      '大牟田',
      '久留米',
      '北九州',
      '宗像',
      '小郡',
      '田川',
      '飯塚',
      '豊前',
      '筑紫野',
      '那珂川',
      '大野城',
      '春日',
    ],
    division: ['小学生', '中学生', '高校生', '一般'],
    event: ['短距離', '中距離', '長距離', 'リレー', 'フィールド'],
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-between flex-col md:flex-row pt-8 md:pt-12" id="search">
      <main id="main" className="main w-full md:w-auto">
        <h1 className="section-heading arial mb-8 md:mb-12">検索結果</h1>
        {/* 検索フォーム */}
        {category && category !== 'article' && (
          <SearchForm
            category={category}
            tags={category === 'race' ? tags : { region: tags.region, event: tags.event }}
          />
        )}

        {/* 検索結果数 */}
        <div className="mb-4 text-sm md:text-base">検索結果：全 {posts.length} 件</div>

        {/* 検索結果 */}
        {posts.length > 0 ? (
          <section className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {posts.map((post) => (
              <PostCardCategory key={post.slug} post={post} />
            ))}
          </section>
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