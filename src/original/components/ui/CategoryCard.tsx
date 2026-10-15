import Link from '@original/compat/Link';
import Image from '@original/compat/Image';

interface CategoryCardProps {
  href: string;
  image: string;
  alt: string;
  /** 表示ラベル — 省略時は alt にフォールバック */
  label?: string;
}

export function CategoryCard({ href, image, alt, label }: CategoryCardProps) {
  return (
    <article
      className="card-shadow-lift w-full h-auto rounded-xl overflow-hidden border-t-[3px] border-[var(--green-500)] hover:-translate-y-1.5 transition-all duration-300 ease-out"
    >
      <Link href={href} className="block w-full h-auto group">
        <div className="relative w-full before:content-[''] before:block before:pt-[75%] overflow-hidden">
          <Image
            src={image}
            alt={alt}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized
          />
          {/* UGC画像のエッジブリード防止 — inset shadow */}
          <div className="absolute inset-0 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] z-[5]" />
          {/* グラデーションオーバーレイ — 下部テキスト可読性確保 */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent z-10" />
          <div className="absolute bottom-0 left-0 w-full p-4 md:p-6 z-20">
            <span
              className="text-white text-lg md:text-xl font-bold tracking-wide"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.4)' }}
            >{label ?? alt}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}