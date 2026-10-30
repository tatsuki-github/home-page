import Link from '@original/compat/Link';
import Image from '@original/compat/Image';

interface CategoryCardProps {
  href: string;
  /** 省略時は写真なしのブランドカラーのタイルになる */
  image?: string;
  alt: string;
  /** 表示ラベル — 省略時は alt にフォールバック */
  label?: string;
  /** タイル上の英字ラベル */
  en?: string;
  tone?: 'olive' | 'ink' | 'orange';
}

const toneStyles = {
  olive: 'bg-[var(--green-600)] text-[var(--neutral-50)]',
  ink: 'bg-[var(--ink)] text-[var(--neutral-50)]',
  orange: 'bg-[var(--mustard-500)] text-[var(--ink)]',
} as const;

export function CategoryCard({ href, image, alt, label, en, tone = 'olive' }: CategoryCardProps) {
  return (
    <article className="card-shadow-lift w-full h-full overflow-hidden border-2 border-[var(--ink)] border-t-[10px] border-t-[var(--green-600)] hover:-translate-y-1 transition-all duration-300 ease-out">
      <Link href={href} className="block w-full h-full group">
        {image ? (
          <div className="relative w-full aspect-[16/10] overflow-hidden">
            <Image
              src={image}
              alt={alt}
              fill
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 50vw"
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--ink)]/80 via-[var(--ink)]/20 to-transparent z-10" />
            <div className="absolute bottom-0 left-0 w-full p-4 md:p-6 z-20">
              {en && <span className="stencil-label block text-xs text-[var(--neutral-200)]">{en}</span>}
              <span className="font-[family-name:var(--font-display)] text-[var(--neutral-50)] text-xl md:text-2xl font-extrabold">{label ?? alt}</span>
            </div>
          </div>
        ) : (
          <div className={`relative h-full min-h-[110px] md:min-h-[150px] flex flex-col justify-end p-4 md:p-6 ${toneStyles[tone]}`}>
            {en && <span className="stencil-label block text-xs">{en}</span>}
            <span className="font-[family-name:var(--font-display)] text-xl md:text-2xl font-extrabold">{label ?? alt}</span>
            <span className="absolute top-4 right-4 md:right-6 text-xl transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
          </div>
        )}
      </Link>
    </article>
  );
}
