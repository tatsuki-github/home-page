import Image from 'next/image';
import Link from 'next/link';
import { PostMetadata } from '@/types/post';

interface PostCardArticleProps {
  post: PostMetadata;
}

export function PostCardArticle({ post }: PostCardArticleProps) {
  const thumbnail = post.thumbnail || 'https://fukuokarunning.blob.core.windows.net/images/noimage.webp';
  
  return (
    <article className="w-full md:w-[32%] h-auto mb-5 md:mb-5 shadow-[2px_2px_4px_rgba(0,0,0,0.2)] bg-[#f8faf9] overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-300 ease-out">
          <Link href={`/posts/${encodeURIComponent(post.slug)}`} className="block w-full h-auto group">
        {post.hasAsukiSticker ? (
          <div className="sticker relative w-full">
            <div
              className="relative w-full overflow-hidden"
              style={{ aspectRatio: '1200/630', maxHeight: 630 }}
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-all duration-300 ease-out"
                style={{ backgroundImage: `url(${thumbnail})` }}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 ease-out z-10" />
              <Image
                src="https://fukuokarunning.blob.core.windows.net/images/asuoshi.webp"
                alt="asuki"
                width={80}
                height={80}
                className="absolute bottom-0 right-0 w-20 h-auto z-[15]"
              />
            </div>
          </div>
        ) : (
          <div
            className="relative w-full overflow-hidden"
            style={{ aspectRatio: '1200/630', maxHeight: 630 }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-all duration-300 ease-out"
              style={{ backgroundImage: `url(${thumbnail})` }}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 ease-out z-10" />
          </div>
        )}
        <div className="detail p-6 text-[#423f36] bg-[#f8faf9]">
          <h3 className="text-xl md:text-xl mb-3 group-hover:text-[var(--color-green)] transition-colors duration-300">{post.title}</h3>
          {post.excerpt && (
            <p className="text-base md:text-base leading-relaxed">{post.excerpt}</p>
          )}
        </div>
      </Link>
    </article>
  );
}
