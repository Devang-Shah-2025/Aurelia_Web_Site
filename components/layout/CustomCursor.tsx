'use client';

import { useEffect, useState, useRef } from 'react';
import { createScope, animate, utils } from 'animejs';
import { cn } from '@/lib/utils';

interface CursorPosition {
  x: number;
  y: number;
}

interface MagneticElement {
  element: HTMLElement;
  strength: number;
  range: number;
}

export function CustomCursor() {
  const [position, setPosition] = useState<CursorPosition>({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);
  const [cursorType, setCursorType] = useState<'default' | 'pointer' | 'view' | 'text' | 'grab' | 'grabbing'>('default');
  const [scale, setScale] = useState(1);
  const [magneticElements, setMagneticElements] = useState<MagneticElement[]>([]);
  const cursorRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number>();
  const scopeRef = useRef<ReturnType<typeof createScope> | null>(null);
  const targetPosition = useRef<CursorPosition>({ x: 0, y: 0 });
  const currentPosition = useRef<CursorPosition>({ x: 0, y: 0 });
  const magneticOffset = useRef<CursorPosition>({ x: 0, y: 0 });

  // Detect capabilities
  const isTouchDevice = typeof window !== 'undefined' &&
    ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  const prefersReducedMotion = typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Register magnetic elements
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>('[data-magnetic]');
    const magnetic: MagneticElement[] = [];

    elements.forEach(el => {
      const strength = parseFloat(el.dataset.magneticStrength || '0.3');
      const range = parseFloat(el.dataset.magneticRange || '80');
      magnetic.push({ element: el, strength, range });

      // Add enter/leave handlers for cursor type
      el.addEventListener('mouseenter', () => {
        if (el.dataset.cursorType) {
          setCursorType(el.dataset.cursorType as any);
        } else if (el.tagName === 'A' || el.tagName === 'BUTTON' || el.onclick) {
          setCursorType('pointer');
        }
        setScale(1.5);
      });

      el.addEventListener('mouseleave', () => {
        setCursorType('default');
        setScale(1);
      });
    });

    setMagneticElements(magnetic);
  }, []);

  // Handle mouse/touch move
  useEffect(() => {
    if (isTouchDevice || prefersReducedMotion) {
      setVisible(false);
      return;
    }

    const handleMove = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      targetPosition.current = { x: clientX, y: clientY };
      setPosition({ x: clientX, y: clientY });
      setVisible(true);
    };

    const handleMouseEnter = () => setVisible(true);
    const handleMouseLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isTouchDevice, prefersReducedMotion]);

  // Animation loop for smooth following
  useEffect(() => {
    if (prefersReducedMotion) return;

    const animate = () => {
      // Smooth follow with spring physics
      const spring = 0.15;
      const damping = 0.85;

      currentPosition.current.x += (targetPosition.current.x - currentPosition.current.x) * spring;
      currentPosition.current.y += (targetPosition.current.y - currentPosition.current.y) * spring;

      // Apply magnetic influence
      let magX = 0;
      let magY = 0;

      magneticElements.forEach(({ element, strength, range }) => {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = currentPosition.current.x - centerX;
        const dy = currentPosition.current.y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < range && distance > 0) {
          const force = (1 - distance / range) * strength * 20;
          magX -= (dx / distance) * force;
          magY -= (dy / distance) * force;
        }
      });

      magneticOffset.current.x += (magX - magneticOffset.current.x) * 0.2;
      magneticOffset.current.y += (magY - magneticOffset.current.y) * 0.2;

      // Update cursor position
      const finalX = currentPosition.current.x + magneticOffset.current.x;
      const finalY = currentPosition.current.y + magneticOffset.current.y;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${finalX}px, ${finalY}px) translate(-50%, -50%) scale(${scale})`;
      }

      // Update follower with delay
      if (followerRef.current) {
        const followerX = currentPosition.current.x + magneticOffset.current.x * 0.5;
        const followerY = currentPosition.current.y + magneticOffset.current.y * 0.5;
        followerRef.current.style.transform = `translate(${followerX}px, ${followerY}px) translate(-50%, -50%)`;
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [magneticElements, scale, prefersReducedMotion]);

  // Scope for animations
  useEffect(() => {
    scopeRef.current = createScope();
    return () => scopeRef.current?.revert();
  }, []);

  // Click ripple effect
  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleClick = (e: MouseEvent) => {
      if (!scopeRef.current) return;

      const ripple = document.createElement('div');
      ripple.className = 'cursor-ripple';
      ripple.style.cssText = `
        position: fixed;
        left: ${e.clientX}px;
        top: ${e.clientY}px;
        width: 0;
        height: 0;
        border-radius: 50%;
        background: radial-gradient(circle, hsl(var(--primary) / 0.4) 0%, transparent 70%);
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%);
      `;
      document.body.appendChild(ripple);

      scopeRef.current.wrap(animate(ripple, {
        width: 100,
        height: 100,
        opacity: [0.6, 0],
        duration: 600,
        easing: 'easeOutCubic',
      })).finished.then(() => ripple.remove());
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  // Hide on reduced motion or touch
  if (prefersReducedMotion || isTouchDevice) {
    return null;
  }

  return (
    <>
      {/* Main Cursor */}
      <div
        ref={cursorRef}
        className={cn(
          'fixed pointer-events-none z-[90] transition-opacity duration-200',
          !visible && 'opacity-0'
        )}
        style={{
          transform: `translate(${position.x}px, ${position.y}px) translate(-50%, -50%) scale(${scale})`,
          willChange: 'transform',
        }}
        aria-hidden="true"
      >
        <div className="relative w-8 h-8">
          {/* Outer Ring */}
          <div
            className="absolute inset-0 rounded-full border-2 border-primary/60 transition-all duration-300"
            style={{
              transform: `scale(${scale})`,
              boxShadow: cursorType === 'pointer' ? '0 0 20px hsl(var(--primary) / 0.4)' : 'none',
            }}
          />

          {/* Inner Dot */}
          <div
            className="absolute top-1/2 left-1/2 w-1.5 h-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary transition-all duration-200"
            style={{ transform: `translate(-50%, -50%) scale(${cursorType === 'pointer' ? 2 : 1})` }}
          />

          {/* Cursor Type Indicators */}
          {cursorType === 'view' && (
            <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-primary opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          )}
          {cursorType === 'text' && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-4 bg-primary animate-pulse" />
          )}
          {cursorType === 'grab' && (
            <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18 11c0-3.866-3.134-7-7-7s-7 3.134-7 7c0 2.485 1.397 4.654 3.5 5.804v2.196c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1c0-1.105.895-2 2-2h4v-2.196c.55-.55 1.397-1.397 2.5-2.196zM16 9c0-.55-.45-1-1-1s-1 .45-1 1v1H9v-1c0-.55-.45-1-1-1s-1 .45-1 1v1H6c-1.105 0-2 .895-2 2v4.196c0 .55.45 1 1 1h2v2c0 .55.45 1 1 1h2v1c0 .55.45 1 1 1s1-.45 1-1v-1h2v-2h2c.55 0 1-.45 1-1v-1h2v-4.196c0-1.105-.895-2-2-2h-2V9zm-8 6c0 1.105.895 2 2 2h4c1.105 0 2-.895 2-2v-4c0-1.105-.895-2-2-2h-4c-1.105 0-2 .895-2 2v4z"/>
            </svg>
          )}
          {cursorType === 'grabbing' && (
            <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18 11c0-3.866-3.134-7-7-7s-7 3.134-7 7c0 2.485 1.397 4.654 3.5 5.804v2.196c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1c0-1.105.895-2 2-2h4v-2.196c.55-.55 1.397-1.397 2.5-2.196zM16 9c0-.55-.45-1-1-1s-1 .45-1 1v1H9v-1c0-.55-.45-1-1-1s-1 .45-1 1v1H6c-1.105 0-2 .895-2 2v4.196c0 .55.45 1 1 1h2v2c0 .55.45 1 1 1h2v1c0 .55.45 1 1 1s1-.45 1-1v-1h2v-2h2c.55 0 1-.45 1-1v-1h2v-4.196c0-1.105-.895-2-2-2h-2V9zm-8 6c0 1.105.895 2 2 2h4c1.105 0 2-.895 2-2v-4c0-1.105-.895-2-2-2h-4c-1.105 0-2 .895-2 2v4z"/>
            </svg>
          )}
        </div>
      </div>

      {/* Follower Ring */}
      <div
        ref={followerRef}
        className="fixed pointer-events-none z-[89] w-16 h-16 rounded-full border border-primary/30 transition-opacity duration-300"
        style={{
          transform: `translate(${position.x}px, ${position.y}px) translate(-50%, -50%)`,
          opacity: visible && cursorType === 'pointer' ? 1 : 0,
        }}
        aria-hidden="true"
      />

      {/* Magnetic Field Visualization (debug/dev) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed inset-0 pointer-events-none z-[88] overflow-hidden" aria-hidden="true">
          {magneticElements.map(({ element, range }, i) => {
            const rect = element.getBoundingClientRect();
            return (
              <div
                key={i}
                className="absolute rounded-full border border-primary/20 bg-primary/5 pointer-events-none"
                style={{
                  left: `${rect.left + rect.width / 2 - range}px`,
                  top: `${rect.top + rect.height / 2 - range}px`,
                  width: `${range * 2}px`,
                  height: `${range * 2}px`,
                }}
              />
            );
          })}
        </div>
      )}
    </>
  );
}

// Hook for components to control cursor
export function useCursor() {
  const [cursorType, setCursorType] = useState<'default' | 'pointer' | 'view' | 'text' | 'grab' | 'grabbing'>('default');
  const [scale, setScale] = useState(1);

  return {
    setCursorType,
    setScale,
    cursorType,
    scale,
  };
}

// Hook for magnetic elements
export function useMagnetic(options: { strength?: number; range?: number } = {}) {
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;

    const strength = options.strength || 0.3;
    const range = options.range || 80;

    el.dataset.magnetic = 'true';
    el.dataset.magneticStrength = strength.toString();
    el.dataset.magneticRange = range.toString();

    return () => {
      delete el.dataset.magnetic;
      delete el.dataset.magneticStrength;
      delete el.dataset.magneticRange;
    };
  }, [options.strength, options.range]);

  return elementRef;
}

// Hook for cursor type on elements
export function useCursorType(type: 'default' | 'pointer' | 'view' | 'text' | 'grab' | 'grabbing') {
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;

    el.dataset.cursorType = type;

    return () => {
      delete el.dataset.cursorType;
    };
  }, [type]);

  return elementRef;
}