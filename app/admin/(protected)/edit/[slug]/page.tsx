import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPostBySlug } from '@/lib/posts/repository';
import { PostForm } from '@/components/admin/PostForm';
import { DeletePostButton } from '@/components/admin/DeletePostButton';
import { requireAuth } from '@/lib/auth/session';
import type { Metadata } from 'next';
import { PostFormData } from '@/types/post';

interface EditPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: EditPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await getPostBySlug(slug);
    return {
      title: `編集: ${post.title}`,
      description: '記事を編集',
    };
  } catch {
    return {
      title: '記事が見つかりません',
    };
  }
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  // セッション確認（未認証の場合は自動リダイレクト）
  await requireAuth();
  
  const { slug } = await params;
  
  let post;
  try {
    post = await getPostBySlug(slug);
  } catch {
    notFound();
  }

  const formData: PostFormData = {
    title: post.title,
    slug: post.slug,
    date: post.date,
    excerpt: post.excerpt,
    content: post.content,
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-black dark:to-zinc-950 font-sans">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        {/* 整列: ヘッダーを左揃えで統一 */}
        <header className="mb-12">
          {/* コントラスト: タイトルを大きく強調 - ベストプラクティス: h1は2rem-2.25rem */}
          <h1 className="text-3xl sm:text-4xl font-bold text-black dark:text-zinc-50 mb-6 tracking-tight leading-tight">
            記事編集
          </h1>
          
          {/* 近接: ナビゲーションをヘッダーに近づける */}
          <nav className="flex items-center justify-between gap-4">
            <Link
              href="/admin"
              className="inline-flex items-center text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-zinc-50 transition-colors group"
            >
              <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
              管理画面に戻る
            </Link>
            
            {/* 整列: 削除ボタンを右揃え */}
            {/* コントラスト: 危険なアクションを強調 */}
            <DeletePostButton slug={slug} />
          </nav>
        </header>

        <PostForm initialData={formData} originalSlug={slug} />
      </main>
    </div>
  );
}

