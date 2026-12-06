'use client';

import { useEffect, useRef, useCallback, RefObject } from 'react';
import anime, {
  AnimeInstance,
  AnimeParams,
  EasingFunction,
  StaggerOptions,
  TimelineInstance,
  createTimeline,
  animate,
  stagger,
  utils,
} from 'animejs';

/**
 * Animation Toolkit for AURELIA JEWELS
 * Provides reusable Anime.js animations with React integration
 * All animations are scoped and cleaned up automatically
 */

// ============================================
// Types
// ============================================

export interface AnimationScope {
  revert: () => void;
  animations: AnimeInstance[];
  timelines: TimelineInstance[];
}

export interface RevealTextOptions {
  selector?: string;
  split?: 'chars' | 'words' | 'lines';
  delay?: number | ((el: HTMLElement, i: number) => number);
  duration?: number;
  easing?: EasingFunction;
  translateY?: number;
  opacity?: [number, number];
  onComplete?: () => void;
}

export interface StaggerInOptions {
  selector: string;
  startDelay?: number;
  staggerDelay?: number | StaggerOptions;
  duration?: number;
  easing?: EasingFunction;
  translateY?: number;
  opacity?: [number, number];
  scale?: [number, number];
  rotate?: number;
  onComplete?: () => void;
}

export interface MagneticOptions {
  strength?: number;
  range?: number;
  easing?: EasingFunction;
  duration?: number;
  onEnter?: () => void;
  onLeave?: () => void;
}

export interface TiltOptions {
  maxRotation?: number;
  perspective?: number;
  scale?: number;
  speed?: number;
  easing?: EasingFunction;
  glare?: boolean;
  glareOpacity?: number;
}

export interface DrawSvgOptions {
  duration?: number;
  easing?: EasingFunction;
  delay?: number;
  direction?: 'normal' | 'reverse' | 'alternate';
  loop?: boolean;
  onComplete?: () => void;
}

export interface TweenThreeOptions {
  target: object;
  duration?: number;
  easing?: EasingFunction;
  delay?: number;
  onUpdate?: () => void;
  onComplete?: () => void;
}

export interface PageTransitionOptions {
  duration?: number;
  easing?: EasingFunction;
  direction?: 'fade' | 'slide-up' | 'slide-down' | 'slide-left' | 'slide-right' | 'wipe' | 'gold-wipe';
  onStart?: () => void;
  onComplete?: () => void;
}

// ============================================
// Core Scope Management
// ============================================

/**
 * Creates an animation scope that automatically cleans up on unmount
 * Use inside useEffect or useLayoutEffect
 */
export function createAnimationScope(): AnimationScope {
  const animations: AnimeInstance[] = [];
  const timelines: TimelineInstance[] = [];

  const wrap = <T extends AnimeInstance | TimelineInstance>(animation: T): T => {
    if ('finished' in animation) {
      animations.push(animation);
    } else {
      timelines.push(animation);
    }
    return animation;
  };

  const revert = () => {
    animations.forEach(a => a.revert?.());
    timelines.forEach(t => t.revert?.());
    animations.length = 0;
    timelines.length = 0;
  };

  return { revert, animations, timelines, wrap };
}

/**
 * React hook for animation scope management
 * Automatically reverts animations on unmount
 */
export function useAnimeScope() {
  const scopeRef = useRef<AnimationScope | null>(null);

  useEffect(() => {
    scopeRef.current = createAnimationScope();
    return () => {
      scopeRef.current?.revert();
      scopeRef.current = null;
    };
  }, []);

  const animate = useCallback(<T extends AnimeParams>(
    params: T
  ): AnimeInstance => {
    if (!scopeRef.current) throw new Error('Animation scope not initialized');
    const animation = anime(params);
    scopeRef.current.animations.push(animation);
    return animation;
  }, []);

  const timeline = useCallback((): TimelineInstance => {
    if (!scopeRef.current) throw new Error('Animation scope not initialized');
    const tl = createTimeline();
    scopeRef.current.timelines.push(tl);
    return tl;
  }, []);

  const revert = useCallback(() => {
    scopeRef.current?.revert();
  }, []);

  return { animate, timeline, revert, scope: scopeRef.current };
}

// ============================================
// Text Animations
// ============================================

/**
 * Reveal text with staggered character/word/line animations
 */
