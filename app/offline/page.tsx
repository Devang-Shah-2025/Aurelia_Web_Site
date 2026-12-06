'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw, WifiOff, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function OfflinePage() {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    const checkOnline = () => {
      setIsOnline(navigator.onLine);
      if (navigator.onLine) {
        window.location.reload();
      }
    };

    checkOnline();
    window.addEventListener('online', checkOnline);
    window.addEventListener('offline', checkOnline);

    return () => {
      window.removeEventListener('online', checkOnline);
      window.removeEventListener('offline', checkOnline);
    };
  }, []);

  return (
    <html lang="en">
      <head>
        <title>Offline - AURELIA JEWELS</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#C9A24B" />
      </head>
      <body className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center max-w-md mx-auto space-y-8">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                <WifiOff className="w-12 h-12 text-primary" />
              </div>
              {isOnline && (
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
              )}
            </div>
            <div>
              <h1 className="font-display text-display-md text-foreground">
                You're Offline
              </h1>
              <p className="text-body-lg text-muted-foreground mt-2">
                It looks like you've lost your connection. Don't worry, your 
                jewellery wishes are safe with us.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className={cn(
                'btn-gold btn-lg w-full data-magnetic data-gold-shimmer',
                isOnline ? 'bg-emerald-600 hover:bg-emerald-700' : ''
              )}
              disabled={!isOnline}
            >
              <RefreshCw className={cn('w-5 h-5 mr-2', isOnline && 'animate-spin')} />
              {isOnline ? 'Reconnecting...' : 'Try Again'}
            </button>

            <p className="text-body-sm text-muted-foreground">
              We'll automatically reconnect when you're back online.
            </p>
          </div>

          <div className="pt-8 border-t border-border">
            <p className="text-caption text-muted-foreground mb-4">
              While you wait, explore our world:
            </p>
            <div className="grid grid-cols-3 gap-3 text-center">
              <Link href="/collections" className="p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
                <Sparkles className="w-6 h-6 mx-auto mb-2 text-primary" />
                <p className="text-body-sm font-medium">Collections</p>
              </Link>
              <Link href="/showroom" className="p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
                <Sparkles className="w-6 h-6 mx-auto mb-2 text-primary" />
                <p className="text-body-sm font-medium">3D Showroom</p>
              </Link>
              <Link href="/journal" className="p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
                <Sparkles className="w-6 h-6 mx-auto mb-2 text-primary" />
                <p className="text-body-sm font-medium">Journal</p>
              </Link>
            </div>
          </div>

          <div className="text-caption text-muted-foreground/50">
            AURELIA JEWELS - Timeless Elegance, Crafted Forever
          </div>
        </div>

        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.ready.then(registration => {
                  registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                      if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        console.log('New version available');
                      }
                    });
                  });
                });
              }

              // Listen for online/offline events
              window.addEventListener('online', () => {
                console.log('Back online');
                window.location.reload();
              });

              window.addEventListener('offline', () => {
                console.log('Gone offline');
              });
            `
          } />
      </body>
    </html>
  );
}