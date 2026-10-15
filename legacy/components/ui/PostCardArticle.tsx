import { PostMetadata } from '@/types/post';
import { PostCardCategory } from './PostCardCategory';

interface PostCardArticleProps {
  post: PostMetadata;
}

/**
 * PostCardArticle は PostCardCategory の薄いラッパー。
 * タイトルのクランプなしで表示する。
 */
export function PostCardArticle({ post }: PostCardArticleProps) {
  return <PostCardCategory post={post} clampTitle={false} />;
}
