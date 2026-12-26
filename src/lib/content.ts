import { getEmDashCollection, getEmDashEntry, type ContentEntry } from 'emdash';
export interface Term { id: string; slug: string; label: string }
export interface PostData { id: string; title: string; excerpt?: string; content: unknown[]; post_date?: Date | string; publishedAt?: Date; featured_image?: { id?: string; url?: string; src?: string; alt?: string; width?: number; height?: number; meta?: { storageKey?: string } }; has_asuki_sticker?: boolean; latitude?: number | string | null; longitude?: number | string | null; terms?: { category?: Term[]; tag?: Term[] } }
export type Post = ContentEntry<PostData>;
export const labels: Record<string, string> = { article: 'ブログ', race: '大会情報', stadium: '陸上競技場', training: '公園・練習場所' };
export async function publishedPosts(): Promise<Post[]> {
  const posts: Post[] = []; let cursor: string | undefined;
  do {
    const result = await getEmDashCollection<'posts', PostData>('posts', { status: 'published', limit: 100, cursor, orderBy: { post_date: 'desc' } });
    if (result.error) throw result.error;
    posts.push(...result.entries); cursor = result.nextCursor;
  } while (cursor);
  return posts;
}
export async function postBySlug(slug: string) {
  const result = await getEmDashEntry<'posts', PostData>('posts', slug);
  if (result.error) throw result.error;
  return result;
}
export function imageUrl(post?: Post) {
  const image=post?.data.featured_image;
  return image?.src || image?.url || (image?.meta?.storageKey ? '/_emdash/api/media/file/' + encodeURIComponent(image.meta.storageKey) : '/images/logo.webp');
}
export function editorialImage(post?: Post) {
  const image=post?.data.content?.find((value) => value && typeof value === 'object' && (value as Record<string,unknown>)._type === 'image') as { asset?: { url?: string } } | undefined;
  return image?.asset?.url || imageUrl(post);
}
const japaneseDate = new Intl.DateTimeFormat('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Tokyo' });
export function dateLabel(value?: Date | string) {
  if (!value) return '';
  return japaneseDate.format(new Date(value));
}
export function category(post: Post) { return post.data.terms?.category?.[0]?.slug || ''; }
export function matchesTag(post: Post, value: string) { return post.data.terms?.tag?.some(t => t.slug === value || t.label === value) ?? false; }
export function filterPosts(posts: Post[], params: URLSearchParams, categoryName?: string, tag?: string) {
  const keyword = (params.get('s') || '').toLocaleLowerCase('ja');
  const tags = [params.get('tag'), ...(params.get('check01')?.split(',') || []), ...(params.get('check02')?.split(',') || []), tag].filter(Boolean) as string[];
  return posts.filter(post => (!categoryName || category(post) === categoryName) && tags.every(t => matchesTag(post, t)) && (!keyword || `${post.data.title} ${post.data.excerpt || ''}`.toLocaleLowerCase('ja').includes(keyword)));
}
export function legacyMetadata(post:Post):import('../original/types/post').PostMetadata {return {slug:post.id,title:post.data.title,excerpt:post.data.excerpt,date:new Date(post.data.post_date||0).toISOString(),category:category(post) as import('../original/types/post').PostCategory,tags:post.data.terms?.tag?.map(t=>t.label),thumbnail:post.data.featured_image?imageUrl(post):undefined,hasAsukiSticker:!!post.data.has_asuki_sticker,published:true}}
