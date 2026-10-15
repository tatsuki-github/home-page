import Link from '@original/compat/Link';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
}

export function Pagination({ currentPage, totalPages, baseUrl }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  // ページ番号の省略表示ロジック: 1 ... [current-1] [current] [current+1] ... last
  const getVisiblePages = (): (number | 'ellipsis-start' | 'ellipsis-end')[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | 'ellipsis-start' | 'ellipsis-end')[] = [];
    pages.push(1);

    if (currentPage > 3) {
      pages.push('ellipsis-start');
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push('ellipsis-end');
    }

    if (!pages.includes(totalPages)) {
      pages.push(totalPages);
    }

    return pages;
  };

  const visiblePages = getVisiblePages();

  return (
    <nav className="flex justify-center my-8 md:my-12" aria-label="ページネーション">
      <ul className="flex items-center gap-2">
        {/* 前へ */}
        {currentPage > 1 && (
          <li>
            <Link
              href={`${baseUrl}${currentPage - 1 > 1 ? `?page=${currentPage - 1}` : ''}`}
              className="w-11 h-11 flex items-center justify-center rounded-lg border-2 border-[var(--neutral-300)] text-[var(--neutral-600)] hover:bg-[var(--neutral-100)] hover:border-[var(--neutral-400)] transition-all duration-200 text-sm font-medium"
              aria-label="前のページ"
            >
              ←
            </Link>
          </li>
        )}

        {visiblePages.map((page, index) => (
          <li key={typeof page === 'number' ? page : `${page}-${index}`}>
            {typeof page !== 'number' ? (
              <span
                className="w-11 h-11 flex items-center justify-center text-[var(--neutral-400)] text-sm"
                aria-hidden="true"
              >
                …
              </span>
            ) : page === currentPage ? (
              <span
                className="w-11 h-11 flex items-center justify-center rounded-lg bg-[var(--green-600)] text-white font-bold text-sm"
                aria-current="page"
                aria-label={`ページ ${page}（現在のページ）`}
              >
                {page}
              </span>
            ) : (
              <Link
                href={`${baseUrl}${page > 1 ? `?page=${page}` : ''}`}
                className="w-11 h-11 flex items-center justify-center rounded-lg border-2 border-[var(--neutral-300)] text-[var(--neutral-600)] hover:bg-[var(--green-50)] hover:border-[var(--green-400)] hover:text-[var(--green-700)] transition-all duration-200 text-sm font-medium"
                aria-label={`ページ ${page}`}
              >
                {page}
              </Link>
            )}
          </li>
        ))}

        {/* 次へ */}
        {currentPage < totalPages && (
          <li>
            <Link
              href={`${baseUrl}?page=${currentPage + 1}`}
              className="w-11 h-11 flex items-center justify-center rounded-lg border-2 border-[var(--neutral-300)] text-[var(--neutral-600)] hover:bg-[var(--neutral-100)] hover:border-[var(--neutral-400)] transition-all duration-200 text-sm font-medium"
              aria-label="次のページ"
            >
              →
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}