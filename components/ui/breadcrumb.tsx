'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbProps {
  items: Array<{
    label: string;
    href?: string;
    current?: boolean;
  }>;
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav className={cn('breadcrumb flex items-center gap-2 text-body-sm text-muted-foreground', className)} aria-label="Breadcrumb">
      <ol className="flex items-center gap-2">
        {items.map((item, index) => (
          <li key={item.label} className="breadcrumb-item flex items-center gap-2">
            {index > 0 && (
              <span className="breadcrumb-separator text-muted-foreground/50" aria-hidden="true">
                <ChevronRight className="w-4 h-4" />
              </span>
            )}
            {item.href && !item.current ? (
              <Link href={item.href} className="breadcrumb-link transition-colors hover:text-primary">
                {item.label}
              </Link>
            ) : (
              <span className={cn('breadcrumb-current', item.current && 'font-medium text-foreground')}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

import Link from 'next/link';

export default Breadcrumb;