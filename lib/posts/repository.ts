import { unstable_cache } from 'next/cache';
import { markdownToHtml } from '@/lib/markdown';
import { Post, PostMetadata, PostCategory, SearchFilters } from '@/types/post';
import { PostNotFoundError } from '@/lib/errors';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { isHostedThumbnailUrl } from '@/lib/assets';

// ---------------------------------------------------------------------------
// Post row (Supabase / Postgres)
// ---------------------------------------------------------------------------

type PostListRow = {
  slug: string;
  title: string;
  post_date: string;
  excerpt: string | null;
  category: string | null;
  tags: string[] | null;
  thumbnail: string | null;
  has_asuki_sticker: boolean;
  published: boolean | null;
};

type PostRow = PostListRow & {
  content: string;
  html_content: string | null;
};

const LIST_COLUMNS =
  'slug, title, post_date, excerpt, category, tags, thumbnail, has_asuki_sticker, published';

// ---------------------------------------------------------------------------
// JSON post helpers
// ---------------------------------------------------------------------------

function rowToMetadata(row: PostListRow): PostMetadata {
  return {
    title: row.title || '',
    date: row.post_date || new Date().toISOString().split('T')[0],
    slug: String(row.slug || ''),
    excerpt: row.excerpt || '',
    category: (row.category as PostCategory) || undefined,
    tags: row.tags ?? undefined,
    thumbnail: convertThumbnailToLocalPath(row.thumbnail || undefined),
    hasAsukiSticker: row.has_asuki_sticker || false,
    published: row.published ?? undefined,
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

  if (isHostedThumbnailUrl(thumbnail)) {
    return thumbnail;
  }

  if (thumbnail.startsWith('/images/') || thumbnail.startsWith('/')) {
    return thumbnail;
  }

  if (thumbnail.includes('fabpro.jp/wp-content/uploads/')) {
    const urlParts = thumbnail.split('/');
    const filename = urlParts[urlParts.length - 1].split('?')[0];
    const baseFilename = filename.replace(/-\d+x\d+(\.[a-zA-Z0-9]+)$/, '$1');
    return `/images/${baseFilename}`;
  }

  return thumbnail;
}

function isConfigOrEmptyError(error: unknown): boolean {
  if (error instanceof Error) {
    if (error.message.includes('Supabase is not configured')) {
      return true;
    }
  }
  return false;
}

async function getAllPostsInternal(): Promise<PostMetadata[]> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('posts')
      .select(LIST_COLUMNS)
      .order('post_date', { ascending: false });

    if (error) {
      throw error;
    }

    const rows = (data || []) as PostListRow[];
    const posts = rows.map((row) => rowToMetadata(row));

    return posts
      .filter((p) => p && p.slug && !RESERVED_SLUGS.has(p.slug))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } catch (error) {
    if (isConfigOrEmptyError(error)) {
      return [];
    }
    throw error;
  }
}

export const getAllPosts = unstable_cache(
  async () => getAllPostsInternal(),
  ['all-posts'],
  {
    revalidate: 60,
    tags: ['posts'],
  }
);

export function getAllPostsFresh(): Promise<PostMetadata[]> {
  return getAllPostsInternal();
}

async function getAllPublishedPostsInternal(): Promise<PostMetadata[]> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('posts')
      .select(LIST_COLUMNS)
      .or('published.is.null,published.eq.true')
      .order('post_date', { ascending: false });

    if (error) {
      throw error;
    }

    const rows = (data || []) as PostListRow[];
    return rows
      .map((row) => rowToMetadata(row))
      .filter((p) => p && p.slug && !RESERVED_SLUGS.has(p.slug));
  } catch (error) {
    if (isConfigOrEmptyError(error)) {
      return [];
    }
    throw error;
  }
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
  let data: PostRow | null = null;
  let error: { code?: string; message?: string } | null = null;
  try {
    const supabase = getSupabaseAdmin();
    const res = await supabase.from('posts').select('*').eq('slug', slug).single();
    data = res.data as PostRow | null;
    error = res.error;
  } catch (e) {
    if (isConfigOrEmptyError(e)) {
      throw new PostNotFoundError(slug);
    }
    throw e;
  }

  if (error) {
    if (error.code === 'PGRST116') {
      throw new PostNotFoundError(slug);
    }
    throw error;
  }
  if (!data) {
    throw new PostNotFoundError(slug);
  }

  const row = data;
  if (RESERVED_SLUGS.has(row.slug)) {
    throw new PostNotFoundError(slug);
  }

  const htmlContent =
    row.html_content || (row.content ? await markdownToHtml(row.content) : '');

  return {
    ...rowToMetadata(row),
    content: row.content,
    htmlContent,
  };
}

export function getPostBySlug(slug: string): Promise<Post> {
  return unstable_cache(
    async () => getPostBySlugInternal(slug),
    [`post-${slug}`],
    {
      revalidate: 60,
      tags: ['posts'],
    }
  )();
}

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

  if (filters?.category) {
    filtered = filtered.filter((post) => post.category === filters.category);
  }

  if (filters?.tags && filters.tags.length > 0) {
    filtered = filtered.filter(
      (post) => post.tags && filters.tags!.every((tag) => post.tags!.includes(tag))
    );
  }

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
  const allPosts = category ? await getPostsByCategory(category) : await getAllPosts();

  const currentIndex = allPosts.findIndex((post) => post.slug === slug);
  if (currentIndex === -1 || currentIndex === 0) {
    return null;
  }

  return allPosts[currentIndex - 1];
}

export async function getNextPost(slug: string, category?: PostCategory): Promise<PostMetadata | null> {
  const allPosts = category ? await getPostsByCategory(category) : await getAllPosts();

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
