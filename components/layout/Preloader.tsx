'use client';

import { useEffect, useState, useRef } from 'react';
import { createScope, animate, stagger, utils } from 'animejs';
import { cn } from '@/lib/utils';

interface PreloaderProps {
  onComplete?: () => void;
}

const ASSETS_TO_LOAD = [
  // Critical assets that should be tracked
  '/models/ring.glb',
  '/textures/gold_base.ktx2',
  '/hdris/studio.hdr',
  '/fonts/cormorant.woff2',
  '/fonts/playfair.woff2',
  '/fonts/inter.woff2',
];

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [loadedAssets, setLoadedAssets] = useState<string[]>([]);
  const scopeRef = useRef<ReturnType<typeof createScope> | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    scopeRef.current = createScope();

    // Simulate asset loading with real progress
    const loadAssets = async () => {
      const total = ASSETS_TO_LOAD.length;
      let loaded = 0;

      for (const asset of ASSETS_TO_LOAD) {
        try {
          // In production, use actual fetch/import
          // await fetch(asset, { method: 'HEAD' });
          await new Promise(r => setTimeout(r, 200 + Math.random() * 300));
          loaded++;
          setLoadedAssets(prev => [...prev, asset]);
          setProgress(loaded / total);
        } catch {
          // Continue even if asset fails
          loaded++;
          setProgress(loaded / total);
        }
      }
      setIsComplete(true);
    };

    loadAssets();

    return () => {
      scopeRef.current?.revert();
    };
  }, []);

  // Animate logo drawing
  useEffect(() => {
    if (!scopeRef.current || !pathRef.current) return;

    const path = pathRef.current;
    const length = path.getTotalLength();

    scopeRef.current.wrap(animate(path, {
      strokeDashoffset: [length, 0],
      duration: 1200,
      easing: 'easeInOutCubic',
    }));

    // Animate progress ring
    const progressRing = document.querySelector('.preloader-progress-ring');
    if (progressRing) {
      const ringLength = progressRing.getTotalLength();
      scopeRef.current.wrap(animate(progressRing, {
        strokeDashoffset: [ringLength, ringLength * (1 - progress)],
        duration: 300,
        easing: 'easeOutCubic',
      }));
    }
  }, [progress]);

  // Completion animation
  useEffect(() => {
    if (!isComplete || !scopeRef.current) return;

    const tl = scopeRef.current.wrap(animate([
      // Fade out progress elements
      { targets: '.preloader-progress', opacity: [1, 0], duration: 300 },
      { targets: '.preloader-logo', scale: [1, 1.2], opacity: [1, 0], duration: 500, easing: 'easeInCubic' },
      { targets: '.preloader-text', opacity: [1, 0], duration: 300, delay: 100 },
    ], {
      delay: stagger(100),
    })));

    tl.finished.then(() => {
      // Curtain wipe reveal
      scopeRef.current?.wrap(animate('.preloader-curtain', {
        scaleY: [1, 0],
        duration: 800,
        easing: 'easeInOutExpo',
        transformOrigin: 'top',
      })).finished.then(() => {
        setTimeout(() => onComplete?.(), 100);
      });
    });

    return () => tl.revert();
  }, [isComplete, onComplete]);

  // Reduced motion support
  const prefersReducedMotion = typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background" role="status" aria-label="Loading">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-primary" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
            <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
            <circle cx="50" cy="50" r="5" fill="currentColor"/>
          </svg>
          <p className="text-body text-muted-foreground">Loading AURELIA JEWELS...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'fixed inset-0 z-[100] flex items-center justify-center bg-background',
        isComplete && 'pointer-events-none'
      )}
      role="status"
      aria-label="Loading AURELIA JEWELS"
      aria-busy={!isComplete}
    >
      {/* Background with subtle gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-ivory-50 via-background to-emerald-50/20 dark:from-onyx-900 dark:via-onyx-900 dark:to-emerald-900/20" aria-hidden="true" />

      {/* Animated noise overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" aria-hidden="true"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Main Content */}
      <div className="relative flex flex-col items-center justify-center z-10 p-8">
        {/* Logo with animated drawing */}
        <div className="preloader-logo relative mb-8" style={{ width: 120, height: 120 }}>
          <svg
            ref={svgRef}
            viewBox="0 0 100 100"
            className="w-full h-full text-primary"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#C9A24B" />
                <stop offset="50%" stopColor="#F3E2A9" />
                <stop offset="100%" stopColor="#C9A24B" />
              </linearGradient>
            </defs>
            {/* Outer circle - drawn first */}
            <circle
              ref={pathRef}
              className="preloader-path"
              cx="50" cy="50" r="45"
              stroke="url(#logoGradient)"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              style={{ strokeDasharray: 282, strokeDashoffset: 282 }}
            />
            {/* Cross */}
            <path
              d="M50 20 L50 80 M20 50 L80 50"
              stroke="url(#logoGradient)"
              strokeWidth="1.5"
              strokeLinecap="round"
              style={{ strokeDasharray: 120, strokeDashoffset: 120 }}
            />
            {/* Inner circle */}
            <circle
              cx="50" cy="50" r="15"
              stroke="url(#logoGradient)"
              strokeWidth="1.5"
              fill="none"
              style={{ strokeDasharray: 94, strokeDashoffset: 94 }}
            />
            {/* Center dot */}
            <circle cx="50" cy="50" r="5" fill="url(#logoGradient)" style={{ opacity: 0 }} />
          </svg>

          {/* Progress Ring */}
          <svg className="absolute inset-0 -m-4 preloader-progress" viewBox="0 0 120 120" aria-hidden="true">
            <circle
              className="preloader-progress-ring"
              cx="60" cy="60" r="54"
              stroke="url(#logoGradient)"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              style={{
                strokeDasharray: 339,
                strokeDashoffset: 339,
                transformOrigin: 'center',
                transform: 'rotate(-90deg)',
              }}
            />
            <text
              x="50%" y="55%"
              dominantBaseline="middle"
              textAnchor="middle"
              className="text-primary font-display text-2xl"
              fill="url(#logoGradient)"
            >
              {Math.round(progress * 100)}%
            </text>
          </svg>
        </div>

        {/* Loading Text */}
        <div className="preloader-text text-center space-y-2">
          <p className="font-display text-heading-md text-foreground">
            AURELIA JEWELS
          </p>
          <p className="text-body text-muted-foreground">
            Timeless Elegance, Crafted Forever
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            {loadedAssets.map((asset, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full bg-primary/20 transition-all duration-300"
                style={{
                  backgroundColor: i < loadedAssets.length ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.2)',
                }}
              />
            ))}
          </div>
        </div>

        {/* Asset loading status */}
        <div className="preloader-assets mt-8 w-full max-w-xs text-caption text-muted-foreground/60" aria-live="polite">
          <div className="flex justify-between mb-1">
            <span>Assets Loaded</span>
            <span>{loadedAssets.length} / {ASSETS_TO_LOAD.length}</span>
          </div>
          <div className="h-1 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 transition-all duration-300 ease-out"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Curtain for reveal */}
      <div className="preloader-curtain fixed inset-0 z-50 bg-gradient-to-b from-onyx-900 via-onyx-900 to-ivory-900 dark:from-onyx-900 dark:via-onyx-900 dark:to-onyx-900 transform-origin-top" aria-hidden="true" />

      {/* Floating decorative particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-primary/30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

// Preloader context for components that need to track loading
import { createContext, useContext, ReactNode } from 'react';

interface PreloaderContextType {
  progress: number;
  isComplete: boolean;
  loadedAssets: string[];
}

const PreloaderContext = createContext<PreloaderContextType>({
  progress: 0,
  isComplete: false,
  loadedAssets: [],
});

export function PreloaderProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [loadedAssets, setLoadedAssets] = useState<string[]>([]);

  return (
    <PreloaderContext.Provider value={{ progress, isComplete, loadedAssets }}>
      {children}
    </PreloaderContext.Provider>
  );
}

export function usePreloader() {
  return useContext(PreloaderContext);
}