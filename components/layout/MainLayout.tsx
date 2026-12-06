'use client';

import { useEffect, useState } from 'react';
import { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { Preloader } from './Preloader';
import { CustomCursor } from './CustomCursor';
import { PageTransition } from './PageTransition';
import { useUIStore, useAuthStore } from '@/store';
import { usePathname } from 'next/navigation';

export function MainLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { isLoading, setLoading } = useUIStore();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Simulate preloader - in production this would track actual asset loading
    const timer = setTimeout(() => {
      setPreloaderDone(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // Check auth on route change
  useEffect(() => {
    if (!authLoading) {
      // Auth check happens via middleware and session
    }
  }, [pathname, authLoading]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-background" aria-hidden="true">
        <Preloader />
      </div>
    );
  }

  if (!preloaderDone) {
    return <Preloader onComplete={setPreloaderDone} />;
  }

  return (
    <div className="relative min-h-screen bg-background font-body antialiased">
      <PageTransition pathname={pathname}>
        {/* Custom Cursor - only on desktop */}
        <CustomCursor />

        {/* Preloader */}
        <Preloader />

        {/* Main Content */}
        <Navbar />
        <main id="main-content" className="pt-20 lg:pt-24 min-h-[calc(100vh-200px)]">
          {children}
        </main>
        <Footer />

        {/* Global UI Elements */}
        <div id="global-toast-portal" />
        <div id="global-modal-portal" />
      </PageTransition>
    </div>
  );
}