export function revealText(
  element: HTMLElement | string,
  options: RevealTextOptions = {}
): AnimeInstance {
  const {
    selector = '[data-reveal]',
    split = 'chars',
    delay = stagger(0.03, { start: 0.1 }),
    duration = 800,
    easing = 'easeOutExpo',
    translateY = 30,
    opacity = [0, 1],
    onComplete,
  } = options;

  const target = typeof element === 'string' ? document.querySelector(element) : element;
  if (!target) throw new Error('Element not found');

  const elements = target.querySelectorAll(selector) || [target];
  
  return animate(elements, {
    translateY: [translateY, 0],
    opacity,
    duration,
    easing,
    delay,
  }).onComplete(onComplete || (() => {}));
}

/**
 * Split text into spans for character/word/line animation
 */
export function splitText(
  element: HTMLElement,
  type: 'chars' | 'words' | 'lines' = 'chars'
): HTMLElement[] {
  const text = element.textContent || '';
  element.innerHTML = '';
  element.style.display = 'inline-block';
  
  const parts = type === 'chars' 
    ? text.split('')
    : type === 'words'
    ? text.split(/(\s+)/).filter(s => s.trim() || s === ' ')
    : text.split('\n');

  return parts.map(part => {
    const span = document.createElement('span');
    span.style.display = type === 'chars' ? 'inline-block' : 'inline';
    span.textContent = part;
    if (part === ' ') span.style.whiteSpace = 'pre';
    element.appendChild(span);
    return span;
  });
}

/**
 * Staggered reveal for multiple elements
 */
export function staggerIn(
  elements: HTMLElement[] | string,
  options: StaggerInOptions = {}
): AnimeInstance {
  const {
    startDelay = 0.1,
    staggerDelay = 0.08,
    duration = 600,
    easing = 'easeOutExpo',
    translateY = 20,
    opacity = [0, 1],
    scale = [0.95, 1],
    rotate = 0,
    onComplete,
  } = options;

  const targets = typeof elements === 'string' 
    ? document.querySelectorAll(elements) 
    : elements;

  return animate(targets, {
    translateY: [translateY, 0],
    opacity,
    scale,
    rotate: [rotate, 0],
    duration,
    easing,
    delay: stagger(staggerDelay, { start: startDelay }),
  }).onComplete(onComplete || (() => {}));
}

// ============================================
// Interaction Animations
// ============================================

/**
 * Magnetic hover effect for buttons/links
 */
export function magneticButton(
  element: HTMLElement,
  options: MagneticOptions = {}
): () => void {
  const {
    strength = 0.3,
    range = 80,
    easing = 'easeOutExpo',
    duration = 400,
    onEnter,
    onLeave,
  } = options;

  let animation: AnimeInstance | null = null;
  let isHovered = false;

  const handleMove = (e: MouseEvent) => {
    if (!isHovered) return;
    
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) * strength;
    const deltaY = (e.clientY - centerY) * strength;
    const distance = Math.sqrt(deltaX ** 2 + deltaY ** 2);
    
    if (distance > range) return;

    animation?.pause();
    animation = animate(element, {
      translateX: deltaX,
      translateY: deltaY,
      duration,
      easing,
    });
  };

  const handleEnter = () => {
    isHovered = true;
    onEnter?.();
    element.style.willChange = 'transform';
  };

  const handleLeave = () => {
    isHovered = false;
    onLeave?.();
    animation?.pause();
    animation = animate(element, {
      translateX: 0,
      translateY: 0,
      duration: 600,
      easing: 'easeOutElastic(1, 0.5)',
    }).onComplete(() => {
      element.style.willChange = 'auto';
    });
  };

  element.addEventListener('mousemove', handleMove);
  element.addEventListener('mouseenter', handleEnter);
  element.addEventListener('mouseleave', handleLeave);

  return () => {
    element.removeEventListener('mousemove', handleMove);
    element.removeEventListener('mouseenter', handleEnter);
    element.removeEventListener('mouseleave', handleLeave);
    animation?.revert();
  };
}

/**
 * 3D tilt card effect
 */
