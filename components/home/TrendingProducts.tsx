'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingBag, ChevronLeft, ChevronRight, Sparkles, TrendingUp, Star } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton, goldShimmer } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic, useGoldShimmer } from '@/animations/anime-toolkit';
import { useCartStore, useWishlistStore } from '@/store';

interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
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
}

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Celestial Solitaire Ring',
    slug: 'celestial-solitaire-ring',
    sku: 'DIA-RNG-001',
    shortDesc: '1.5 carat GIA certified round brilliant diamond in platinum',
    price: 850000,
    compareAtPrice: 925000,
    images: [
      { url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800', alt: 'Celestial Solitaire Ring' },
    ],
    category: { name: 'Diamond Rings', slug: 'diamond-rings' },
    metal: 'PLATINUM',
    purity: '950',
    isNew: true,
    isBestseller: true,
    rating: 4.9,
    reviewCount: 24,
    badge: 'Bestseller',
  },
  {
    id: '2',
    name: 'Halo Diamond Pendant',
    slug: 'halo-diamond-pendant',
    sku: 'DIA-PEN-001',
    shortDesc: '0.75ct center diamond with halo in 18K white gold',
    price: 185000,
    compareAtPrice: 210000,
    images: [
      { url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Halo Diamond Pendant' },
    ],
    category: { name: 'Diamond Pendants', slug: 'diamond-pendants' },
    metal: 'WHITE_GOLD',
    purity: '18K',
    isNew: true,
    rating: 4.8,
    reviewCount: 18,
    badge: 'New Arrival',
  },
  {
    id: '3',
    name: 'Diamond Tennis Bracelet',
    slug: 'diamond-tennis-bracelet',
    sku: 'DIA-BRC-001',
    shortDesc: '3 carat total weight, 18K white gold, flexible setting',
    price: 425000,
    compareAtPrice: 475000,
    images: [
      { url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Diamond Tennis Bracelet' },
    ],
    category: { name: 'Diamond Bracelets', slug: 'diamond-bracelets' },
    metal: 'WHITE_GOLD',
    purity: '18K',
    isBestseller: true,
    rating: 4.9,
    reviewCount: 32,
    badge: 'Bestseller',
  },
  {
    id: '4',
    name: 'Heritage Temple Necklace',
    slug: 'heritage-temple-necklace',
    sku: 'GLD-NEC-001',
    shortDesc: '22K gold temple necklace with Lakshmi motifs and pearl drops',
    price: 195000,
    compareAtPrice: 220000,
    images: [
      { url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800', alt: 'Heritage Temple Necklace' },
    ],
    category: { name: 'Temple Jewellery', slug: 'temple-jewellery' },
    metal: 'YELLOW_GOLD',
    purity: '22K',
    isNew: true,
    rating: 4.7,
    reviewCount: 15,
    badge: 'New Arrival',
  },
  {
    id: '5',
    name: 'Antique Gold Jhumka Earrings',
    slug: 'antique-gold-jhumka-earrings',
    sku: 'GLD-EAR-001',
    shortDesc: 'Handcrafted 22K antique finish jhumkas with ruby and pearl',
    price: 48500,
    compareAtPrice: 55000,
    images: [
      { url: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800', alt: 'Antique Gold Jhumka Earrings' },
    ],
    category: { name: 'Earrings & Jhumkas', slug: 'earrings-jhumkas' },
    metal: 'YELLOW_GOLD',
    purity: '22K',
    isBestseller: true,
    rating: 4.9,
    reviewCount: 45,
    badge: 'Bestseller',
  },
  {
    id: '6',
    name: 'Daily Wear Gold Chain',
    slug: 'daily-wear-gold-chain',
    sku: 'GLD-CHN-001',
    shortDesc: '18K yellow gold cable chain - 20 inches, 5.5g',
    price: 38500,
    compareAtPrice: 42000,
    images: [
      { url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Daily Wear Gold Chain' },
    ],
    category: { name: 'Gold Chains', slug: 'gold-chains' },
    metal: 'YELLOW_GOLD',
    purity: '18K',
    rating: 4.8,
    reviewCount: 28,
  },
  {
    id: '7',
    name: 'Burmese Ruby Ring',
    slug: 'burmese-ruby-ring',
    sku: 'GEM-RNG-001',
    shortDesc: '2.5 carat pigeon blood ruby with diamond halo in 18K gold',
    price: 675000,
    compareAtPrice: 750000,
    images: [
      { url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800', alt: 'Burmese Ruby Ring' },
    ],
    category: { name: 'Ruby Jewellery', slug: 'ruby' },
    metal: 'YELLOW_GOLD',
    purity: '18K',
    isNew: true,
    rating: 4.9,
    reviewCount: 12,
    badge: 'New Arrival',
  },
  {
    id: '8',
    name: 'Anniversary Diamond Band',
    slug: 'anniversary-diamond-band',
    sku: 'GFT-BND-001',
    shortDesc: '18K rose gold eternity band with 1.00cttw diamonds',
    price: 145000,
    compareAtPrice: 165000,
    images: [
      { url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Anniversary Diamond Band' },
    ],
    category: { name: 'Anniversary Gifts', slug: 'anniversary-gifts' },
    metal: 'ROSE_GOLD',
    purity: '18K',
    rating: 4.8,
    reviewCount: 22,
  },
];

export function TrendingProducts() {
  const [currentPage, setCurrentPage] = useState(0);
  const productsPerPage = 4;
  const totalPages = Math.ceil(mockProducts.length / productsPerPage);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);
  const { animate } = useAnimeScope();
  const { addItem: addToCart } = useCartStore();
  const { addItem: addToWishlist, isInWishlist } = useWishlistStore();

  const currentProducts = mockProducts.slice(
    currentPage * productsPerPage,
    (currentPage + 1) * productsPerPage
  );

  // Stagger animation on page change
  useEffect(() => {
    const cards = cardsRef.current.filter(Boolean);
    if (cards.length > 0) {
      staggerIn(cards, {
        startDelay: 0.1,
        staggerDelay: 0.08,
        translateY: 20,
        duration: 500,
      });
    }
  }, [currentPage]);

  const goToPrev = () => setCurrentPage(prev => Math.max(0, prev - 1));
  const goToNext = () => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1));

  const handleAddToCart = (product: Product) => {
    // In real app, get default variant
    addToCart({
      productId: product.id,
      variantId: `${product.id}-default`,
      quantity: 1,
      price: product.price,
    });
    // Show toast notification
  };

  const handleToggleWishlist = (product: Product) => {
    const inWishlist = isInWishlist(product.id);
    if (inWishlist) {
      // Remove from wishlist
    } else {
      addToWishlist({
        productId: product.id,
        variantId: undefined,
        notifyMe: false,
      });
    }
  };

  return (
    <section aria-labelledby="trending-heading">
      <div className="flex items-center justify-between mb-10 lg:mb-16">
        <div>
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium mb-4">
            <TrendingUp className="w-4 h-4" />
            Trending This Week
          </p>
          <h2 id="trending-heading" className="font-display text-display-md lg:text-display-lg text-foreground">
            <span className="text-gold-gradient">Most Loved</span> Pieces
          </h2>
        </div>
        <Link
          href="/shop?sort=popular"
          className="btn-outline data-magnetic hidden sm:inline-flex"
        >
          View All Trending
          <ChevronRight className="w-5 h-5" />
        </Link>
      </div>

      {/* Products Grid */}
      <div className="relative">
        <div
          ref={trackRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          role="list"
          aria-label="Trending products"
        >
          {currentProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              ref={(el) => { cardsRef.current[index] = el; }}
              product={product}
              index={index}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              inWishlist={isInWishlist(product.id)}
            />
          ))}
        </div>

        {/* Mobile Carousel Controls */}
        <div className="flex items-center justify-center gap-3 mt-8 lg:hidden">
          <button
            onClick={goToPrev}
            disabled={currentPage === 0}
            className="btn-ghost btn-icon p-2 disabled:opacity-30"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i)}
                className={cn(
                  'w-2.5 h-2.5 rounded-full transition-all',
                  i === currentPage ? 'bg-primary w-8' : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                )}
                aria-label={`Page ${i + 1}`}
                aria-current={i === currentPage ? 'true' : 'false'}
              />
            ))}
          </div>
          <button
            onClick={goToNext}
            disabled={currentPage >= totalPages - 1}
            className="btn-ghost btn-icon p-2 disabled:opacity-30"
            aria-label="Next page"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="text-center mt-10 lg:hidden">
        <Link
          href="/shop?sort=popular"
          className="btn-outline btn-lg data-magnetic inline-flex items-center gap-2"
        >
          View All Trending
          <ChevronRight className="w-5 h-5" />
        </Link>
      </div>
    </section>
  );
}

