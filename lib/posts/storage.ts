import { PostMetadata, JsonPost, PostCategory } from '@/types/post';
import { PostStorageError } from '@/lib/errors';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

function metadataToJsonPost(
  metadata: PostMetadata,
  content: string,
  htmlContent?: string
): JsonPost {
  const base: JsonPost = {
    title: metadata.title,
    date: metadata.date,
    slug: metadata.slug,
    excerpt: metadata.excerpt ?? '',
    content,
  };
  if (metadata.category !== undefined) {
    base.category = metadata.category as PostCategory;
  }
  if (metadata.tags !== undefined && metadata.tags.length > 0) {
    base.tags = metadata.tags;
  }
  if (metadata.thumbnail !== undefined && metadata.thumbnail !== '') {
    base.thumbnail = metadata.thumbnail;
  }
  if (metadata.hasAsukiSticker === true) {
    base.hasAsukiSticker = true;
  }
  if (metadata.published !== undefined) {
    base.published = metadata.published;
  }
  if (htmlContent !== undefined && htmlContent !== '') {
    base.htmlContent = htmlContent;
  }
  return base;
}

export async function savePost(
  metadata: PostMetadata,
  content: string,
  htmlContent?: string
): Promise<void> {
  try {
    const j = metadataToJsonPost(metadata, content, htmlContent);
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('posts').upsert(
      {
        slug: j.slug,
        title: j.title,
        post_date: j.date,
        excerpt: j.excerpt || null,
        category: j.category ?? null,
        tags: j.tags ?? [],
        thumbnail: j.thumbnail ?? null,
        has_asuki_sticker: j.hasAsukiSticker ?? false,
        published: j.published ?? null,
        content: j.content,
        html_content: j.htmlContent ?? null,
      },
      { onConflict: 'slug' }
    );
    if (error) {
      throw new Error(error.message);
    }
  } catch (error) {
    throw new PostStorageError(
      `Failed to save post: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

export async function deletePost(slug: string): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('posts').delete().eq('slug', slug);
    if (error) {
      throw new Error(error.message);
    }
  } catch (error) {
    throw new PostStorageError(
      `Failed to delete post: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}