export function tiltCard(
  element: HTMLElement,
  options: TiltOptions = {}
): () => void {
  const {
    maxRotation = 8,
    perspective = 1000,
    scale = 1.02,
    speed = 300,
    easing = 'easeOutExpo',
    glare = true,
    glareOpacity = 0.1,
  } = options;

  let glareEl: HTMLElement | null = null;

  if (glare) {
    glareEl = document.createElement('div');
    glareEl.style.cssText = `
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: linear-gradient(135deg, transparent 0%, rgba(255,255,255,${glareOpacity}) 50%, transparent 100%);
      opacity: 0;
      pointer-events: none;
      z-index: 1;
    `;
    element.style.position = 'relative';
    element.appendChild(glareEl);
  }

  let animation: AnimeInstance | null = null;

  const handleMove = (e: MouseEvent) => {
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) / (rect.width / 2);
    const deltaY = (e.clientY - centerY) / (rect.height / 2);
    
    const rotateY = deltaX * maxRotation;
    const rotateX = -deltaY * maxRotation;

    animation?.pause();
    animation = animate(element, {
      rotateX,
      rotateY,
      scale,
      duration: speed,
      easing,
    });

    if (glareEl) {
      const glareX = (deltaX + 1) * 50;
      const glareY = (deltaY + 1) * 50;
      animate(glareEl, {
        opacity: 1,
        translateX: `${glareX - 50}%`,
        translateY: `${glareY - 50}%`,
        duration: speed,
        easing,
      });
    }
  };

  const handleLeave = () => {
    animation?.pause();
    animation = animate(element, {
      rotateX: 0,
      rotateY: 0,
      scale: 1,
      duration: 600,
      easing: 'easeOutElastic(1, 0.5)',
    });

    if (glareEl) {
      animate(glareEl, {
        opacity: 0,
        duration: 600,
        easing: 'easeOutExpo',
      });
    }
  };

  element.addEventListener('mousemove', handleMove);
  element.addEventListener('mouseleave', handleLeave);

  return () => {
    element.removeEventListener('mousemove', handleMove);
    element.removeEventListener('mouseleave', handleLeave);
    animation?.revert();
    glareEl?.remove();
  };
}

/**
 * Gold shimmer sweep on hover
 */
export function goldShimmer(element: HTMLElement): () => void {
  let shimmerEl: HTMLElement | null = null;
  let animation: AnimeInstance | null = null;

  const createShimmer = () => {
    shimmerEl = document.createElement('div');
    shimmerEl.style.cssText = `
      position: absolute;
      inset: -2px;
      border-radius: inherit;
      background: linear-gradient(
        90deg,
        transparent 0%,
        hsl(var(--primary)) 50%,
        transparent 100%
      );
      background-size: 200% 100%;
      opacity: 0;
      pointer-events: none;
      z-index: 1;
    `;
    element.style.position = 'relative';
    element.appendChild(shimmerEl);
  };

  const handleEnter = () => {
    if (!shimmerEl) createShimmer();
    animation?.pause();
    animation = animate(shimmerEl!, {
      opacity: [0, 1],
      backgroundPositionX: ['-100%', '200%'],
      duration: 800,
      easing: 'easeOutExpo',
    });
  };

  const handleLeave = () => {
    animation?.pause();
    animation = animate(shimmerEl!, {
      opacity: 0,
      duration: 300,
      easing: 'easeOutExpo',
    });
  };

  element.addEventListener('mouseenter', handleEnter);
  element.addEventListener('mouseleave', handleLeave);

  return () => {
    element.removeEventListener('mouseenter', handleEnter);
    element.removeEventListener('mouseleave', handleLeave);
    animation?.revert();
    shimmerEl?.remove();
  };
}

// ============================================
// SVG Animations
// ============================================

/**
 * Draw SVG path animation
 */
export function drawSvg(
  element: SVGPathElement | SVGElement | string,
  options: DrawSvgOptions = {}
): AnimeInstance {
  const {
    duration = 1500,
    easing = 'easeInOutCubic',
    delay = 0,
    direction = 'normal',
    loop = false,
    onComplete,
  } = options;

  const target = typeof element === 'string' ? document.querySelector(element) : element;
  if (!target) throw new Error('SVG element not found');

  const paths = target.tagName === 'PATH' 
    ? [target] 
    : Array.from(target.querySelectorAll('path'));

  const totalLength = paths.reduce((sum, path) => sum + path.getTotalLength(), 0);
  let currentLength = 0;

  return animate(paths, {
    strokeDashoffset: [el => el.getTotalLength(), 0],
    duration: (el, i) => {
      const len = el.getTotalLength();
      const d = (len / totalLength) * duration;
      currentLength += len;
      return d;
    },
    easing,
    delay: (el, i) => {
      const len = el.getTotalLength();
      return delay + (currentLength - len) / totalLength * duration;
    },
    direction,
    loop,
  }).onComplete(onComplete || (() => {}));
}

