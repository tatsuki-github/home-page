import Link from 'next/link';
import { getAllPostsFresh } from '@/lib/posts/repository';
import { getDefaultNoImageUrl } from '@/lib/assets';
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
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white font-sans">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        {/* 整列: ヘッダーを左揃えで統一 */}
        <header className="mb-16">
          {/* コントラスト: タイトルを大きく強調 - ベストプラクティス: h1は2rem-2.25rem */}
          <h1 className="text-3xl sm:text-4xl font-bold text-black mb-6 tracking-tight leading-tight">
            管理画面
          </h1>
          
          {/* 近接: アクションボタンをヘッダーに近づける */}
          <div className="flex items-center gap-4">
            {/* コントラスト: 主要アクションを強調 */}
            <Link
              href="/admin/new"
              className="inline-flex items-center px-5 py-2.5 bg-[#e6bb34] text-white rounded-lg font-medium hover:bg-[#d5a92d] transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-sm"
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
              const thumbnail = post.thumbnail || getDefaultNoImageUrl();
              return (
                <article
                  key={post.slug}
                  className="border-b border-zinc-200 py-8 first:pt-0"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="w-full sm:w-[140px] h-[200px] sm:h-[80px] rounded-md overflow-hidden flex-shrink-0 bg-cover bg-center" style={{ backgroundImage: `url(${thumbnail})` }} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h2 className="text-lg font-bold text-black leading-tight">
                              {post.title}
                            </h2>
                            {post.published === false ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-zinc-200 text-zinc-600 whitespace-nowrap">
                                下書き
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-green-100 text-green-700 whitespace-nowrap">
                                公開
                              </span>
                            )}
                          </div>
                          <time dateTime={post.date} className="text-xs font-medium text-zinc-500 uppercase tracking-wide">
                            {post.date}
                          </time>
                          {post.excerpt && (
                            <p className="text-sm leading-relaxed text-zinc-600 line-clamp-2 mt-2">
                              {post.excerpt}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto sm:flex-shrink-0 items-center">
                      <Link
                        href={`/posts/${encodeURIComponent(post.slug)}`}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center px-4 py-2 bg-[#e6bb34] rounded-lg font-medium text-sm text-white hover:bg-[#d5a92d] transition-colors"
                      >
                        表示
                      </Link>

                      <Link
                        href={`/admin/edit/${post.slug}`}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center px-4 py-2 bg-[#e6bb34] text-white rounded-lg font-medium text-sm hover:bg-[#d5a92d] transition-colors"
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
