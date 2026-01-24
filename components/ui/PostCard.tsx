import Link from 'next/link';
import { PostMetadata } from '@/types/post';
import { formatDate, normalizeDateTime } from '@/lib/utils/date';

interface PostCardProps {
  post: PostMetadata;
}

export function PostCard({ post }: PostCardProps) {
  const dateTime = normalizeDateTime(post.date);
  const formattedDate = formatDate(dateTime);

  return (
    <article className="group border-b border-zinc-200 dark:border-zinc-800 py-8 first:pt-0">
      <Link
        href={`/posts/${encodeURIComponent(post.slug)}`}
        className="block transition-all duration-200 hover:translate-x-1"
      >
        {/* 近接: タイトルと日付をグループ化 */}
        <div className="mb-3">
          {/* ベストプラクティス: h2は1.5rem-1.75rem */}
          <h2 className="text-xl sm:text-2xl font-bold text-black dark:text-zinc-50 mb-2 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors leading-tight">
            {post.title}
          </h2>
          {/* 整列: 日付を左揃えで配置 - ベストプラクティス: 小さいテキストは0.875rem */}
          <time
            dateTime={dateTime}
            className="text-xs font-medium text-zinc-500 dark:text-zinc-500 uppercase tracking-wide"
          >
            {formattedDate}
          </time>
        </div>

        {/* 近接: 抜粋をタイトルに近づける - ベストプラクティス: 本文は1rem、大きい本文は1.125rem */}
        {post.excerpt && (
          <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400 line-clamp-2">
            {post.excerpt}
          </p>
        )}

        {/* コントラスト: 読み more リンクを追加 - ベストプラクティス: 小さいテキストは0.875rem */}
        <div className="mt-4 text-sm font-medium text-zinc-700 dark:text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity">
          続きを読む →
        </div>
      </Link>
    </article>
  );
}
