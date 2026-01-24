import Link from 'next/link';
import Image from 'next/image';

interface CategoryCardProps {
  href: string;
  image: string;
  alt: string;
}

export function CategoryCard({ href, image, alt }: CategoryCardProps) {
  return (
    <article className="w-full md:w-[48%] h-auto mb-4 md:mb-4 shadow-[2px_2px_4px_rgba(0,0,0,0.2)] bg-[var(--color-white)] overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-300 ease-out">
      <Link href={href} className="block w-full h-auto group">
        <div className="relative w-full before:content-[''] before:block before:pt-[75%] overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-300 ease-out"
            style={{ backgroundImage: `url(${image})` }}
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 ease-out z-10" />
        </div>
      </Link>
    </article>
  );
}