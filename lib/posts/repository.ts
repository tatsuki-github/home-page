import { readdir, readFile } from 'fs/promises';
import path from 'path';
import { unstable_cache } from 'next/cache';
import { config } from '@/lib/config';
import { parseMarkdown, markdownToHtml } from '@/lib/markdown';
import { Post, PostMetadata, PostCategory, SearchFilters } from '@/types/post';
import { PostNotFoundError } from '@/lib/errors';

// 外部URLをローカルパスに変換
function convertThumbnailToLocalPath(thumbnail: string | undefined): string | undefined {
  if (!thumbnail) {
    return undefined;
  }
  
  // 既にローカルパスの場合はそのまま返す
  if (thumbnail.startsWith('/images/') || thumbnail.startsWith('/')) {
    return thumbnail;
  }
  
  // fabpro.jpのURLの場合、ファイル名を抽出してローカルパスに変換
  if (thumbnail.includes('fabpro.jp/wp-content/uploads/')) {
    const urlParts = thumbnail.split('/');
    const filename = urlParts[urlParts.length - 1].split('?')[0]; // クエリパラメータを削除
    // サイズ指定を削除（例：-1024x684.jpg -> .jpg）
    const baseFilename = filename.replace(/-\d+x\d+(\.[a-zA-Z0-9]+)$/, '$1');
    return `/images/${baseFilename}`;
  }
  
  // その他の外部URLの場合はそのまま返す（next.config.tsで設定が必要）
  return thumbnail;
}

async function getAllPostsInternal(): Promise<PostMetadata[]> {
  try {
    const files = await readdir(config.posts.directory);
    const markdownFiles = files.filter((file) => file.endsWith('.md'));

    const posts = await Promise.all(
      markdownFiles.map(async (file) => {
        const filePath = path.join(config.posts.directory, file);
        const fileContent = await readFile(filePath, 'utf-8');
        const { metadata } = parseMarkdown(fileContent);
        // thumbnailをローカルパスに変換
        return {
          ...metadata,
          thumbnail: convertThumbnailToLocalPath(metadata.thumbnail),
        };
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
      thumbnail: convertThumbnailToLocalPath(metadata.thumbnail),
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

export async function getPostsByCategory(category: PostCategory): Promise<PostMetadata[]> {
  const allPosts = await getAllPosts();
  return allPosts.filter((post) => post.category === category);
}

export async function getPostsByTags(tags: string[]): Promise<PostMetadata[]> {
  const allPosts = await getAllPosts();
  return allPosts.filter((post) => 
    post.tags && tags.some((tag) => post.tags!.includes(tag))
  );
}

export async function searchPosts(keyword: string, filters?: SearchFilters): Promise<PostMetadata[]> {
  const allPosts = await getAllPosts();
  
  let filtered = allPosts;
  
  // カテゴリでフィルタ
  if (filters?.category) {
    filtered = filtered.filter((post) => post.category === filters.category);
  }
  
  // タグでフィルタ
  if (filters?.tags && filters.tags.length > 0) {
    filtered = filtered.filter((post) => 
      post.tags && filters.tags!.every((tag) => post.tags!.includes(tag))
    );
  }
  
  // キーワードで検索
  if (keyword) {
    const lowerKeyword = keyword.toLowerCase();
    filtered = filtered.filter((post) => 
      post.title.toLowerCase().includes(lowerKeyword) ||
      post.excerpt?.toLowerCase().includes(lowerKeyword)
    );
  }
  
  return filtered;
}

export async function getPreviousPost(slug: string, category?: PostCategory): Promise<PostMetadata | null> {
  const allPosts = category 
    ? await getPostsByCategory(category)
    : await getAllPosts();
  
  const currentIndex = allPosts.findIndex((post) => post.slug === slug);
  if (currentIndex === -1 || currentIndex === 0) {
    return null;
  }
  
  return allPosts[currentIndex - 1];
}

export async function getNextPost(slug: string, category?: PostCategory): Promise<PostMetadata | null> {
  const allPosts = category 
    ? await getPostsByCategory(category)
    : await getAllPosts();
  
  const currentIndex = allPosts.findIndex((post) => post.slug === slug);
  if (currentIndex === -1 || currentIndex === allPosts.length - 1) {
    return null;
  }
  
  return allPosts[currentIndex + 1];
}

export async function getAllTags(): Promise<string[]> {
  const allPosts = await getAllPosts();
  const tagSet = new Set<string>();
  
  allPosts.forEach((post) => {
    if (post.tags) {
      post.tags.forEach((tag) => tagSet.add(tag));
    }
  });
  
  return Array.from(tagSet).sort();
}

export async function getPostsByCategoryAndTag(
  category: PostCategory,
  tag: string
): Promise<PostMetadata[]> {
  const allPosts = await getAllPosts();
  return allPosts.filter(
    (post) => post.category === category && post.tags?.includes(tag)
  );
}