/**
 * Morph SVG path
 */
export function morphSvg(
  element: SVGPathElement,
  targetPath: string,
  options: Omit<DrawSvgOptions, 'direction' | 'loop'> = {}
): AnimeInstance {
  return animate(element, {
    d: targetPath,
    ...options,
  });
}

/**
 * SVG motion path animation
 */
export function motionPath(
  element: HTMLElement,
  path: SVGPathElement | string,
  options: {
    duration?: number;
    easing?: EasingFunction;
    delay?: number;
    rotate?: boolean;
    onComplete?: () => void;
  } = {}
): AnimeInstance {
  const {
    duration = 2000,
    easing = 'easeInOutCubic',
    delay = 0,
    rotate = true,
    onComplete,
  } = options;

  const pathEl = typeof path === 'string' ? document.querySelector(path) : path;
  if (!pathEl) throw new Error('Path element not found');

  return animate(element, {
    motionPath: {
      path: pathEl,
      rotate: rotate ? 'auto' : 0,
    },
    duration,
    easing,
    delay,
  }).onComplete(onComplete || (() => {}));
}

// ============================================
// Three.js Integration
// ============================================

/**
 * Tween Three.js object properties with Anime.js
 * Pass a Three.js object (camera, mesh, light) or a proxy object
 */
export function tweenThree(
  target: object,
  props: Record<string, number | number[]>,
  options: TweenThreeOptions = {}
): AnimeInstance {
  const {
    duration = 1000,
    easing = 'easeInOutCubic',
    delay = 0,
    onUpdate,
    onComplete,
  } = options;

  return animate(target, {
    ...props,
    duration,
    easing,
    delay,
    update: onUpdate,
  }).onComplete(onComplete || (() => {}));
}

/**
 * Animate camera position and lookAt
 */
export function animateCamera(
  camera: { position: { x: number; y: number; z: number }; lookAt: (x: number, y: number, z: number) => void },
  target: { position: { x: number; y: number; z: number }; lookAt?: { x: number; y: number; z: number } },
  options: TweenThreeOptions = {}
): AnimeInstance {
  const { onUpdate, ...rest } = options;
  
  return tweenThree(
    camera.position,
    {
      x: target.position.x,
      y: target.position.y,
      z: target.position.z,
    },
    {
      ...rest,
      onUpdate: () => {
        if (target.lookAt) {
          camera.lookAt(target.lookAt.x, target.lookAt.y, target.lookAt.z);
        }
        onUpdate?.();
      },
    }
  );
}

/**
 * Animate material color
 */
export function animateMaterialColor(
  material: { color: { r: number; g: number; b: number; setHex: (hex: number) => void } },
  targetColor: number,
  options: TweenThreeOptions = {}
): AnimeInstance {
  const startColor = material.color.getHex();
  
  return animate(
    { value: 0 },
    {
      value: 1,
      duration: options.duration || 1000,
      easing: options.easing || 'easeInOutCubic',
      delay: options.delay || 0,
      update: (anim) => {
        const t = anim.currentTime / anim.duration;
        const eased = anime.easing[options.easing || 'easeInOutCubic'](t);
        const r = Math.round(lerp(
          (startColor >> 16) & 255,
          (targetColor >> 16) & 255,
          eased
        ));
        const g = Math.round(lerp(
          (startColor >> 8) & 255,
          (targetColor >> 8) & 255,
          eased
        ));
        const b = Math.round(lerp(
          startColor & 255,
          targetColor & 255,
          eased
        ));
        material.color.setRGB(r / 255, g / 255, b / 255);
        options.onUpdate?.();
      },
    }
  );
}

// ============================================
// Scroll Animations
// ============================================

/**
 * Scroll-triggered animation using Anime.js onScroll
 */
export function onScroll(
  element: HTMLElement | string,
  animation: (progress: number) => void,
  options: {
    start?: string;
    end?: string;
    scrub?: boolean | number;
    onEnter?: () => void;
    onLeave?: () => void;
    onEnterBack?: () => void;
    onLeaveBack?: () => void;
  } = {}
): () => void {
  const target = typeof element === 'string' ? document.querySelector(element) : element;
  if (!target) throw new Error('Element not found');

  // This would integrate with Lenis or native scroll
  // For now, return a cleanup function
  let observer: IntersectionObserver | null = null;

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          options.onEnter?.();
        } else {
          options.onLeave?.();
        }
      });
    },
    {
      rootMargin: '0px',
      threshold: [0, 0.25, 0.5, 0.75, 1],
    }
  );

  observer.observe(target);

  return () => {
    observer?.disconnect();
  };
}

