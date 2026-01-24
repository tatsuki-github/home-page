import Link from 'next/link';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
}

export function Pagination({ currentPage, totalPages, baseUrl }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="pagination flex justify-center my-8">
      <ul className="flex">
        {pages.map((page) => (
          <li
            key={page}
            className={`w-10 h-10 text-center m-2 rounded ${
              page === currentPage ? 'bg-[var(--color-gray)]' : 'bg-[var(--color-mustard)]'
            }`}
          >
            {page === currentPage ? (
              <span className="w-full h-full flex flex-col justify-center text-[var(--color-darkgray)]">
                {page}
              </span>
            ) : (
              <Link
                href={`${baseUrl}${page > 1 ? `?page=${page}` : ''}`}
                className="w-full h-full flex flex-col justify-center text-[var(--color-darkgray)]"
              >
                {page}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}