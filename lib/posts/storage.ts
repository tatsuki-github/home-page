import { PostMetadata, JsonPost, PostCategory } from '@/types/post';
import { PostStorageError } from '@/lib/errors';
import {
  ensureContainerExists,
  uploadArticleBlob,
  deleteArticleBlob,
} from '@/lib/blob/articles-client';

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
    await ensureContainerExists();
    const blobName = `${metadata.slug}.json`;
    const jsonPost = metadataToJsonPost(metadata, content, htmlContent);
    const body = JSON.stringify(jsonPost, null, 2);
    await uploadArticleBlob(blobName, body);
  } catch (error) {
    throw new PostStorageError(
      `Failed to save post: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

export async function deletePost(slug: string): Promise<void> {
  try {
    const blobName = `${slug}.json`;
    await deleteArticleBlob(blobName);
  } catch (error) {
    throw new PostStorageError(
      `Failed to delete post: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}
