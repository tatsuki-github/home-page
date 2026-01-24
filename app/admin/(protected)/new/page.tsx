import Link from 'next/link';
import { PostForm } from '@/components/admin/PostForm';
import { requireAuth } from '@/lib/auth/session';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '新規記事作成',
  description: '新しい記事を作成',
};

export default async function NewPostPage() {
  // セッション確認（未認証の場合は自動リダイレクト）
  await requireAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-black dark:to-zinc-950 font-sans">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        {/* 整列: ヘッダーを左揃えで統一 */}
        <header className="mb-12">
          {/* コントラスト: タイトルを大きく強調 - ベストプラクティス: h1は2rem-2.25rem */}
          <h1 className="text-3xl sm:text-4xl font-bold text-black dark:text-zinc-50 mb-6 tracking-tight leading-tight">
            新規記事作成
          </h1>
          
          {/* 近接: ナビゲーションをヘッダーに近づける */}
          <nav className="flex items-center">
            <Link
              href="/admin"
              className="inline-flex items-center text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-zinc-50 transition-colors group"
            >
              <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
              管理画面に戻る
            </Link>
          </nav>
        </header>

        <PostForm />
      </main>
    </div>
  );
}

