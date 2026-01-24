import { notFound } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { getPostBySlug, getAllPosts } from '@/lib/posts/repository';
import type { Metadata } from 'next';

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await getPostBySlug(slug);
    return {
      title: post.title,
      description: post.excerpt || post.title,
    };
  } catch {
    return {
      title: '記事が見つかりません',
    };
  }
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  
  let post;
  try {
    post = await getPostBySlug(slug);
  } catch {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-black dark:to-zinc-950 font-sans">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        {/* 整列: ナビゲーションを左揃え */}
        <nav className="mb-12">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-zinc-50 transition-colors group"
          >
            <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
            記事一覧に戻る
          </Link>
        </nav>

        <article>
          {/* 近接: ヘッダー情報をグループ化 */}
          <header className="mb-12 pb-8 border-b border-zinc-200 dark:border-zinc-800">
            {/* コントラスト: タイトルを大きく強調 - ベストプラクティス: h1は2rem-2.25rem */}
            <h1 className="text-3xl sm:text-4xl font-bold text-black dark:text-zinc-50 mb-6 leading-tight tracking-tight">
              {post.title}
            </h1>
            
            {/* 近接: メタ情報をグループ化 */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              {/* ベストプラクティス: 大きい本文は1.125rem-1.25rem */}
              {post.excerpt && (
                <p className="text-lg sm:text-xl leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {post.excerpt}
                </p>
              )}
              {/* 整列: 日付を右揃え（デスクトップ） - ベストプラクティス: 小さいテキストは0.875rem */}
              <time
                dateTime={post.date}
                className="text-sm font-medium text-zinc-500 dark:text-zinc-500 uppercase tracking-wide flex-shrink-0"
              >
                {format(new Date(post.date), 'yyyy年MM月dd日')}
              </time>
            </div>
          </header>

          {/* 反復: 一貫したプローズスタイル - ベストプラクティス: 本文は1rem、行の高さ1.6-1.75 */}
          <div
            className="prose prose-base sm:prose-lg prose-zinc dark:prose-invert max-w-none
              prose-headings:font-bold prose-headings:text-black dark:prose-headings:text-zinc-50
              prose-headings:leading-tight
              prose-p:leading-relaxed prose-p:text-base prose-p:text-zinc-700 dark:prose-p:text-zinc-300
              prose-a:text-black dark:prose-a:text-zinc-50 prose-a:underline prose-a:decoration-zinc-300 dark:prose-a:decoration-zinc-700
              prose-strong:text-black dark:prose-strong:text-zinc-50 prose-strong:font-semibold
              prose-code:text-sm prose-code:text-zinc-800 dark:prose-code:text-zinc-200
              prose-pre:bg-zinc-100 dark:prose-pre:bg-zinc-900 prose-pre:text-sm
              prose-blockquote:border-l-zinc-300 dark:prose-blockquote:border-l-zinc-700 prose-blockquote:text-zinc-600 dark:prose-blockquote:text-zinc-400
              prose-hr:border-zinc-200 dark:prose-hr:border-zinc-800
              prose-ul:space-y-2 prose-ol:space-y-2
              prose-li:text-base prose-li:leading-relaxed"
            dangerouslySetInnerHTML={{ __html: post.htmlContent || '' }}
          />
        </article>
      </main>
    </div>
  );
}
