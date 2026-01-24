import { searchPosts } from '@/lib/posts/repository';
import { PostCardCategory } from '@/components/ui/PostCardCategory';
import { SearchForm } from '@/components/ui/SearchForm';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '検索結果 | FABPRO',
  description: '記事検索結果',
};

interface SearchPageProps {
  searchParams: Promise<{ s?: string; check01?: string; category?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const keyword = params.s || '';
  const selectedTags = params.check01 ? params.check01.split(',') : [];
  const category = params.category as 'race' | 'stadium' | 'training' | 'article' | undefined;

  const posts = await searchPosts(keyword, {
    category,
    tags: selectedTags.length > 0 ? selectedTags : undefined,
  });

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
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-between flex-col md:flex-row mt-5" id="search">
      <main className="main w-full md:w-auto">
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
          <section className="main__contents w-full flex flex-wrap justify-start gap-4 md:gap-6">
            {posts.map((post) => (
              <PostCardCategory key={post.slug} post={post} />
            ))}
          </section>
        ) : (
          <p className="text-center py-10">記事がありません</p>
        )}
      </main>
    </div>
  );
}