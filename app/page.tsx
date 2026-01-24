import { getAllPosts } from '@/lib/posts/repository';
import { PostCard } from '@/components/ui/PostCard';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '記事一覧',
  description: 'WordPress風の記事投稿サイト',
};

export default async function Home() {
  const posts = await getAllPosts();

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-black dark:to-zinc-950 font-sans">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        {/* 整列: ヘッダーを左揃えで統一 */}
        <header className="mb-16">
          {/* コントラスト: サイトタイトルを大きく強調 - ベストプラクティス: h1は2rem-2.25rem */}
          <h1 className="text-3xl sm:text-4xl font-bold text-black dark:text-zinc-50 mb-6 tracking-tight leading-tight">
            記事一覧
          </h1>
        </header>

        {/* 反復: 一貫したカードデザイン */}
        {posts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">
              記事がまだありません。
            </p>
            {/* コントラスト: CTAボタンを強調 */}
            <Link
              href="/admin/new"
              className="inline-flex items-center px-6 py-3 bg-black dark:bg-white text-white dark:text-black rounded-lg font-medium text-base hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              最初の記事を作成
            </Link>
          </div>
        ) : (
          <div className="space-y-0">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
