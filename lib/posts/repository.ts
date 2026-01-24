import { readdir, readFile } from 'fs/promises';
import path from 'path';
import { unstable_cache } from 'next/cache';
import { config } from '@/lib/config';
import { parseMarkdown, markdownToHtml } from '@/lib/markdown';
import { Post, PostMetadata } from '@/types/post';
import { PostNotFoundError } from '@/lib/errors';

async function getAllPostsInternal(): Promise<PostMetadata[]> {
  try {
    const files = await readdir(config.posts.directory);
    const markdownFiles = files.filter((file) => file.endsWith('.md'));

    const posts = await Promise.all(
      markdownFiles.map(async (file) => {
        const filePath = path.join(config.posts.directory, file);
        const fileContent = await readFile(filePath, 'utf-8');
        const { metadata } = parseMarkdown(fileContent);
        return metadata;
      })
    );

    // 日付でソート（新しい順）
    return posts.sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      // ディレクトリが存在しない場合は空配列を返す
      return [];
    }
    throw error;
  }
}

export const getAllPosts = unstable_cache(
  async () => getAllPostsInternal(),
  ['all-posts'],
  {
    revalidate: 60, // 60秒間キャッシュ
    tags: ['posts'],
  }
);

async function getPostBySlugInternal(slug: string): Promise<Post> {
  try {
    const filePath = path.join(config.posts.directory, `${slug}.md`);
    const fileContent = await readFile(filePath, 'utf-8');
    const { metadata, content } = parseMarkdown(fileContent);
    
    const htmlContent = await markdownToHtml(content);

    return {
      ...metadata,
      content,
      htmlContent,
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      throw new PostNotFoundError(slug);
    }
    throw error;
  }
}

export function getPostBySlug(slug: string): Promise<Post> {
  return unstable_cache(
    async () => getPostBySlugInternal(slug),
    [`post-${slug}`],
    {
      revalidate: 60, // 60秒間キャッシュ
      tags: ['posts'],
    }
  )();
}

