'use client';

import { useEffect, useState } from 'react';
import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from '@/components/ui/toast';
import { useUIStore } from '@/store';

export function Toaster() {
  const { toastQueue, removeToast } = useUIStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <ToastProvider>
      {toastQueue.map((toast) => (
        <Toast key={toast.id} className={toast.className}>
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <ToastTitle className="font-medium text-foreground">
                {toast.title}
              </ToastTitle>
              <ToastDescription className="text-muted-foreground text-sm mt-1">
                {toast.message}
              </ToastDescription>
            </div>
            <ToastClose onClick={() => removeToast(toast.id)} />
          </div>
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}