// ============================================
// Product Card Component
// ============================================

interface ProductCardProps {
  product: Product;
  index: number;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  inWishlist: boolean;
}

function ProductCard({ 
  product, 
  index, 
  onAddToCart, 
  onToggleWishlist, 
  inWishlist 
}: ProductCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();
  const [hovered, setHovered] = useState(false);

  useMagnetic(cardRef, { strength: 0.08, range: 80 });
  useGoldShimmer(cardRef);

  useEffect(() => {
    if (!cardRef.current) return;
    const cleanup = magneticButton(cardRef.current, { strength: 0.05, range: 60 });
    return cleanup;
  }, []);

  const discountPercent = product.compareAtPrice 
    ? Math.round((1 - product.price / product.compareAtPrice) * 100) 
    : 0;

  return (
    <article
      ref={cardRef}
      className="product-card group"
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
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          className={cn(
            'product-card-wishlist p-2 rounded-full bg-background/90 backdrop-blur-sm',
            'transition-all hover:scale-110',
            inWishlist ? 'text-rose-500' : 'text-ivory-200/80 hover:text-rose-500'
          )}
          aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={inWishlist}
        >
          <Heart 
            className={cn('w-5 h-5', inWishlist ? 'fill-current' : '')} 
            strokeWidth={inWishlist ? 0 : 2}
          />
        </button>

        {/* Quick Add to Cart */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onAddToCart(product);
          }}
          className={cn(
            'absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg',
            'bg-primary text-primary-foreground font-medium text-body-sm',
            'opacity-0 translate-y-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0',
            'hover:bg-primary-hover shadow-lg'
          )}
          aria-label={`Add ${product.name} to cart`}
        >
          <ShoppingBag className="w-4 h-4 mr-2" />
          Add to Cart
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
      </div>
    </article>
  );
}

// Need to import Star
import { Star } from 'lucide-react';
import { useState } from 'react';

export default TrendingProducts;