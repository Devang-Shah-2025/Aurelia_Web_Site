'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

const ToastProvider = React.createContext<{
  toasts: Toast[];
  addToast: (toast: Toast) => void;
  removeToast: (id: string) => void;
} | null>(null);

export function useToast() {
  const context = React.useContext(ToastProvider);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

interface Toast {
  id: string;
  title: string;
  message: string;
  className?: string;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const addToast = React.useCallback((toast: Toast) => {
    setToasts((prev) => [...prev, toast]);
  }, []);

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastProvider.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </ToastProvider.Provider>
  );
}

interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  message?: string;
}

export function Toast({ className, ...props }: ToastProps) {
  return (
    <div
      className={cn(
        'toast-gold rounded-lg border border-primary-700/50 bg-onyx-900/95 text-ivory-100 shadow-elevation-5 p-4',
        className
      )}
      {...props}
    />
  );
}

export function ToastTitle({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('font-medium text-foreground', className)} {...props}>
      {children}
    </div>
  );
}

export function ToastDescription({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('text-muted-foreground text-sm', className)} {...props}>
      {children}
    </div>
  );
}

export function ToastClose({ className, onClick, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        'btn-ghost btn-icon p-1 text-muted-foreground hover:text-foreground transition-colors',
        className
      )}
      onClick={onClick}
      {...props}
    >
      <X className="w-4 h-4" />
    </button>
  );
}

export function ToastViewport({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'fixed bottom-0 right-0 z-[100] flex flex-col gap-2 p-4 pointer-events-none',
        className
      )}
      {...props}
    />
  );
}