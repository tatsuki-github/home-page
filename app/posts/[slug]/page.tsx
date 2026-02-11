import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getPostBySlug, getAllPublishedPosts, getPreviousPost, getNextPost } from '@/lib/posts/repository';
import type { Metadata } from 'next';

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getAllPublishedPosts();
  return posts.map((post) => ({
    slug: encodeURIComponent(String(post.slug)),
  }));
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const decodedSlug = decodeURIComponent(slug);
    const post = await getPostBySlug(decodedSlug);
    return {
      title: post.title,
      description: post.excerpt || post.title,
    };
  } catch {
    return {
      title: '記事が見つかりません',
    };
  }
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  
  let post;
  try {
    post = await getPostBySlug(decodedSlug);
  } catch {
    notFound();
  }

  const previousPost = await getPreviousPost(decodedSlug, post.category);
  const nextPost = await getNextPost(decodedSlug, post.category);

  const categoryLabels: Record<string, string> = {
    training: 'ランスポット',
    article: '記事',
  };
  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 mt-5 mb-0">
      <main className="main w-full">
        <article className="main__article bg-[#f8faf9] mt-5 shadow-[2px_2px_4px_rgba(0,0,0,0.2)]">
          {/* タイトルセクション */}
          <div className="main__article--title p-4 md:p-6 lg:p-8">
            {post.category && (post.category === 'training' || post.category === 'article') && (
              <ul className="flex mb-3">
                <li className="mr-2">
                  <a
                    href={`/${post.category === 'training' ? 'runspot' : post.category}`}
                    className="text-xs md:text-sm px-2 py-2 bg-[#e6bb34] text-[#f8faf9] rounded min-h-[32px] md:min-h-[36px] inline-flex items-center"
                  >
                    {categoryLabels[post.category] || post.category}
                  </a>
                </li>
              </ul>
            )}
            <h1 className="mt-3 text-xl md:text-2xl lg:text-3xl font-bold">{post.title}</h1>
          </div>

          {/* サムネイル */}
          <div className="main__article--thumbnail text-center px-4 md:px-6 lg:px-8">
            <div style={{ aspectRatio: '1200/630', maxHeight: 630 }} className="w-full mx-auto overflow-hidden">
              {post.thumbnail ? (
                <Image
                  src={post.thumbnail}
                  alt={post.title}
                  width={1200}
                  height={630}
                  className="w-full h-full object-cover"
                  sizes="(max-width: 768px) 80vw, 80vw"
                  priority={false}
                />
              ) : (
                <Image
                  src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.jpg"
                  alt="FABPRO"
                  width={1200}
                  height={630}
                  className="w-full h-full object-cover"
                  sizes="(max-width: 768px) 80vw, 80vw"
                  priority={false}
                />
              )}
            </div>
          </div>

          {/* 記事内容 */}
          <div
            className="main__article--contents p-4 md:p-6 lg:p-8 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: post.htmlContent || '' }}
          />
        </article>

        {/* 前後記事ナビゲーション */}
        <div className="page-link w-full flex justify-around mt-5 py-8 md:py-10 px-4 md:px-5 bg-[#f8faf9] shadow-[2px_2px_4px_rgba(0,0,0,0.2)]">
          {previousPost ? (
            <Link
              href={`/posts/${encodeURIComponent(previousPost.slug)}`}
              className="text-[#423f36] font-bold text-sm md:text-base min-h-[44px] flex items-center"
            >
              前の記事へ
            </Link>
          ) : (
            <span className="text-[#423f36] text-sm md:text-base">前の記事へ</span>
          )}
          {nextPost ? (
            <Link
              href={`/posts/${encodeURIComponent(nextPost.slug)}`}
              className="text-[#423f36] font-bold text-sm md:text-base min-h-[44px] flex items-center"
            >
              次の記事へ
            </Link>
          ) : (
            <span className="text-[#423f36] text-sm md:text-base">次の記事へ</span>
          )}
        </div>
      </main>
    </div>
  );
}