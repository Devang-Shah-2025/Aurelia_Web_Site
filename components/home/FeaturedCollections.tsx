'use client';

import { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDesc: string;
  image: string;
  bannerImage?: string;
  theme?: Record<string, unknown>;
  productCount: number;
}

const mockCollections: Collection[] = [
  {
    id: '1',
    name: 'Royal Heritage',
    slug: 'royal-heritage',
    description: 'Inspired by the grandeur of Indian royalty, this collection features intricate craftsmanship with precious gemstones set in 22K gold.',
    shortDesc: 'Regal designs inspired by Indian royalty',
    image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800',
    bannerImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1600',
    theme: { primaryColor: '#C9A24B', accentColor: '#0F3D2E' },
    productCount: 24,
  },
  {
    id: '2',
    name: 'Modern Minimalist',
    slug: 'modern-minimalist',
    description: 'Clean lines, geometric forms, and understated elegance. Perfect for everyday luxury in 18K gold and diamonds.',
    shortDesc: 'Contemporary designs for everyday elegance',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800',
    bannerImage: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=1600',
    theme: { primaryColor: '#B76E79', accentColor: '#FAF7F2' },
    productCount: 18,
  },
  {
    id: '3',
    name: 'Bridal Splendor',
    slug: 'bridal-splendor',
    description: 'The ultimate bridal collection featuring heirloom-quality sets designed to make every bride feel like royalty.',
    shortDesc: 'Heirloom bridal sets for your special day',
    image: 'https://images.unsplash.com/photo-1603974719598-c0e4b08b4a7e?w=800',
    bannerImage: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1600',
    theme: { primaryColor: '#C9A24B', accentColor: '#B76E79' },
    productCount: 32,
  },
  {
    id: '4',
    name: 'Celestial Diamonds',
    slug: 'celestial-diamonds',
    description: 'A curated selection of exceptional diamonds - from classic solitaires to fancy cuts - each hand-selected for superior fire.',
    shortDesc: 'Exceptional diamonds with superior brilliance',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800',
    bannerImage: 'https://images.unsplash.com/photo-1599643478518-17488fbbcd72?w=1600',
    theme: { primaryColor: '#FFFFFF', accentColor: '#0B0B0D' },
    productCount: 15,
  },
  {
    id: '5',
    name: 'Temple Traditions',
    slug: 'temple-traditions',
    description: 'Sacred geometry and divine motifs inspired by ancient temple architecture. Handcrafted in pure gold with traditional techniques.',
    shortDesc: 'Divine motifs from temple architecture',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800',
    bannerImage: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1600',
    theme: { primaryColor: '#C9A24B', accentColor: '#0F3D2E' },
    productCount: 20,
  },
];

