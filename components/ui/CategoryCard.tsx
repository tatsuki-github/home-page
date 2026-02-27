import Link from 'next/link';
import Image from 'next/image';

interface CategoryCardProps {
  href: string;
  image: string;
  alt: string;
}

export function CategoryCard({ href, image, alt }: CategoryCardProps) {
  return (
    <article className="w-full md:w-[48%] h-auto rounded-lg overflow-hidden border-t-4 border-[var(--green-500)] hover:-translate-y-1 transition-all duration-300 ease-out" style={{ boxShadow: 'var(--shadow-md)' }}>
      <Link href={href} className="block w-full h-auto group">
        <div className="relative w-full before:content-[''] before:block before:pt-[75%] overflow-hidden">
          <Image
            src={image}
            alt={alt}
            fill
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 48vw"
            unoptimized
          />
          {/* 半透明オーバーレイ + ラベル */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent z-10" />
          <div className="absolute bottom-0 left-0 w-full p-4 md:p-6 z-20">
            <span
              className="text-white text-lg md:text-xl font-bold"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.4)' }}
            >{alt}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}