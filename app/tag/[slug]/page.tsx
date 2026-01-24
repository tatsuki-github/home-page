import { getAllTags, getPostsByTags } from '@/lib/posts/repository';
import { PostCardCategory } from '@/components/ui/PostCardCategory';
import type { Metadata } from 'next';

export async function generateStaticParams() {
  const tags = await getAllTags();
  return tags.map((tag) => ({
    slug: encodeURIComponent(tag),
  }));
}

interface TagPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tagName = decodeURIComponent(slug);
  
  return {
    title: `${tagName} | FABPRO`,
    description: `${tagName}の記事一覧`,
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const { slug } = await params;
  const tagName = decodeURIComponent(slug);
  
  const posts = await getPostsByTags([tagName]);
  
  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-between flex-col md:flex-row">
      <main className="main w-full md:w-auto">
        <h2 className="main__title text-xl md:text-2xl lg:text-3xl mb-6">{tagName}</h2>
        
        {posts.length > 0 ? (
          <section className="main__contents w-full flex flex-wrap gap-4 md:gap-6">
            {posts.map((post) => (
              <PostCardCategory key={post.slug} post={post} />
            ))}
          </section>
        ) : (
          <p className="text-center py-10">記事がありません</p>
        )}
      </main>
    </div>
  );
}