export function FeaturedCollections() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; index: number } | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);
  const { animate } = useAnimeScope();

  const itemsPerView = typeof window !== 'undefined' 
    ? window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1 
    : 3;
  const maxIndex = Math.max(0, mockCollections.length - itemsPerView);

  // Auto-slide
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isDragging) {
        setCurrentIndex(prev => prev >= maxIndex ? 0 : prev + 1);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [isDragging, maxIndex]);

  // Stagger animation on mount and slide
  useEffect(() => {
    const cards = cardsRef.current.filter(Boolean);
    if (cards.length > 0) {
      staggerIn(cards, {
        startDelay: 0.1,
        staggerDelay: 0.1,
        translateY: 30,
        duration: 600,
      });
    }
  }, [currentIndex]);

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, index: number) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    setIsDragging(true);
    setDragStart({ x: clientX, index });
    trackRef.current?.style.setProperty('transition', 'none');
  };

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !dragStart) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const diff = dragStart.x - clientX;
    const cardWidth = trackRef.current?.children[0]?.clientWidth || 0;
    const gap = 24;
    const offset = -currentIndex * (cardWidth + gap) - diff;
    trackRef.current?.style.setProperty('transform', `translateX(${offset}px)`);
  };

  const handleDragEnd = () => {
    if (!dragStart) return;
    setIsDragging(false);
    trackRef.current?.style.setProperty('transition', 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)');
    // Snap to nearest
    setTimeout(() => setDragStart(null), 0);
  };

  const goToPrev = () => {
    setCurrentIndex(prev => Math.max(0, prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex(prev => Math.min(maxIndex, prev + 1));
  };

  const goToIndex = (index: number) => {
    setCurrentIndex(Math.min(maxIndex, Math.max(0, index)));
  };

  return (
    <section aria-labelledby="collections-heading">
      <div className="flex items-center justify-between mb-10 lg:mb-16">
        <div>
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            Featured Collections
          </p>
          <h2 id="collections-heading" className="font-display text-display-md lg:text-display-lg text-foreground">
            Discover Our <span className="text-gold-gradient">Curated Worlds</span>
          </h2>
        </div>
        <div className="hidden lg:flex items-center gap-3">
          <button
            onClick={goToPrev}
            disabled={currentIndex === 0}
            className="btn-ghost btn-icon p-2 hover:bg-accent transition-colors disabled:opacity-30"
            aria-label="Previous collection"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={goToNext}
            disabled={currentIndex >= maxIndex}
            className="btn-ghost btn-icon p-2 hover:bg-accent transition-colors disabled:opacity-30"
            aria-label="Next collection"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div 
        className="relative"
        onMouseDown={handleDragStart}
        onMouseMove={handleDragMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchStart={handleDragStart}
        onTouchMove={handleDragMove}
        onTouchEnd={handleDragEnd}
      >
        {/* Scrollable Track */}
        <div
          ref={trackRef}
          className="flex gap-6 overflow-x-auto scrollbar-hide pb-4"
          style={{
            transform: `translateX(${-currentIndex * (100 / itemsPerView)}%)`,
            transition: isDragging ? 'none' : 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          role="list"
          aria-label="Featured collections"
        >
          {mockCollections.map((collection, index) => (
            <CollectionCard
              key={collection.id}
              ref={(el) => { cardsRef.current[index] = el; }}
              collection={collection}
              index={index}
            />
          ))}
        </div>

        {/* Mobile Navigation Dots */}
        <div className="flex items-center justify-center gap-2 mt-6 lg:hidden">
          {mockCollections.slice(0, maxIndex + 1).map((_, i) => (
            <button
              key={i}
              onClick={() => goToIndex(i)}
              className={cn(
                'w-2.5 h-2.5 rounded-full transition-all',
                i === currentIndex 
                  ? 'bg-primary w-8' 
                  : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
              )}
              aria-label={`Go to collection ${i + 1}`}
              aria-current={i === currentIndex ? 'true' : 'false'}
            />
          ))}
        </div>
      </div>

      <div className="text-center mt-10">
        <Link
          href="/collections"
          className="btn-outline btn-lg data-magnetic inline-flex items-center gap-2"
        >
          View All Collections
          <ChevronRight className="w-5 h-5" />
        </Link>
      </div>
    </section>
  );
}

// ============================================
// Collection Card Component
// ============================================

interface CollectionCardProps {
  collection: Collection;
  index: number;
}

function CollectionCard({ collection, index }: CollectionCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  useMagnetic(cardRef, { strength: 0.1, range: 100 });

  useEffect(() => {
    if (!cardRef.current) return;
    const cleanup = goldShimmer(cardRef.current);
    return cleanup;
  }, []);

  const theme = collection.theme || {};
  const primaryColor = theme.primaryColor as string || '#C9A24B';

  return (
    <Link
      ref={cardRef}
      href={`/collections/${collection.slug}`}
      className="collection-card group relative flex-shrink-0 w-full sm:max-w-[380px] lg:max-w-[420px]"
      style={{ 
        '--collection-primary': primaryColor,
        '--collection-accent': theme.accentColor as string || '#0F3D2E',
      } as React.CSSProperties}
      aria-label={`View ${collection.name} collection`}
    >
      {/* Background Image */}
      <div className="collection-card-image">
        <Image
          src={collection.image}
          alt=""
          fill
          className="collection-card-img"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={index < 3}
          placeholder="blur"
          blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        />
        <div className="collection-card-overlay" style={{ 
          background: `linear-gradient(to top, ${primaryColor}DD, ${primaryColor}40, transparent)` 
        }} />
      </div>

      {/* Content */}
      <div className="collection-card-content">
        <div className="flex items-center gap-2 text-caption font-medium text-primary" style={{ color: primaryColor }}>
          <Sparkles className="w-4 h-4" />
          {collection.productCount} Pieces
        </div>
        <h3 className="font-display text-heading-lg text-ivory-100">
          {collection.name}
        </h3>
        <p className="text-body-sm text-ivory-200/80 line-clamp-2">
          {collection.shortDesc}
        </p>
        <div className="flex items-center justify-between pt-2">
          <span className="font-medium text-body text-ivory-100">Explore Collection</span>
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors text-primary">
            <ChevronRight className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Hover Glow */}
      <div 
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ 
          boxShadow: `0 0 60px -10px ${primaryColor}80`,
        }}
        aria-hidden="true"
      />
    </Link>
  );
}

// Need to import ChevronRight
import { ChevronRight } from 'lucide-react';
import { goldShimmer } from '@/animations/anime-toolkit';

export default FeaturedCollections;