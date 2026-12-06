'use client';

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingBag, Sparkles, Star, ChevronRight } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton, goldShimmer, float } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic, useGoldShimmer } from '@/animations/anime-toolkit';
import { useCartStore, useWishlistStore } from '@/store';
import { brandConfig } from '@/config/brand';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    shortDesc: string;
    price: number;
    compareAtPrice?: number;
    images: Array<{ url: string; alt: string }>;
    category: { name: string; slug: string };
    metal: string;
    purity: string;
    isNew?: boolean;
    isBestseller?: boolean;
    rating: number;
    reviewCount: number;
    badge?: string;
  };
  index?: number;
  variant?: 'default' | 'compact' | 'featured';
  onAddToCart?: (product: ProductCardProps['product']) => void;
  onToggleWishlist?: (product: ProductCardProps['product']) => void;
  inWishlist?: boolean;
}

export function ProductCard({ 
  product, 
  index = 0, 
  variant = 'default',
  onAddToCart,
  onToggleWishlist,
  inWishlist = false,
}: ProductCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const { animate } = useAnimeScope();
  const { addItem: addToCart } = useCartStore();
  const { addItem: addToWishlist, isInWishlist } = useWishlistStore();

  const isInWishlist = inWishlist || isInWishlist(product.id);

  useMagnetic(cardRef, { strength: 0.08, range: 80 });
  useGoldShimmer(cardRef);

  useEffect(() => {
    if (!cardRef.current) return;
    const cleanup = magneticButton(cardRef.current, { strength: 0.05, range: 60 });
    return cleanup;
  }, []);

  // Stagger animation on mount
  useEffect(() => {
    if (!cardRef.current) return;
    animate({
      targets: cardRef.current,
      translateY: [30, 0],
      opacity: [0, 1],
      duration: 600,
      easing: 'easeOutExpo',
      delay: index * 80,
    });
  }, [animate, index]);

  const discountPercent = product.compareAtPrice 
    ? Math.round((1 - product.price / product.compareAtPrice) * 100) 
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.(product);
    addToCart({
      productId: product.id,
      variantId: `${product.id}-default`,
      quantity: 1,
      price: product.price,
    });
    // Show toast notification would go here
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleWishlist?.(product);
    if (isInWishlist) {
      // Remove from wishlist
    } else {
      addToWishlist({
        productId: product.id,
        variantId: undefined,
        notifyMe: false,
      });
    }
  };

  if (variant === 'compact') {
    return (
      <Link 
        href={`/product/${product.slug}`}
        className="group flex gap-4 p-3 bg-background rounded-xl border border-border hover:border-primary/30 transition-colors"
        aria-label={product.name}
      >
        <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded-lg">
          <Image
            src={product.images[0]?.url}
            alt={product.images[0]?.alt || product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="80px"
          />
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <p className="text-caption text-muted-foreground uppercase tracking-wider">{product.category.name}</p>
          <h3 className="font-heading text-heading-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="font-heading text-heading-sm text-primary">{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="text-body-sm text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <article
      ref={cardRef}
      className={cn(
        'product-card group relative',
        variant === 'featured' && 'lg:col-span-2'
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div className="product-card-image">
        <Link href={`/product/${product.slug}`} aria-label={product.name}>
          <Image
            src={product.images[0]?.url}
            alt={product.images[0]?.alt || product.name}
            fill
            className="product-card-img"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            placeholder="blur"
            blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 right-3 flex justify-between">
          <div className="flex gap-2">
            {product.isNew && (
              <span className="badge badge-primary">New</span>
            )}
            {product.isBestseller && (
              <span className="badge badge-gold">Bestseller</span>
            )}
            {product.badge && !product.isNew && !product.isBestseller && (
              <span className="badge badge-outline">{product.badge}</span>
            )}
          </div>
          <div className="flex gap-2 justify-end">
            {discountPercent > 0 && (
              <span className="badge badge-rose">-{discountPercent}%</span>
            )}
          </div>
        </div>

        {/* Wishlist */}
        <button
          onClick={handleToggleWishlist}
          className={cn(
            'product-card-wishlist p-2 rounded-full bg-background/90 backdrop-blur-sm',
            'transition-all hover:scale-110',
            isInWishlist ? 'text-rose-500' : 'text-ivory-200/80 hover:text-rose-500'
          )}
          aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={isInWishlist}
        >
          <Heart 
            className={cn('w-5 h-5', isInWishlist ? 'fill-current' : '')} 
            strokeWidth={isInWishlist ? 0 : 2}
          />
        </button>

        {/* Quick View (on hover) */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            // Open quick view modal
          }}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium text-body-sm opacity-0 translate-y-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-primary-hover shadow-lg"
          aria-label={`Quick view ${product.name}`}
        >
          Quick View
        </button>
      </div>

      {/* Content */}
      <div className="product-card-content">
        <Link href={`/product/${product.slug}`} className="block">
          <p className="product-card-category">{product.category.name}</p>
          <h3 className="product-card-name">{product.name}</h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium text-body-sm">{product.rating.toFixed(1)}</span>
          </div>
          <span className="text-body-sm text-muted-foreground">({product.reviewCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-3">
          <span className="product-card-price">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-body-sm text-muted-foreground line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>

        {/* Metal/Purity */}
        <div className="flex items-center gap-2 text-caption text-muted-foreground pt-2 border-t border-border">
          <span className="px-2 py-1 rounded bg-muted">{product.metal.replace('_', ' ')}</span>
          <span className="px-2 py-1 rounded bg-muted">{product.purity}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={handleAddToCart}
            className="btn-gold flex-1 data-magnetic data-gold-shimmer"
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingBag className="w-4 h-4 mr-2" />
            Add to Cart
          </button>
          <button
            onClick={handleToggleWishlist}
            className={cn(
              'btn-outline p-2 rounded-lg',
              isInWishlist ? 'text-rose-500 border-rose-500' : ''
            )}
            aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-pressed={isInWishlist}
          >
            <Heart 
              className="w-5 h-5" 
              strokeWidth={isInWishlist ? 0 : 2}
              fill={isInWishlist ? 'currentColor' : 'none'}
            />
          </button>
        </div>
      </div>

      {/* Floating decorative element */}
      <div 
        className="absolute -top-2 -right-2 w-8 h-8 opacity-10" 
        data-float
        style={{ animationDelay: `${index * 0.3}s` }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-primary">
          <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="1"/>
          <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="0.5"/>
        </svg>
      </div>
    </article>
  );
}

// ============================================
// Product Grid Component
// ============================================

interface ProductGridProps {
  products: ProductCardProps['product'][];
  loading?: boolean;
  emptyMessage?: string;
  columns?: { base: number; sm: number; lg: number; xl: number };
}

export function ProductGrid({ 
  products, 
  loading = false, 
  emptyMessage = 'No products found',
  columns = { base: 1, sm: 2, lg: 3, xl: 4 }
}: ProductGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  useEffect(() => {
    if (!gridRef.current || loading) return;
    const cards = gridRef.current.querySelectorAll('[data-product-card]');
    if (cards.length > 0) {
      staggerIn(Array.from(cards), {
        startDelay: 0.1,
        staggerDelay: 0.08,
        translateY: 20,
        duration: 500,
      });
    }
  }, [products, loading]);

  if (loading) {
    return (
      <div 
        ref={gridRef}
        className={cn(
          'grid gap-6',
          `grid-cols-${columns.base}`,
          `sm:grid-cols-${columns.sm}`,
          `lg:grid-cols-${columns.lg}`,
          `xl:grid-cols-${columns.xl}`
        )}
        role="list"
        aria-label="Products"
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="empty-state py-16">
        <div className="empty-state-icon">
          <svg className="w-16 h-16 mx-auto text-muted-foreground/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <h3 className="font-heading text-heading-lg mb-2">No Products Found</h3>
        <p className="text-body text-muted-foreground mb-6 max-w-sm mx-auto">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div 
      ref={gridRef}
      className={cn(
        'grid gap-6',
        `grid-cols-${columns.base}`,
        `sm:grid-cols-${columns.sm}`,
        `lg:grid-cols-${columns.lg}`,
        `xl:grid-cols-${columns.xl}`
      )}
      role="list"
      aria-label="Products"
    >
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          index={index}
        />
      ))}
    </div>
  );
}

// Skeleton Component
function ProductCardSkeleton() {
  return (
    <article className="product-card group animate-pulse" data-product-card>
      <div className="product-card-image aspect-square bg-muted rounded-xl" />
      <div className="product-card-content space-y-3 pt-4">
        <div className="h-4 w-1/4 bg-muted rounded" />
        <div className="h-5 w-3/4 bg-muted rounded" />
        <div className="h-4 w-1/2 bg-muted rounded" />
        <div className="h-6 w-1/3 bg-muted rounded" />
        <div className="h-4 w-full bg-muted rounded" />
        <div className="h-10 w-full bg-muted rounded" />
        <div className="h-10 w-1/3 bg-muted rounded" />
      </div>
    </article>
  );
}

export default ProductCard;