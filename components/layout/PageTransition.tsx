'use client';

import { useEffect, useState, useRef } from 'react';
import { createScope, animate, createTimeline, utils } from 'animejs';
import { cn } from '@/lib/utils';

interface PageTransitionProps {
  children: React.ReactNode;
  pathname: string;
  transitionType?: 'fade' | 'slide-up' | 'slide-down' | 'slide-left' | 'slide-right' | 'gold-wipe' | 'curtain';
  duration?: number;
  easing?: string;
}

export function PageTransition({
  children,
  pathname,
  transitionType = 'gold-wipe',
  duration = 600,
  easing = 'easeInOutExpo',
}: PageTransitionProps) {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [previousPath, setPreviousPath] = useState(pathname);
  const [transitionDirection, setTransitionDirection] = useState<'enter' | 'exit'>('enter');
  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const scopeRef = useRef<ReturnType<typeof createScope> | null>(null);

  // Reduced motion support
  const prefersReducedMotion = typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Initialize scope
  useEffect(() => {
    scopeRef.current = createScope();
    return () => scopeRef.current?.revert();
  }, []);

  // Handle route change
  useEffect(() => {
    if (prefersReducedMotion) {
      setPreviousPath(pathname);
      return;
    }

    if (pathname !== previousPath) {
      // Exit animation
      setTransitionDirection('exit');
      setIsTransitioning(true);

      const exitTl = scopeRef.current?.wrap(createTimeline({
        easing,
        duration: duration * 0.6,
      }));

      exitTl?.add({
        targets: containerRef.current,
        opacity: [1, 0],
        translateY: transitionType.includes('slide') ? (transitionType.includes('up') ? -30 : 30) : 0,
        translateX: transitionType.includes('left') ? -30 : transitionType.includes('right') ? 30 : 0,
        scale: transitionType === 'fade' ? 0.98 : 1,
        filter: 'blur(4px)',
      });

      // Gold wipe or curtain
      if (transitionType === 'gold-wipe' || transitionType === 'curtain') {
        exitTl?.add({
          targets: overlayRef.current,
          scaleY: [0, 1],
          transformOrigin: transitionDirection === 'exit' ? 'top' : 'bottom',
          duration: duration * 0.6,
          easing: 'easeInOutExpo',
        }, 0);
      }

      exitTl?.finished.then(() => {
        // Switch content
        setPreviousPath(pathname);
        setTransitionDirection('enter');

        // Enter animation
        const enterTl = scopeRef.current?.wrap(createTimeline({
          easing,
          duration: duration * 0.8,
        }));

        enterTl?.add({
          targets: containerRef.current,
          opacity: [0, 1],
          translateY: transitionType.includes('slide') ? (transitionType.includes('up') ? 30 : -30) : 0,
          translateX: transitionType.includes('left') ? 30 : transitionType.includes('right') ? -30 : 0,
          scale: [0.98, 1],
          filter: ['blur(4px)', 'blur(0px)'],
        });

        // Reverse gold wipe/curtain
        if (transitionType === 'gold-wipe' || transitionType === 'curtain') {
          enterTl?.add({
            targets: overlayRef.current,
            scaleY: [1, 0],
            transformOrigin: 'bottom',
            duration: duration * 0.6,
            easing: 'easeInOutExpo',
          }, 0);
        }

        enterTl?.finished.then(() => {
          setIsTransitioning(false);
        });
      });
    }
  }, [pathname, previousPath, transitionType, duration, easing, prefersReducedMotion]);

  // Simple transition for reduced motion
  useEffect(() => {
    if (prefersReducedMotion) {
      const handleRouteChange = () => {
        document.body.style.opacity = '0';
        requestAnimationFrame(() => {
          document.body.style.transition = 'opacity 150ms ease-out';
          document.body.style.opacity = '1';
        });
      };
      handleRouteChange();
    }
  }, [pathname, prefersReducedMotion]);

  return (
    <div className="relative w-full min-h-screen" style={{ isolation: 'isolate' }}>
      {/* Transition Overlay */}
      <div
        ref={overlayRef}
        className={cn(
          'fixed inset-0 z-50 pointer-events-none',
          transitionType === 'gold-wipe' && 'bg-gradient-to-b from-primary-700 via-primary-400 to-primary-200',
          transitionType === 'curtain' && 'bg-onyx-900 dark:bg-onyx-900',
        )}
        style={{
          transformOrigin: transitionDirection === 'enter' ? 'bottom' : 'top',
          transform: 'scaleY(0)',
        }}
        aria-hidden="true"
      />

      {/* Content Container */}
      <div
        ref={containerRef}
        className={cn(
          'relative w-full min-h-screen',
          isTransitioning && 'pointer-events-none'
        )}
        style={{
          willChange: 'transform, opacity, filter',
        }}
      >
        {children}
      </div>

      {/* Progress indicator for slow transitions */}
      {isTransitioning && !prefersReducedMotion && (
        <div
          className="fixed top-0 left-0 right-0 h-1 z-[100] bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200"
          style={{
            transformOrigin: 'left',
            transform: 'scaleX(0)',
            animation: `progress-bar ${duration}ms ${easing} forwards`,
          }}
          aria-hidden="true"
        />
      )}

      <style jsx>{`
        @keyframes progress-bar {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
    </div>
  );
}

// Hook for components to trigger transitions manually
export function usePageTransition() {
  const scopeRef = useRef<ReturnType<typeof createScope> | null>(null);

  useEffect(() => {
    scopeRef.current = createScope();
    return () => scopeRef.current?.revert();
  }, []);

  const transition = async (options: {
    type?: 'fade' | 'slide' | 'wipe' | 'gold-wipe';
    direction?: 'in' | 'out';
    duration?: number;
    easing?: string;
    onComplete?: () => void;
  } = {}) => {
    const {
      type = 'gold-wipe',
      direction = 'in',
      duration = 500,
      easing = 'easeInOutExpo',
      onComplete,
    } = options;

    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-50 pointer-events-none';
    overlay.style.cssText = `
      background: linear-gradient(to bottom, hsl(var(--primary-700)), hsl(var(--primary-400)), hsl(var(--primary-200)));
      transform-origin: ${direction === 'in' ? 'bottom' : 'top'};
      transform: scaleY(${direction === 'in' ? 1 : 0});
    `;
    document.body.appendChild(overlay);

    const tl = scopeRef.current?.wrap(animate(overlay, {
      scaleY: direction === 'in' ? [1, 0] : [0, 1],
      duration,
      easing,
      transformOrigin: direction === 'in' ? 'bottom' : 'top',
    }));

    await tl?.finished;
    overlay.remove();
    onComplete?.();
  };

  return { transition };
}

// HOC for page-level transitions
export function withPageTransition<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  transitionOptions: Parameters<typeof PageTransition>[0] = {}
) {
  return function WithPageTransition(props: P) {
    return (
      <PageTransition {...transitionOptions}>
        <WrappedComponent {...props} />
      </PageTransition>
    );
  };
}

// Transition variants for different page types
export const pageTransitions = {
  // Default gold wipe
  default: {
    transitionType: 'gold-wipe' as const,
    duration: 600,
    easing: 'easeInOutExpo',
  },

  // Fast fade for similar pages
  fade: {
    transitionType: 'fade' as const,
    duration: 300,
    easing: 'easeOutCubic',
  },

  // Slide for hierarchical navigation
  slideUp: {
    transitionType: 'slide-up' as const,
    duration: 500,
    easing: 'easeOutExpo',
  },

  slideDown: {
    transitionType: 'slide-down' as const,
    duration: 500,
    easing: 'easeOutExpo',
  },

  // Curtain for major section changes
  curtain: {
    transitionType: 'curtain' as const,
    duration: 800,
    easing: 'easeInOutExpo',
  },

  // Instant for admin/dashboard
  instant: {
    transitionType: 'fade' as const,
    duration: 100,
    easing: 'easeOutQuad',
  },
};

// Context for nested transitions
import { createContext, useContext, ReactNode } from 'react';

interface TransitionContextType {
  isTransitioning: boolean;
  registerTransition: (id: string, priority: number) => void;
  unregisterTransition: (id: string) => void;
}

const TransitionContext = createContext<TransitionContextType>({
  isTransitioning: false,
  registerTransition: () => {},
  unregisterTransition: () => {},
});

export function TransitionProvider({ children }: { children: ReactNode }) {
  const [activeTransitions, setActiveTransitions] = useState<Map<string, number>>(new Map());

  const registerTransition = (id: string, priority: number) => {
    setActiveTransitions(prev => {
      const next = new Map(prev);
      next.set(id, priority);
      return next;
    });
  };

  const unregisterTransition = (id: string) => {
    setActiveTransitions(prev => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  };

  const isTransitioning = activeTransitions.size > 0;

  return (
    <TransitionContext.Provider value={{ isTransitioning, registerTransition, unregisterTransition }}>
      {children}
    </TransitionContext.Provider>
  );
}

export function useTransitionContext() {
  return useContext(TransitionContext);
}