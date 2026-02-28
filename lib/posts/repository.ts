import { unstable_cache } from 'next/cache';
import { markdownToHtml } from '@/lib/markdown';
import { Post, PostMetadata, PostCategory, SearchFilters, JsonPost } from '@/types/post';
import { PostNotFoundError } from '@/lib/errors';
import {
  listArticleBlobNames,
  downloadArticleBlob,
} from '@/lib/blob/articles-client';

// ---------------------------------------------------------------------------
// JSON post helpers
// ---------------------------------------------------------------------------

function jsonToMetadata(data: JsonPost): PostMetadata {
  return {
    title: data.title || '',
    date: data.date || new Date().toISOString().split('T')[0],
    slug: String(data.slug || ''),
    excerpt: data.excerpt || '',
    category: data.category,
    tags: data.tags,
    thumbnail: convertThumbnailToLocalPath(data.thumbnail),
    hasAsukiSticker: data.hasAsukiSticker || false,
    published: data.published,
  };
}

function parseJsonPost(raw: string): JsonPost {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null) {
    throw new SyntaxError('Invalid JSON: expected object');
  }
  const o = parsed as Record<string, unknown>;
  return {
    title: typeof o.title === 'string' ? o.title : '',
    date: typeof o.date === 'string' ? o.date : new Date().toISOString().split('T')[0],
    slug: typeof o.slug === 'string' ? o.slug : '',
    excerpt: typeof o.excerpt === 'string' ? o.excerpt : undefined,
    category: typeof o.category === 'string' ? (o.category as PostCategory) : undefined,
    tags: Array.isArray(o.tags) ? (o.tags as string[]) : undefined,
    thumbnail: typeof o.thumbnail === 'string' ? o.thumbnail : undefined,
    hasAsukiSticker: o.hasAsukiSticker === true,
    published: typeof o.published === 'boolean' ? o.published : undefined,
    content: typeof o.content === 'string' ? o.content : '',
    htmlContent: typeof o.htmlContent === 'string' ? o.htmlContent : undefined,
  };
}

// Reserved slugs that collide with app routes and should never be treated as posts
const RESERVED_SLUGS = new Set([
  'posts',
  'post',
  'admin',
  'edit',
  'new',
  'api',
  'login',
  'images',
  'image',
  'search',
]);

// 外部URLをローカルパスに変換
function convertThumbnailToLocalPath(thumbnail: string | undefined): string | undefined {
  if (!thumbnail) {
    return undefined;
  }

  // If the thumbnail is hosted on blob storage, keep the absolute URL as-is
  if (thumbnail.includes('blob.core.windows.net')) {
    return thumbnail;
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

function isBlobNotFoundError(error: unknown): boolean {
  if (error && typeof error === 'object' && 'statusCode' in error) {
    return (error as { statusCode?: number }).statusCode === 404;
  }
  if (error && typeof error === 'object' && 'code' in error) {
    return (error as { code?: string }).code === 'BlobNotFound';
  }
  return false;
}

async function getAllPostsInternal(): Promise<PostMetadata[]> {
  try {
    const blobNames = await listArticleBlobNames();
    const jsonFiles = blobNames.filter((name) => name.endsWith('.json'));

    const posts = await Promise.all(
      jsonFiles.map(async (name) => {
        const raw = await downloadArticleBlob(name);
        const data = parseJsonPost(raw);
        return jsonToMetadata(data);
      })
    );

    // 除外: 予約済みスラグを持つファイルは記事として扱わない
    const filtered = posts.filter((p) => {
      if (!p || !p.slug) return false;
      return !RESERVED_SLUGS.has(p.slug);
    });

    // 日付でソート（新しい順）
    return filtered.sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  } catch (error) {
    if (isBlobNotFoundError(error) || (error instanceof Error && 'code' in error && (error as NodeJS.ErrnoException).code === 'ENOENT')) {
      // コンテナが空または未作成の場合は空配列を返す（初回デプロイ時を想定）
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

// Non-cached version for admin pages that need fresh data
export function getAllPostsFresh(): Promise<PostMetadata[]> {
  return getAllPostsInternal();
}

// Get only published posts for public display
async function getAllPublishedPostsInternal(): Promise<PostMetadata[]> {
  const allPosts = await getAllPostsInternal();
  // Show posts where published is not explicitly false (includes undefined/null for backward compatibility)
  return allPosts.filter((post) => post.published !== false);
}

export const getAllPublishedPosts = unstable_cache(
  async () => getAllPublishedPostsInternal(),
  ['published-posts'],
  {
    revalidate: 60,
    tags: ['posts'],
  }
);

async function getPostBySlugInternal(slug: string): Promise<Post> {
  const blobName = `${slug}.json`;
  let raw: string;
  try {
    raw = await downloadArticleBlob(blobName);
  } catch (error) {
    if (isBlobNotFoundError(error)) {
      // slug とファイル名が一致しない記事を検索（従来のフォールバック）
      const blobNames = await listArticleBlobNames();
      const jsonNames = blobNames.filter((n) => n.endsWith('.json'));
      for (const name of jsonNames) {
        const content = await downloadArticleBlob(name);
        const candidate = parseJsonPost(content);
        if (candidate.slug === slug && !RESERVED_SLUGS.has(candidate.slug)) {
          const htmlContent =
            candidate.htmlContent ||
            (candidate.content ? await markdownToHtml(candidate.content) : '');
          return {
            ...jsonToMetadata(candidate),
            content: candidate.content,
            htmlContent,
          };
        }
      }
      throw new PostNotFoundError(slug);
    }
    throw error;
  }

  const data = parseJsonPost(raw);
  if (RESERVED_SLUGS.has(data.slug)) {
    throw new PostNotFoundError(slug);
  }

  const htmlContent =
    data.htmlContent || (data.content ? await markdownToHtml(data.content) : '');

  return {
    ...jsonToMetadata(data),
    content: data.content,
    htmlContent,
  };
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

// Non-cached version for admin pages that need fresh data
export function getPostBySlugFresh(slug: string): Promise<Post> {
  return getPostBySlugInternal(slug);
}

export async function getPostsByCategory(category: PostCategory): Promise<PostMetadata[]> {
  const allPosts = await getAllPublishedPosts();
  return allPosts.filter((post) => post.category === category);
}

export async function getPostsByTags(tags: string[]): Promise<PostMetadata[]> {
  const allPosts = await getAllPublishedPosts();
  return allPosts.filter(
    (post) => post.tags && tags.some((tag) => post.tags!.includes(tag))
  );
}

export async function searchPosts(keyword: string, filters?: SearchFilters): Promise<PostMetadata[]> {
  const allPosts = await getAllPublishedPosts();

  let filtered = allPosts;

  // カテゴリでフィルタ
  if (filters?.category) {
    filtered = filtered.filter((post) => post.category === filters.category);
  }

  // タグでフィルタ
  if (filters?.tags && filters.tags.length > 0) {
    filtered = filtered.filter(
      (post) =>
        post.tags && filters.tags!.every((tag) => post.tags!.includes(tag))
    );
  }

  // キーワードで検索
  if (keyword) {
    const lowerKeyword = keyword.toLowerCase();
    filtered = filtered.filter(
      (post) =>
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
