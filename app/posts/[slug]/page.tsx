import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getPostBySlug, getAllPublishedPosts, getPreviousPost, getNextPost } from '@/lib/posts/repository';
import { getPublicImageUrl } from '@/lib/assets';
import { Breadcrumbs, type BreadcrumbItem } from '@/components/ui/Breadcrumbs';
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

  // パンくずリスト — カテゴリに応じた階層構造
  const breadcrumbItems: BreadcrumbItem[] = [{ label: 'ホーム', href: '/' }];
  switch (post.category) {
    case 'article':
      breadcrumbItems.push({ label: 'ブログ', href: '/article' });
      break;
    case 'training':
      breadcrumbItems.push({ label: 'ランスポット情報', href: '/runspot' });
      break;
    case 'stadium':
      breadcrumbItems.push({ label: 'ランスポット情報', href: '/runspot' });
      breadcrumbItems.push({ label: '陸上競技場', href: '/runspot/stadium' });
      break;
    case 'race':
      breadcrumbItems.push({ label: '大会情報', href: '/race' });
      break;
  }
  breadcrumbItems.push({ label: post.title });

  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 pt-8 md:pt-12 mb-0">
      <main className="main w-full">
        <Breadcrumbs items={breadcrumbItems} />
        <article className="main__article bg-[var(--neutral-50)] rounded-lg overflow-hidden" style={{ boxShadow: 'var(--shadow-md)' }}>
          {/* タイトルセクション */}
          <div className="main__article--title p-4 md:p-6 lg:p-8">
            {post.category && (post.category === 'training' || post.category === 'article') && (
              <ul className="flex mb-3">
                <li className="mr-2">
                  <a
                    href={`/${post.category === 'training' ? 'runspot' : post.category}`}
                    className="text-xs md:text-sm px-3 py-1 bg-[var(--mustard-500)] text-white rounded-md min-h-[32px] md:min-h-[36px] inline-flex items-center font-medium"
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
                  src={getPublicImageUrl('fab_logo.jpg')}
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
            className="main__article--contents max-w-3xl mx-auto p-4 md:p-6 lg:p-8 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: post.htmlContent || '' }}
          />
        </article>

        {/* 前後記事ナビゲーション */}
        <div className="page-link w-full flex justify-around mt-6 py-8 md:py-12 px-4 md:px-6 bg-[var(--neutral-50)] rounded-lg" style={{ boxShadow: 'var(--shadow-md)' }}>
          {previousPost ? (
            <Link
              href={`/posts/${encodeURIComponent(previousPost.slug)}`}
              className="text-[var(--green-600)] font-bold text-sm md:text-base min-h-[44px] flex items-center hover:text-[var(--green-700)] transition-colors"
            >
              ← 前の記事へ
            </Link>
          ) : (
            <span className="text-[var(--neutral-300)] text-sm md:text-base min-h-[44px] flex items-center cursor-default" aria-disabled="true">← 前の記事へ</span>
          )}
          {nextPost ? (
            <Link
              href={`/posts/${encodeURIComponent(nextPost.slug)}`}
              className="text-[var(--green-600)] font-bold text-sm md:text-base min-h-[44px] flex items-center hover:text-[var(--green-700)] transition-colors"
            >
              次の記事へ →
            </Link>
          ) : (
            <span className="text-[var(--neutral-300)] text-sm md:text-base min-h-[44px] flex items-center cursor-default" aria-disabled="true">次の記事へ →</span>
          )}
        </div>
      </main>
    </div>
  );
}