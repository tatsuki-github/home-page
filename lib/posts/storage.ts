import { writeFile, unlink } from 'fs/promises';
import path from 'path';
import { config } from '@/lib/config';
import { PostMetadata } from '@/types/post';
import { PostStorageError } from '@/lib/errors';

export async function savePost(metadata: PostMetadata, content: string, htmlContent?: string): Promise<void> {
  try {
    // ディレクトリが存在しない場合は作成
    const { mkdir } = await import('fs/promises');
    await mkdir(config.posts.directory, { recursive: true });

    const filePath = path.join(config.posts.directory, `${metadata.slug}.json`);

    const jsonPost: Record<string, any> = {
      title: metadata.title,
      date: metadata.date,
      slug: metadata.slug,
      excerpt: metadata.excerpt || '',
      ...(metadata.category ? { category: metadata.category } : {}),
      ...(metadata.tags && metadata.tags.length > 0 ? { tags: metadata.tags } : {}),
      ...(metadata.thumbnail ? { thumbnail: metadata.thumbnail } : {}),
      ...(metadata.hasAsukiSticker ? { hasAsukiSticker: true } : {}),
      ...(metadata.published !== undefined ? { published: metadata.published } : {}),
      content,
      ...(htmlContent ? { htmlContent } : {}),
    };

    await writeFile(filePath, JSON.stringify(jsonPost, null, 2), 'utf-8');
  } catch (error) {
    throw new PostStorageError(
      `Failed to save post: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

export async function deletePost(slug: string): Promise<void> {
  try {
    const filePath = path.join(config.posts.directory, `${slug}.json`);
    await unlink(filePath);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      // ファイルが存在しない場合はエラーにしない（冪等性）
      return;
    }
    throw new PostStorageError(
      `Failed to delete post: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

