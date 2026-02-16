'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { savePost, deletePost as deletePostStorage } from '@/lib/posts/storage';
import { getPostBySlug } from '@/lib/posts/repository';
import { config } from '@/lib/config';
import { PostValidationError, PostStorageError } from '@/lib/errors';
import { markdownToHtml } from '@/lib/markdown';
import { PostFormData, PostMetadata } from '@/types/post';

export type ActionResult = {
  error?: string;
  success?: boolean;
  slug?: string;
  published?: boolean;
};

function validateSlug(slug: string): void {
  if (!config.validation.slug.pattern.test(slug)) {
    throw new PostValidationError(
      `Slug must contain only lowercase letters, numbers, and hyphens`
    );
  }
  if (slug.length < config.validation.slug.minLength) {
    throw new PostValidationError(`Slug must be at least ${config.validation.slug.minLength} characters`);
  }
  if (slug.length > config.validation.slug.maxLength) {
    throw new PostValidationError(`Slug must be at most ${config.validation.slug.maxLength} characters`);
  }
}

function validateTitle(title: string): void {
  if (title.length < config.validation.title.minLength) {
    throw new PostValidationError(`Title must be at least ${config.validation.title.minLength} character`);
  }
  if (title.length > config.validation.title.maxLength) {
    throw new PostValidationError(`Title must be at most ${config.validation.title.maxLength} characters`);
  }
}

function validateExcerpt(excerpt?: string): void {
  if (excerpt && excerpt.length > config.validation.excerpt.maxLength) {
    throw new PostValidationError(`Excerpt must be at most ${config.validation.excerpt.maxLength} characters`);
  }
}

// useActionState用のシグネチャ: (prevState, formData) => Promise<{ error?: string }>
export async function createPost(
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const title = formData.get('title')?.toString() || '';
    const slug = formData.get('slug')?.toString() || '';
    const date = formData.get('date')?.toString() || new Date().toISOString().split('T')[0];
    const excerpt = formData.get('excerpt')?.toString() || '';
    const content = formData.get('content')?.toString() || '';
    const thumbnail = formData.get('thumbnail')?.toString() || '';
    const published = formData.get('published')?.toString() === 'true';

    validateTitle(title);
    validateSlug(slug);
    validateExcerpt(excerpt);

    if (!content.trim()) {
      throw new PostValidationError('Content is required');
    }

    const metadata: PostMetadata = {
      title,
      slug,
      date,
      excerpt: excerpt || undefined,
      thumbnail: thumbnail || undefined,
      published,
    };

    // Generate HTML from markdown content
    const htmlContent = content ? await markdownToHtml(content) : '';

    await savePost(metadata, content, htmlContent);
    revalidateTag('posts', { expire: 0 });
    revalidatePath('/');
    revalidatePath('/posts');
    revalidatePath('/admin');
    revalidatePath(`/posts/${encodeURIComponent(slug)}`);
    return { success: true, slug, published: metadata.published };
  } catch (error) {
    
    if (error instanceof PostValidationError || error instanceof PostStorageError) {
      return { error: error.message };
    }
    
    // 開発環境では詳細なエラーを表示
    if (process.env.NODE_ENV === 'development') {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : undefined;
      console.error('Post creation error:', errorMessage, errorStack);
      return { 
        error: `エラーが発生しました: ${errorMessage}${errorStack ? `\n\n${errorStack}` : ''}` 
      };
    }
    
    return { error: '記事の作成中にエラーが発生しました。もう一度お試しください。' };
  }
}

// useActionState用のシグネチャ: (prevState, formData) => Promise<ActionResult>
export async function updatePost(
  originalSlug: string,
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const title = formData.get('title')?.toString() || '';
    const slug = formData.get('slug')?.toString() || '';
    const date = formData.get('date')?.toString() || new Date().toISOString().split('T')[0];
    const excerpt = formData.get('excerpt')?.toString() || '';
    const content = formData.get('content')?.toString() || '';
    const thumbnail = formData.get('thumbnail')?.toString() || '';
    const published = formData.get('published')?.toString() === 'true';

    validateTitle(title);
    validateSlug(slug);
    validateExcerpt(excerpt);

    if (!content.trim()) {
      throw new PostValidationError('Content is required');
    }

    const metadata: PostMetadata = {
      title,
      slug,
      date,
      excerpt: excerpt || undefined,
      thumbnail: thumbnail || undefined,
      published,
    };

    // slugが変更された場合は古いファイルを削除
    if (originalSlug !== slug) {
      await deletePostStorage(originalSlug);
    }

    // Generate HTML from markdown content
    const htmlContent = content ? await markdownToHtml(content) : '';

    await savePost(metadata, content, htmlContent);
    revalidateTag('posts', { expire: 0 });
    revalidatePath('/');
    revalidatePath('/posts');
    revalidatePath('/admin');
    revalidatePath(`/admin/edit/${encodeURIComponent(originalSlug)}`);
    revalidatePath(`/posts/${encodeURIComponent(originalSlug)}`);
    revalidatePath(`/posts/${encodeURIComponent(slug)}`);
    return { success: true, slug, published: metadata.published };
  } catch (error) {
    
    if (error instanceof PostValidationError || error instanceof PostStorageError) {
      return { error: error.message };
    }
    
    // 開発環境では詳細なエラーを表示
    if (process.env.NODE_ENV === 'development') {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : undefined;
      console.error('Post update error:', errorMessage, errorStack);
      return { 
        error: `エラーが発生しました: ${errorMessage}${errorStack ? `\n\n${errorStack}` : ''}` 
      };
    }
    
    return { error: '記事の更新中にエラーが発生しました。もう一度お試しください。' };
  }
}

export async function deletePostAction(formData: FormData): Promise<void> {
  const slug = formData.get('slug')?.toString();
  
  if (!slug) {
    throw new PostValidationError('Slug is required');
  }
  
  try {
    validateSlug(slug);
    await deletePostStorage(slug);
    revalidateTag('posts', { expire: 0 });
    revalidatePath('/');
    revalidatePath('/posts');
    revalidatePath('/admin');
    redirect('/admin');
  } catch (error) {
    // redirectエラーは再スロー（Next.jsの仕様）
    if (error && typeof error === 'object' && 'digest' in error) {
      // Next.jsのredirectエラー
      throw error;
    }
    
    // その他のエラーも再スロー（form actionではvoidを返す必要があるため）
    throw error;
  }
}
