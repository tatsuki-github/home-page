import Link from 'next/link';
import { PostMetadata } from '@/types/post';
import { formatDate, normalizeDateTime } from '@/lib/utils/date';

interface PostCardProps {
  post: PostMetadata;
}

export function PostCard({ post }: PostCardProps) {
  const dateTime = normalizeDateTime(post.date);
  const formattedDate = formatDate(dateTime);
  const thumbnail = post.thumbnail || 'https://fukuokarunning.blob.core.windows.net/images/noimage.webp';

  return (
    <article className="group border-b border-zinc-200 dark:border-zinc-800 py-8 first:pt-0">
      <Link
        href={`/posts/${encodeURIComponent(post.slug)}`}
        className="block transition-all duration-200 hover:translate-x-1"
      >
        <div className="mb-4">
          <div className="relative w-full overflow-hidden rounded-md" style={{ aspectRatio: '16/9' }}>
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${thumbnail})` }}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
          </div>
        </div>

        {/* 近接: タイトルと日付をグループ化 */}
        <div className="mb-3">
          <h2 className="text-xl sm:text-2xl font-bold text-black dark:text-zinc-50 mb-2 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors leading-tight">
            {post.title}
          </h2>
          <time
            dateTime={dateTime}
            className="text-xs font-medium text-zinc-500 dark:text-zinc-500 uppercase tracking-wide"
          >
            {formattedDate}
          </time>
        </div>

        {post.excerpt && (
          <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400 line-clamp-2">
            {post.excerpt}
          </p>
        )}

        <div className="mt-4 text-sm font-medium text-zinc-700 dark:text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity">
          続きを読む →
        </div>
      </Link>
    </article>
  );
}
