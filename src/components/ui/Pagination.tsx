import {ChevronLeft, ChevronRight} from 'lucide-react';

interface PaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (next: number) => void;
}

export function Pagination({page, pageSize, totalItems, onPageChange}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e0e6ed] px-4 py-3 text-xs text-slate-600 dark:border-[#1b2e4b] dark:text-slate-400">
      <div className="tabular-nums">
        Showing <span className="font-semibold text-[#0e1726] dark:text-white">{start}</span> to{' '}
        <span className="font-semibold text-[#0e1726] dark:text-white">{end}</span> of{' '}
        <span className="font-semibold text-[#0e1726] dark:text-white">{totalItems}</span> entries
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-md border border-[#e0e6ed] px-2.5 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>
        <span className="px-2 tabular-nums font-medium text-[#0e1726] dark:text-white">
          Page {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-md border border-[#e0e6ed] px-2.5 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-40 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
