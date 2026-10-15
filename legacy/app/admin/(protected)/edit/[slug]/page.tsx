import { notFound } from 'next/navigation';
import { getPostBySlug, getPostBySlugFresh } from '@/lib/posts/repository';
import { NoteStyleEditor } from '@/components/admin/note-editor/NoteStyleEditor';
import { requireAuth } from '@/lib/auth/session';
import type { Metadata } from 'next';
import { PostFormData } from '@/types/post';

export const dynamic = 'force-dynamic';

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
    post = await getPostBySlugFresh(slug);
  } catch {
    notFound();
  }

  const formData: PostFormData = {
    title: post.title,
    slug: post.slug,
    date: post.date,
    excerpt: post.excerpt,
    content: post.content,
    thumbnail: post.thumbnail,
    published: post.published,
  };

  // htmlContent is pre-computed and stored in the JSON file.
  // The repository also provides a fallback via markdownToHtml if missing.
  const initialHtml = post.htmlContent || '';

  return <NoteStyleEditor initialData={formData} initialHtml={initialHtml} originalSlug={slug} />;
}

