import Image from '@original/compat/Image';
import Link from '@original/compat/Link';
import type { PostMetadata } from '@original/types/post';
import { getDefaultNoImageUrl, getPublicImageUrl } from '@original/lib/assets';

interface PostCardProps {
  post: PostMetadata;
  /** タイトルを2行でクランプするか（デフォルト: true） */
  clampTitle?: boolean;
}

export function PostCardCategory({ post, clampTitle = true }: PostCardProps) {
  const thumbnail = post.thumbnail || getDefaultNoImageUrl();

  return (
    <article
      className="w-full h-full bg-[var(--neutral-50)] overflow-hidden border-2 border-[var(--ink)] border-t-[8px] border-t-[var(--green-600)] hover:-translate-y-1 transition-all duration-300 ease-out hover:shadow-[var(--shadow-lg)]"
      style={{ boxShadow: 'var(--shadow-md)' }}
    >
      <Link href={`/posts/${encodeURIComponent(post.slug)}`} className="block w-full h-auto group">
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: '1200/630', maxHeight: 630 }}>
          <Image
            src={thumbnail}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, 32vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 ease-out z-10" />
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
        <div className="p-5">
          {/* Primary: タイトル */}
          <h3 className={`text-lg font-semibold text-[var(--neutral-900)] mb-2 group-hover:text-[var(--mustard-700)] transition-colors duration-300${clampTitle ? ' line-clamp-2' : ''}`}>
            {post.title}
          </h3>
          {/* Secondary: 抜粋 */}
          {post.excerpt && (
            <p className="text-sm text-[var(--neutral-500)] line-clamp-2 leading-relaxed">{post.excerpt}</p>
          )}
        </div>
      </Link>
    </article>
  );
}