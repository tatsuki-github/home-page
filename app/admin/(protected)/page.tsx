import Link from 'next/link';
import { getAllPostsFresh } from '@/lib/posts/repository';
// Inline post preview here to keep markup deterministic and avoid
// hydration mismatches from nested/grouped wrappers.
import { requireAuth } from '@/lib/auth/session';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '管理画面',
  description: '記事の管理画面',
};

export default async function AdminPage() {
  // セッション確認（未認証の場合は自動リダイレクト）
  await requireAuth();
  
  const posts = await getAllPostsFresh();

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-black dark:to-zinc-950 font-sans">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        {/* 整列: ヘッダーを左揃えで統一 */}
        <header className="mb-16">
          {/* コントラスト: タイトルを大きく強調 - ベストプラクティス: h1は2rem-2.25rem */}
          <h1 className="text-3xl sm:text-4xl font-bold text-black dark:text-zinc-50 mb-6 tracking-tight leading-tight">
            管理画面
          </h1>
          
          {/* 近接: アクションボタンをヘッダーに近づける */}
          <div className="flex items-center gap-4">
            {/* コントラスト: 主要アクションを強調 */}
            <Link
              href="/admin/new"
              className="inline-flex items-center px-5 py-2.5 bg-black dark:bg-black text-white rounded-lg font-medium hover:bg-zinc-800 dark:hover:bg-zinc-800 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-sm force-white"
            >
              + 新規作成
            </Link>
          </div>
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
              className="inline-flex items-center px-6 py-3 bg-black dark:bg-black text-white rounded-lg font-medium text-base hover:bg-zinc-800 dark:hover:bg-zinc-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 force-white"
            >
              最初の記事を作成
            </Link>
          </div>
        ) : (
          <div className="space-y-0">
            {posts.map((post) => {
              const thumbnail = post.thumbnail || 'https://fukuokarunning.blob.core.windows.net/images/noimage.webp';
              return (
                <article
                  key={post.slug}
                  className="group border-b border-zinc-200 dark:border-zinc-800 py-8 first:pt-0"
                >
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/posts/${encodeURIComponent(post.slug)}`}
                        className="block transition-all duration-200 hover:translate-x-1"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-[140px] h-[80px] rounded-md overflow-hidden flex-shrink-0">
                            <div
                              className="w-full h-full bg-cover bg-center"
                              style={{ backgroundImage: `url(${thumbnail})` }}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h2 className="text-lg font-bold text-black dark:text-zinc-50 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors leading-tight">
                                {post.title}
                              </h2>
                              {post.published === false ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                                  下書き
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 whitespace-nowrap">
                                  公開
                                </span>
                              )}
                            </div>
                            <time
                              dateTime={post.date}
                              className="text-xs font-medium text-zinc-500 dark:text-zinc-500 uppercase tracking-wide"
                            >
                              {post.date}
                            </time>
                            {post.excerpt && (
                              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 line-clamp-2 mt-2">
                                {post.excerpt}
                              </p>
                            )}
                          </div>
                        </div>
                      </Link>
                    </div>

                    <div className="flex gap-2 flex-shrink-0">
                      <Link
                        href={`/admin/edit/${post.slug}`}
                        className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg font-medium text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-all duration-200 opacity-0 group-hover:opacity-100"
                      >
                        編集
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
