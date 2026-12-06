'use client';

import { useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { useCartStore, useWishlistStore } from '@/store';
import { ProductCard } from './ProductCard';

interface RelatedProductsProps {
  currentProductId: string;
  categorySlug: string;
  maxProducts?: number;
}

export function RelatedProducts({ 
  currentProductId, 
  categorySlug, 
  maxProducts = 8 
}: RelatedProductsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);
  const { animate } = useAnimeScope();
  const { addItem: addToCart } = useCartStore();
  const { addItem: addToWishlist, isInWishlist } = useWishlistStore();

  const itemsPerView = typeof window !== 'undefined' 
    ? window.innerWidth >= 1280 ? 4 : window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1 
    : 4;

  // Mock related products - in real app, fetch from API based on category
  const relatedProducts = [
    {
      id: '2',
      name: 'Halo Diamond Pendant',
      slug: 'halo-diamond-pendant',
      price: 185000,
      compareAtPrice: 210000,
      images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Halo Diamond Pendant' }],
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
      price: 425000,
      compareAtPrice: 475000,
      images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Diamond Tennis Bracelet' }],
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
      price: 195000,
      compareAtPrice: 220000,
      images: [{ url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800', alt: 'Heritage Temple Necklace' }],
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
      price: 48500,
      compareAtPrice: 55000,
      images: [{ url: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800', alt: 'Antique Gold Jhumka Earrings' }],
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
      price: 38500,
      compareAtPrice: 42000,
      images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Daily Wear Gold Chain' }],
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
      price: 675000,
      compareAtPrice: 750000,
      images: [{ url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800', alt: 'Burmese Ruby Ring' }],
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
      price: 145000,
      compareAtPrice: 165000,
      images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Anniversary Diamond Band' }],
      category: { name: 'Anniversary Gifts', slug: 'anniversary-gifts' },
      metal: 'ROSE_GOLD',
      purity: '18K',
      rating: 4.8,
      reviewCount: 22,
    },
    {
      id: '9',
      name: 'Gold Coin - 8 Gram (24K)',
      slug: 'gold-coin-8g-24k',
      price: 52000,
      images: [{ url: 'https://images.unsplash.com/photo-1610375461246-83df859d4ae9?w=800', alt: 'Gold Coin 8g 24K' }],
      category: { name: 'Gold Coins', slug: 'gold-coins' },
      metal: 'YELLOW_GOLD',
      purity: '24K',
      rating: 4.7,
      reviewCount: 38,
    },
    {
      id: '10',
      name: 'Gold Bangle Set (Pair)',
      slug: 'gold-bangle-set-pair',
      price: 185000,
      compareAtPrice: 200000,
      images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Gold Bangle Set' }],
      category: { name: 'Gold Bangles', slug: 'gold-bangles' },
      metal: 'YELLOW_GOLD',
      purity: '22K',
      rating: 4.8,
      reviewCount: 31,
    },
    {
      id: '11',
      name: 'Oxidised Silver Statement Necklace',
      slug: 'oxidised-silver-statement-necklace',
      price: 12500,
      compareAtPrice: 15000,
      images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Oxidised Silver Necklace' }],
      category: { name: 'Oxidised Silver', slug: 'oxidised-silver' },
      metal: 'SILVER',
      purity: '925',
      isNew: true,
      rating: 4.6,
      reviewCount: 19,
    },
    {
      id: '12',
      name: 'Silver Anklet with Ghungroo',
      slug: 'silver-anklet-ghungroo',
      price: 3850,
      compareAtPrice: 4500,
      images: [{ url: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800', alt: 'Silver Anklet' }],
      category: { name: 'Silver Anklets', slug: 'silver-anklets' },
      metal: 'SILVER',
      purity: '925',
      rating: 4.7,
      reviewCount: 27,
    },
  ].filter(p => p.id !== currentProductId).slice(0, maxProducts);

  // Stagger animation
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
  }, [currentIndex]);

  const goToPrev = () => setCurrentIndex(prev => Math.max(0, prev - 1));
  const goToNext = () => setCurrentIndex(prev => Math.min(relatedProducts.length - itemsPerView, prev + 1));

  const handleAddToCart = (product: typeof relatedProducts[0]) => {
    const { addItem: addToCart } = useCartStore.getState();
    addToCart({
      productId: product.id,
      variantId: `${product.id}-default`,
      quantity: 1,
      price: product.price,
    });
  };

  const handleToggleWishlist = (product: typeof relatedProducts[0]) => {
    const { addItem: addToWishlist, isInWishlist } = useWishlistStore.getState();
    if (isInWishlist(product.id)) {
      // Remove from wishlist
    } else {
      addToWishlist({
        productId: product.id,
        variantId: undefined,
        notifyMe: false,
      });
    }
  };

  const itemsPerView = typeof window !== 'undefined' 
    ? window.innerWidth >= 1280 ? 4 : window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1 
    : 4;

  return (
    <section aria-labelledby="related-heading" data-reveal-section>
      <div className="flex items-center justify-between mb-10 lg:mb-16">
        <div>
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            You May Also Like
          </p>
          <h2 id="related-heading" className="font-display text-display-sm lg:text-display-md text-foreground">
            <span className="text-gold-gradient">Complete</span> Your Look
          </h2>
        </div>
        <Link
          href={`/shop/category/${categorySlug}`}
          className="btn-outline data-magnetic hidden lg:inline-flex"
        >
          View All in Collection
          <ChevronRight className="w-5 h-5" />
        </Link>
      </div>

      <div className="relative">
        <div
          ref={trackRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          style={{
            transform: `translateX(${-currentIndex * (100 / itemsPerView)}%)`,
            transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          role="list"
          aria-label="Related products"
        >
          {relatedProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              ref={(el) => { cardsRef.current[index] = el; }}
              product={product}
              index={index}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              inWishlist={useWishlistStore.getState().isInWishlist(product.id)}
            />
          ))}
        </div>

        {/* Mobile Navigation */}
        <div className="flex items-center justify-center gap-2 mt-8 lg:hidden">
          <button
            onClick={goToPrev}
            disabled={currentIndex === 0}
            className="btn-ghost btn-icon p-2 disabled:opacity-30"
            aria-label="Previous products"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1">
            {relatedProducts.slice(0, relatedProducts.length - itemsPerView + 1).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={cn(
                  'w-2.5 h-2.5 rounded-full transition-all',
                  i === currentIndex ? 'bg-primary w-8' : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                )}
                aria-label={`View products ${i * itemsPerView + 1}-${Math.min((i + 1) * itemsPerView, relatedProducts.length)}`}
                aria-current={i === currentIndex ? 'true' : 'false'}
              />
            ))}
          </div>
          <button
            onClick={goToNext}
            disabled={currentIndex >= relatedProducts.length - itemsPerView}
            className="btn-ghost btn-icon p-2 disabled:opacity-30"
            aria-label="Next products"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default RelatedProducts;