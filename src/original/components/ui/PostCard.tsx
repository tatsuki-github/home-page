import Link from '@original/compat/Link';
import type { PostMetadata } from '@original/types/post';
import { formatDate, normalizeDateTime } from '@original/lib/utils/date';
import { getDefaultNoImageUrl } from '@original/lib/assets';

interface PostCardProps {
  post: PostMetadata;
}

export function PostCard({ post }: PostCardProps) {
  const dateTime = normalizeDateTime(post.date);
  const formattedDate = formatDate(dateTime);
  const thumbnail = post.thumbnail || getDefaultNoImageUrl();

  return (
    <article className="group border-b border-[var(--neutral-200)] py-8 first:pt-0">
      <Link
        href={`/posts/${encodeURIComponent(post.slug)}`}
        className="block transition-all duration-200 hover:translate-x-1"
      >
        <div className="mb-4">
          <div className="relative w-full overflow-hidden rounded-xl" style={{ aspectRatio: '16/9' }}>
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 ease-out group-hover:scale-[1.06]"
              style={{ backgroundImage: `url(${thumbnail})` }}
            />
            {/* UGC画像エッジブリード防止 */}
            <div className="absolute inset-0 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]" />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
          </div>
        </div>

        {/* 近接: タイトルと日付をグループ化 */}
        <div className="mb-3">
          {/* Primary: タイトル — 大きめ・濃い・Bold */}
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--neutral-900)] mb-2 group-hover:text-[var(--green-600)] transition-colors duration-200 leading-tight">
            {post.title}
          </h2>
          {/* Tertiary: 日付 — 小さめ・薄い */}
          <time
            dateTime={dateTime}
            className="text-xs font-medium text-[var(--neutral-400)] uppercase tracking-wider"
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

        <div className="mt-4 text-sm font-semibold text-[var(--green-600)] md:opacity-0 md:group-hover:opacity-100 transition-all duration-200 md:translate-x-0 md:group-hover:translate-x-1">
          続きを読む →
        </div>
      </Link>
    </article>
  );
}
