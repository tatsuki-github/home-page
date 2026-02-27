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
    <article className="group border-b border-[var(--neutral-200)] py-8 first:pt-0">
      <Link
        href={`/posts/${encodeURIComponent(post.slug)}`}
        className="block transition-all duration-200 hover:translate-x-1"
      >
        <div className="mb-4">
          <div className="relative w-full overflow-hidden rounded-lg" style={{ aspectRatio: '16/9' }}>
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105"
              style={{ backgroundImage: `url(${thumbnail})` }}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
          </div>
        </div>

        {/* 近接: タイトルと日付をグループ化 */}
        <div className="mb-3">
          {/* Primary: タイトル — 大きめ・濃い・Bold */}
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--neutral-900)] mb-2 group-hover:text-[var(--green-600)] transition-colors leading-tight">
            {post.title}
          </h2>
          {/* Tertiary: 日付 — 小さめ・薄い */}
          <time
            dateTime={dateTime}
            className="text-xs font-medium text-[var(--neutral-400)] uppercase tracking-wide"
          >
            {formattedDate}
          </time>
        </div>

        {/* Secondary: 抜粋 — 標準・中間色 */}
        {post.excerpt && (
          <p className="text-base leading-relaxed text-[var(--neutral-500)] line-clamp-2">
            {post.excerpt}
          </p>
        )}

        <div className="mt-4 text-sm font-semibold text-[var(--green-600)] md:opacity-0 md:group-hover:opacity-100 transition-opacity">
          続きを読む →
        </div>
      </Link>
    </article>
  );
}
