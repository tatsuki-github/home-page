import { getPostsByCategory, searchPosts } from '@/lib/posts/repository';
import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '記事 | FABPRO',
  description: 'FABPROの記事一覧',
};

interface ArticleSection {
  tag: string;
  thumbnail: string;
  link: string;
  title: string;
}

const sections: ArticleSection[] = [
  {
    tag: 'クラブ紹介',
    thumbnail: 'https://fukuokarunning.blob.core.windows.net/images/club.jpg',
    link: '/club_introduce',
    title: 'クラブ紹介',
  },
  {
    tag: 'FABPROマラソン部',
    thumbnail: 'https://fukuokarunning.blob.core.windows.net/images/marathon.jpg',
    link: '/fabpro_marathon',
    title: 'FABPROマラソン',
  },
  {
    tag: 'まきしの部屋',
    thumbnail: 'https://fukuokarunning.blob.core.windows.net/images/article.webp',
    link: '/makishi_room',
    title: 'まきしの部屋',
  },
];

export default async function ArticlePage() {
  const allPosts = await getPostsByCategory('article');

  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-center flex-col md:flex-row">
      <main className="main w-full">
        {sections.map((section) => {
          // タグでフィルタリング
          const sectionPosts = allPosts
            .filter((post) => post.tags?.includes(section.tag))
            .slice(0, 3);

          if (sectionPosts.length === 0) {
            return null;
          }

          return (
            <section
              key={section.tag}
              className="main__articlecontents w-full flex flex-wrap justify-center mb-10 md:mb-16 lg:mb-20 gap-0"
            >
              <article className="w-full md:w-1/2 h-auto p-4 md:p-6 shadow-[2px_2px_4px_rgba(0,0,0,0.2)] bg-[var(--color-white)] overflow-hidden">
                <Link href={section.link} className="block w-full h-auto group">
                  <div
                    className="w-full bg-cover bg-center relative before:content-[''] before:block before:pt-[75%] group-hover:scale-110 transition-transform duration-500"
                    style={{ backgroundImage: `url(${section.thumbnail})` }}
                  />
                </Link>
              </article>
              <article className="w-full md:w-1/2 h-auto p-4 md:p-6 shadow-[2px_2px_4px_rgba(0,0,0,0.2)] bg-[var(--color-white)] overflow-hidden">
                {sectionPosts.map((post) => (
                  <Link key={post.slug} href={`/posts/${encodeURIComponent(post.slug)}`}>
                    <div className="main__articlecontents--overview flex justify-center items-center py-3">
                      <Image
                        src={post.thumbnail || 'https://fukuokarunning.blob.core.windows.net/images/noimage.webp'}
                        alt={post.title}
                        width={120}
                        height={120}
                        className="w-[50%] h-[120px] md:w-[30%] md:h-[30%] object-cover"
                        sizes="(max-width: 768px) 50vw, 30vw"
                      />
                      <div className="detail w-[50%] md:w-[66%] pl-3 pt-0 pb-0 md:p-4">
                        <p className="text-xs md:text-sm mb-2">
                          {format(new Date(post.date), 'yyyy-MM-dd')}
                        </p>
                        <h3 className="text-lg md:text-xl leading-relaxed">{post.title}</h3>
                      </div>
                    </div>
                  </Link>
                ))}
              </article>
            </section>
          );
        })}
      </main>
    </div>
  );
}