/**
 * Parallax effect on scroll
 */
export function parallax(
  element: HTMLElement,
  options: {
    speed?: number;
    direction?: 'up' | 'down' | 'left' | 'right';
    easing?: EasingFunction;
  } = {}
): () => void {
  const { speed = 0.5, direction = 'up', easing = 'linear' } = options;

  let ticking = false;
  let lastY = 0;

  const update = () => {
    const rect = element.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const progress = 1 - rect.top / (viewportHeight + rect.height);
    
    if (progress < 0 || progress > 1) {
      ticking = false;
      return;
    }

    const offset = progress * speed * 100;
    let transform = '';

    switch (direction) {
      case 'up':
        transform = `translate3d(0, ${-offset}px, 0)`;
        break;
      case 'down':
        transform = `translate3d(0, ${offset}px, 0)`;
        break;
      case 'left':
        transform = `translate3d(${-offset}px, 0, 0)`;
        break;
      case 'right':
        transform = `translate3d(${offset}px, 0, 0)`;
        break;
    }

    element.style.transform = transform;
    ticking = false;
  };

  const handleScroll = () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  return () => {
    window.removeEventListener('scroll', handleScroll);
    element.style.transform = '';
  };
}

// ============================================
// Page Transitions
// ============================================

/**
 * Page transition animations
 */
export function pageTransition(
  element: HTMLElement,
  options: PageTransitionOptions = {}
): AnimeInstance {
  const {
    duration = 500,
    easing = 'easeInOutCubic',
    direction = 'fade',
    onStart,
    onComplete,
  } = options;

  onStart?.();

  const transitions = {
    fade: { opacity: [0, 1] },
    'slide-up': { opacity: [0, 1], translateY: [30, 0] },
    'slide-down': { opacity: [0, 1], translateY: [-30, 0] },
    'slide-left': { opacity: [0, 1], translateX: [30, 0] },
    'slide-right': { opacity: [0, 1], translateX: [-30, 0] },
    wipe: { clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] },
    'gold-wipe': {
      clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'],
      background: 'linear-gradient(90deg, hsl(var(--primary)) 0%, hsl(var(--primary-400)) 100%)',
    },
  };

  const props = transitions[direction] || transitions.fade;

  return animate(element, {
    ...props,
    duration,
    easing,
  }).onComplete(() => {
    element.style.clipPath = '';
    element.style.background = '';
    onComplete?.();
  });
}

/**
 * Exit page transition
 */
export function pageExit(
  element: HTMLElement,
  options: PageTransitionOptions = {}
): AnimeInstance {
  const {
    duration = 300,
    easing = 'easeInOutCubic',
    direction = 'fade',
    onComplete,
  } = options;

  const transitions = {
    fade: { opacity: [1, 0] },
    'slide-up': { opacity: [1, 0], translateY: [0, -30] },
    'slide-down': { opacity: [1, 0], translateY: [0, 30] },
    'slide-left': { opacity: [1, 0], translateX: [0, -30] },
    'slide-right': { opacity: [1, 0], translateX: [0, 30] },
    wipe: { clipPath: ['inset(0 0% 0 0)', 'inset(0 100% 0 0)'] },
    'gold-wipe': { clipPath: ['inset(0 0% 0 0)', 'inset(0 100% 0 0)'] },
  };

  const props = transitions[direction] || transitions.fade;

  return animate(element, {
    ...props,
    duration,
    easing,
  }).onComplete(() => {
    onComplete?.();
  });
}

// ============================================
// Utility Animations
// ============================================

/**
 * Counter animation
 */
