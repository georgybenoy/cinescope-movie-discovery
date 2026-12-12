import { ChevronLeft, ChevronRight } from 'lucide-react';

function buildPageRange(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('ellipsis-left');
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (end < total - 1) pages.push('ellipsis-right');
  pages.push(total);

  return pages;
}

export default function Pagination({ currentPage, totalPages, totalResults, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = buildPageRange(currentPage, totalPages);

  return (
    <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/8 pt-6 sm:flex-row">
      <p className="text-sm text-zinc-400">
        Page <span className="font-semibold text-zinc-200">{currentPage}</span> of{' '}
        <span className="font-semibold text-zinc-200">{totalPages}</span>
        {totalResults ? (
          <span className="text-zinc-500"> ({totalResults.toLocaleString()} results)</span>
        ) : null}
      </p>

      <nav className="flex items-center gap-1.5" aria-label="Pagination">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/10 bg-[#121318] px-3 text-sm font-medium text-zinc-200 transition-colors hover:border-amber-400/40 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {pages.map((item) => {
          if (typeof item === 'string') {
            return (
              <span key={item} className="px-2 text-sm text-zinc-500" aria-hidden="true">
                ...
              </span>
            );
          }

          const active = item === currentPage;
          return (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={active ? 'page' : undefined}
              className={`h-9 min-w-9 rounded-xl px-3 text-sm font-semibold transition-all ${
                active
                  ? 'bg-amber-400 text-zinc-950 shadow-sm shadow-amber-500/20'
                  : 'border border-white/10 bg-[#121318] text-zinc-300 hover:border-amber-400/40 hover:text-amber-300'
              }`}
            >
              {item}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/10 bg-[#121318] px-3 text-sm font-medium text-zinc-200 transition-colors hover:border-amber-400/40 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
