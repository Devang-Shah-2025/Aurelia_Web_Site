import * as React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'gold' | 'emerald' | 'rose';
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        {
          'bg-primary/10 text-primary': variant === 'default',
          'bg-secondary text-secondary-foreground': variant === 'secondary',
          'bg-destructive/10 text-destructive border border-destructive/20': variant === 'destructive',
          'border border-border bg-transparent': variant === 'outline',
          'bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 text-onyx-900': variant === 'gold',
          'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300': variant === 'emerald',
          'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300': variant === 'rose',
        },
        className
      )}
      {...props}
    />
  );
}

export { Badge };