export function counter(
  element: HTMLElement,
  endValue: number,
  options: {
    duration?: number;
    easing?: EasingFunction;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    separator?: string;
    onUpdate?: (value: number) => void;
    onComplete?: () => void;
  } = {}
): AnimeInstance {
  const {
    duration = 2000,
    easing = 'easeOutExpo',
    decimals = 0,
    prefix = '',
    suffix = '',
    separator = ',',
    onUpdate,
    onComplete,
  } = options;

  const obj = { value: 0 };

  return animate(obj, {
    value: endValue,
    duration,
    easing,
    update: () => {
      const formatted = obj.value.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
      element.textContent = `${prefix}${formatted}${suffix}`;
      onUpdate?.(obj.value);
    },
  }).onComplete(() => {
    element.textContent = `${prefix}${endValue.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
    onComplete?.();
  });
}

/**
 * Marquee animation
 */
export function marquee(
  element: HTMLElement,
  options: {
    speed?: number;
    direction?: 'left' | 'right';
    pauseOnHover?: boolean;
  } = {}
): () => void {
  const { speed = 50, direction = 'left', pauseOnHover = true } = options;
  
  const content = element.querySelector('[data-marquee-content]') as HTMLElement;
  if (!content) return () => {};

  const clone = content.cloneNode(true) as HTMLElement;
  element.appendChild(clone);

  const width = content.offsetWidth;
  const distance = direction === 'left' ? -width : width;
  let animation: AnimeInstance | null = null;
  let isPaused = false;

  const play = () => {
    animation = animate(content, {
      translateX: distance,
      duration: (width / speed) * 1000,
      easing: 'linear',
      loop: true,
    });
  };

  play();

  const handleEnter = () => {
    if (pauseOnHover) {
      isPaused = true;
      animation?.pause();
    }
  };

  const handleLeave = () => {
    if (pauseOnHover && isPaused) {
      isPaused = false;
      animation?.play();
    }
  };

  element.addEventListener('mouseenter', handleEnter);
  element.addEventListener('mouseleave', handleLeave);

  return () => {
    element.removeEventListener('mouseenter', handleEnter);
    element.removeEventListener('mouseleave', handleLeave);
    animation?.revert();
    clone.remove();
  };
}

/**
 * Floating animation
 */
export function float(
  element: HTMLElement,
  options: {
    y?: number;
    x?: number;
    rotation?: number;
    duration?: number;
    easing?: EasingFunction;
    delay?: number;
  } = {}
): AnimeInstance {
  const {
    y = 10,
    x = 0,
    rotation = 0,
    duration = 3000,
    easing = 'easeInOutSine',
    delay = 0,
  } = options;

  return animate(element, {
    translateY: [0, y, 0],
    translateX: x ? [0, x, 0] : 0,
    rotate: rotation ? [0, rotation, 0] : 0,
    duration,
    easing,
    delay,
    loop: true,
    direction: 'alternate',
  });
}

/**
 * Pulse animation
 */
export function pulse(
  element: HTMLElement,
  options: {
    scale?: number;
    opacity?: number;
    duration?: number;
    easing?: EasingFunction;
  } = {}
): AnimeInstance {
  const {
    scale = 1.05,
    opacity = 0.8,
    duration = 1500,
    easing = 'easeInOutSine',
  } = options;

  return animate(element, {
    scale: [1, scale, 1],
    opacity: [1, opacity, 1],
    duration,
    easing,
    loop: true,
    direction: 'alternate',
  });
}

/**
 * Shake animation
 */
export function shake(
  element: HTMLElement,
  options: {
    intensity?: number;
    duration?: number;
    onComplete?: () => void;
  } = {}
): AnimeInstance {
  const { intensity = 10, duration = 500, onComplete } = options;

  return animate(element, {
    translateX: [0, -intensity, intensity, -intensity, intensity, 0],
    duration,
    easing: 'easeOutExpo',
  }).onComplete(onComplete || (() => {}));
}

// ============================================
// React Hooks
// ============================================

/**
 * Hook for reveal text animation
 */
export function useRevealText(
  elementRef: RefObject<HTMLElement>,
  options: RevealTextOptions = {}
) {
  const { animate } = useAnimeScope();

  useEffect(() => {
    if (!elementRef.current) return;
    
    const animation = animate({
      targets: elementRef.current.querySelectorAll(options.selector || '[data-reveal]'),
      translateY: [options.translateY || 30, 0],
      opacity: options.opacity || [0, 1],
      duration: options.duration || 800,
      easing: options.easing || 'easeOutExpo',
      delay: stagger(options.delay || 0.03, { start: 0.1 }),
    });

    return () => animation.revert();
  }, [elementRef, animate, options]);
}

/**
 * Hook for stagger in animation
 */
export function useStaggerIn(
  elementRef: RefObject<HTMLElement>,
  selector: string,
  options: Omit<StaggerInOptions, 'selector'> = {}
) {
  const { animate } = useAnimeScope();

  useEffect(() => {
    if (!elementRef.current) return;
    
    const elements = elementRef.current.querySelectorAll(selector);
    if (elements.length === 0) return;

    const animation = animate({
      targets: elements,
      translateY: [options.translateY || 20, 0],
      opacity: options.opacity || [0, 1],
      scale: options.scale || [0.95, 1],
      duration: options.duration || 600,
      easing: options.easing || 'easeOutExpo',
      delay: stagger(options.staggerDelay || 0.08, { start: options.startDelay || 0.1 }),
    });

    return () => animation.revert();
  }, [elementRef, selector, animate, options]);
}

/**
 * Hook for magnetic button
 */
export function useMagnetic(
  elementRef: RefObject<HTMLElement>,
  options: MagneticOptions = {}
) {
  useEffect(() => {
    if (!elementRef.current) return;
    return magneticButton(elementRef.current, options);
  }, [elementRef, options]);
}

/**
 * Hook for tilt card
 */
export function useTilt(
  elementRef: RefObject<HTMLElement>,
  options: TiltOptions = {}
) {
  useEffect(() => {
    if (!elementRef.current) return;
    return tiltCard(elementRef.current, options);
  }, [elementRef, options]);
}

/**
 * Hook for gold shimmer
 */
export function useGoldShimmer(elementRef: RefObject<HTMLElement>) {
  useEffect(() => {
    if (!elementRef.current) return;
    return goldShimmer(elementRef.current);
  }, [elementRef]);
}

/**
 * Hook for counter
 */
export function useCounter(
  elementRef: RefObject<HTMLElement>,
  endValue: number,
  options: Parameters<typeof counter>[2] = {}
) {
  const { animate } = useAnimeScope();

  useEffect(() => {
    if (!elementRef.current) return;
    
    const obj = { value: 0 };
    const animation = animate({
      targets: obj,
      value: endValue,
      duration: options.duration || 2000,
      easing: options.easing || 'easeOutExpo',
      update: () => {
        const formatted = obj.value.toLocaleString('en-IN', {
          minimumFractionDigits: options.decimals || 0,
          maximumFractionDigits: options.decimals || 0,
        });
        elementRef.current!.textContent = `${options.prefix || ''}${formatted}${options.suffix || ''}`;
        options.onUpdate?.(obj.value);
      },
    }).onComplete(() => {
      elementRef.current!.textContent = `${options.prefix || ''}${endValue.toLocaleString('en-IN', { minimumFractionDigits: options.decimals || 0, maximumFractionDigits: options.decimals || 0 })}${options.suffix || ''}`;
      options.onComplete?.();
    });

    return () => animation.revert();
  }, [elementRef, endValue, animate, options]);
}

/**
 * Hook for floating animation
 */
export function useFloat(
  elementRef: RefObject<HTMLElement>,
  options: Parameters<typeof float>[1] = {}
) {
  const { animate } = useAnimeScope();

  useEffect(() => {
    if (!elementRef.current) return;
    
    const animation = animate({
      targets: elementRef.current,
      translateY: [0, options.y || 10, 0],
      translateX: options.x ? [0, options.x, 0] : 0,
      rotate: options.rotation ? [0, options.rotation, 0] : 0,
      duration: options.duration || 3000,
      easing: options.easing || 'easeInOutSine',
      delay: options.delay || 0,
      loop: true,
      direction: 'alternate',
    });

    return () => animation.revert();
  }, [elementRef, animate, options]);
}

// ============================================
// Exports
// ============================================

export const animeToolkit = {
  // Core
  createAnimationScope,
  useAnimeScope,
  
  // Text
  revealText,
  splitText,
  staggerIn,
  
  // Interactions
  magneticButton,
  tiltCard,
  goldShimmer,
  
  // SVG
  drawSvg,
  morphSvg,
  motionPath,
  
  // Three.js
  tweenThree,
  animateCamera,
  animateMaterialColor,
  
  // Scroll
  onScroll,
  parallax,
  
  // Page Transitions
  pageTransition,
  pageExit,
  
  // Utilities
  counter,
  marquee,
  float,
  pulse,
  shake,
  
  // React Hooks
  useRevealText,
  useStaggerIn,
  useMagnetic,
  useTilt,
  useGoldShimmer,
  useCounter,
  useFloat,
};

export default animeToolkit;