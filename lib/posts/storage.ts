import { writeFile, unlink, mkdir } from 'fs/promises';
import path from 'path';
import { config } from '@/lib/config';
import { createMarkdownContent } from '@/lib/markdown';
import { PostMetadata } from '@/types/post';
import { PostStorageError } from '@/lib/errors';

export async function savePost(metadata: PostMetadata, content: string): Promise<void> {
  try {
    // ディレクトリが存在しない場合は作成
    await mkdir(config.posts.directory, { recursive: true });

    const filePath = path.join(config.posts.directory, `${metadata.slug}.md`);
    const markdownContent = createMarkdownContent(metadata, content);
    
    await writeFile(filePath, markdownContent, 'utf-8');
  } catch (error) {
    throw new PostStorageError(
      `Failed to save post: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

export async function deletePost(slug: string): Promise<void> {
  try {
    const filePath = path.join(config.posts.directory, `${slug}.md`);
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

