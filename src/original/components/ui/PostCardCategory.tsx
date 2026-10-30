import Image from '@original/compat/Image';
import Link from '@original/compat/Link';
import type { PostMetadata } from '@original/types/post';
import { getDefaultNoImageUrl, getPublicImageUrl } from '@original/lib/assets';
import { formatDate, normalizeDateTime } from '@original/lib/utils/date';

interface PostCardProps {
  post: PostMetadata;
  /** タイトルを2行でクランプするか（デフォルト: true） */
  clampTitle?: boolean;
}

export function PostCardCategory({ post, clampTitle = true }: PostCardProps) {
  const thumbnail = post.thumbnail || getDefaultNoImageUrl();
  const dateTime = normalizeDateTime(post.date);

  return (
    <article className="w-full h-full">
      <Link href={`/posts/${encodeURIComponent(post.slug)}`} className="block w-full h-auto group">
        <div className="relative w-full overflow-hidden bg-[var(--neutral-200)]" style={{ aspectRatio: '1200/630' }}>
          <Image
            src={thumbnail}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 32vw"
            className="object-cover"
          />
          {post.hasAsukiSticker && (
            <Image
              src={getPublicImageUrl('asuoshi.webp')}
              alt="asuki"
              width={80}
              height={80}
              className="absolute bottom-0 right-0 w-20 h-auto z-[15]"
            />
          )}
        </div>
        <div className="pt-3">
          <time dateTime={dateTime} className="block text-xs text-[var(--neutral-400)] mb-1">{formatDate(dateTime)}</time>
          <h3 className={`text-base font-bold text-[var(--neutral-900)] mb-0 group-hover:underline underline-offset-4${clampTitle ? ' line-clamp-2' : ''}`}>
            {post.title}
          </h3>
        </div>
      </Link>
    </article>
  );
}
