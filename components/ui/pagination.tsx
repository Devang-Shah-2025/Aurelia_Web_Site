'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
  showFirstLast?: boolean;
  maxVisiblePages?: number;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
  showFirstLast = true,
  maxVisiblePages = 5,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = getVisiblePages(currentPage, totalPages, maxVisiblePages);

  return (
    <nav className={cn('pagination flex items-center justify-center gap-1', className)} aria-label="Pagination">
      {showFirstLast && (
        <button
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className="pagination-item flex h-10 w-10 items-center justify-center rounded-lg text-body-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
          aria-label="First page"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}

      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="pagination-item flex h-10 w-10 items-center justify-center rounded-lg text-body-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
        aria-label="Previous page"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {pages.map((page, index) => (
        page === 'ellipsis' ? (
          <span key={`ellipsis-${index}`} className="pagination-ellipsis flex h-10 w-10 items-center justify-center text-muted-foreground">
            ...
          </span>
        ) : (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={cn(
              'pagination-item flex h-10 w-10 items-center justify-center rounded-lg text-body-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground',
              page === currentPage && 'pagination-item-active bg-primary text-primary-foreground'
            )}
            aria-label={`Page ${page}`}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </button>
        )
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="pagination-item flex h-10 w-10 items-center justify-center rounded-lg text-body-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
        aria-label="Next page"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {showFirstLast && (
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className="pagination-item flex h-10 w-10 items-center justify-center rounded-lg text-body-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-30"
          aria-label="Last page"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </nav>
  );
}

function getVisiblePages(currentPage: number, totalPages: number, maxVisible: number): (number | 'ellipsis')[] {
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const half = Math.floor(maxVisible / 2);
  let start = Math.max(1, currentPage - half);
  let end = Math.min(totalPages, start + maxVisible - 1);

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  const pages: (number | 'ellipsis')[] = [];

  if (start > 1) {
    pages.push(1);
    if (start > 2) pages.push('ellipsis');
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (end < totalPages) {
    if (end < totalPages - 1) pages.push('ellipsis');
    pages.push(totalPages);
  }

  return pages;
}

export default Pagination;