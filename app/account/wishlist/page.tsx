'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Heart, ChevronLeft, ChevronRight, ShoppingBag, Trash2, Sparkles, 
  Star, X, Loader2, RotateCcw, AlertCircle, X as XIcon, 
  Share2, ExternalLink, Eye, RotateCcw as RotateCcwIcon
} from 'lucide-react';
import { cn, formatPrice, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { Layout } from '@/components/layout/AccountLayout';
import { useWishlistStore } from '@/store';
import { useCartStore } from '@/store';

const mockWishlistItems = [
  {
    id: '1',
    productId: '1',
    variantId: '1',
    name: 'Celestial Solitaire Ring',
    slug: 'celestial-solitaire-ring',
    price: 850000,
    compareAtPrice: 925000,
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800',
    category: 'Diamond Rings',
    metal: 'PLATINUM',
    purity: '950',
    isInStock: true,
    addedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: '2',
    productId: '2',
    variantId: '2',
    name: 'Halo Diamond Pendant',
    slug: 'halo-diamond-pendant',
    price: 185000,
    compareAtPrice: 210000,
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800',
    category: 'Diamond Pendants',
    metal: 'WHITE_GOLD',
    purity: '18K',
    isInStock: true,
    addedAt: '2024-01-20T10:30:00Z',
  },
  {
    id: '3',
    productId: '3',
    variantId: '3',
    name: 'Diamond Tennis Bracelet',
    slug: 'diamond-tennis-bracelet',
    price: 425000,
    compareAtPrice: 475000,
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800',
    category: 'Diamond Bracelets',
    metal: 'WHITE_GOLD',
    purity: '18K',
    isInStock: true,
    addedAt: '2024-01-10T10:30:00Z',
  },
  {
    id: '4',
    productId: '4',
    variantId: '4',
    name: 'Heritage Temple Necklace',
    slug: 'heritage-temple-necklace',
    price: 195000,
    compareAtPrice: 220000,
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800',
    category: 'Temple Jewellery',
    metal: 'YELLOW_GOLD',
    purity: '22K',
    isInStock: false,
    addedAt: '2024-01-05T10:30:00Z',
  },
];

export default function WishlistPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'name'>('newest');
  const [showEmpty, setShowEmpty] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const wishlistRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();
  const { items, removeItem, isInWishlist } = useWishlistStore();
  const { addItem: addToCart } = useCartStore();

  const sortedItems = [...mockWishlistItems].sort((a, b) => {
    switch (sortBy) {
      case 'price-asc': return a.price - b.price;
      case 'price-desc': return b.price - a.price;
      case 'name': return a.name.localeCompare(b.name);
      default: return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
    }
  });

  const handleRemove = (id: string) => {
    removeItem(id);
  };

  const handleAddToCart = (item: typeof mockWishlistItems[0]) => {
    addToCart({
      productId: item.productId,
      variantId: item.variantId,
      quantity: 1,
      price: item.price,
    });
  };

  const handleShare = (item: typeof mockWishlistItems[0]) => {
    if (navigator.share) {
      navigator.share({
        title: item.name,
        text: `Check out this beautiful piece from AURELIA JEWELS!`,
        url: window.location.origin + `/product/${item.slug}`,
      });
    } else {
      navigator.clipboard.writeText(window.location.origin + `/product/${item.slug}`);
    }
  };

  const wishlistRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  // Stagger animation
  useEffect(() => {
    const items = wishlistRef.current?.querySelectorAll('[data-wishlist-item]');
    if (items && items.length > 0) {
      staggerIn(Array.from(items), {
        startDelay: 0.1,
        staggerDelay: 0.08,
        translateY: 20,
        duration: 500,
      });
    }
  }, []);

  const mockWishlistItems = [
    {
      id: '1',
      productId: '1',
      variantId: '1',
      name: 'Celestial Solitaire Ring',
      slug: 'celestial-solitaire-ring',
      price: 850000,
      compareAtPrice: 925000,
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800',
      category: 'Diamond Rings',
      metal: 'PLATINUM',
      purity: '950',
      isInStock: true,
      addedAt: '2024-01-15T10:30:00Z',
    },
    {
      id: '2',
      productId: '2',
      variantId: '2',
      name: 'Halo Diamond Pendant',
      slug: 'halo-diamond-pendant',
      price: 185000,
      compareAtPrice: 210000,
      image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800',
      category: 'Diamond Pendants',
      metal: 'WHITE_GOLD',
      purity: '18K',
      isInStock: true,
      addedAt: '2024-01-20T10:30:00Z',
    },
    {
      id: '3',
      productId: '3',
      variantId: '3',
      name: 'Diamond Tennis Bracelet',
      slug: 'diamond-tennis-bracelet',
      price: 425000,
      compareAtPrice: 475000,
      image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800',
      category: 'Diamond Bracelets',
      metal: 'WHITE_GOLD',
      purity: '18K',
      isInStock: true,
      addedAt: '2024-01-10T10:30:00Z',
    },
    {
      id: '4',
      productId: '4',
      variantId: '4',
      name: 'Heritage Temple Necklace',
      slug: 'heritage-temple-necklace',
      price: 195000,
      compareAtPrice: 220000,
      image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800',
      category: 'Temple Jewellery',
      metal: 'YELLOW_GOLD',
      purity: '22K',
      isInStock: false,
      addedAt: '2024-01-05T10:30:00Z',
    },
  ];

  const sortedItems = [...mockWishlistItems].sort((a, b) => {
    switch (sortBy) {
      case 'price-asc': return a.price - b.price;
      case 'price-desc': return b.price - a.price;
      case 'name': return a.name.localeCompare(b.name);
      default: return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
    }
  });

  const handleRemove = (id: string) => {
    // removeItem(id);
  };

  const handleAddToCart = (item: typeof mockWishlistItems[0]) => {
    // addToCart({
    //   productId: item.productId,
    //   variantId: item.variantId,
    //   quantity: 1,
    //   price: item.price,
    // });
  };

  const handleShare = (item: typeof mockWishlistItems[0]) => {
    if (navigator.share) {
      navigator.share({
        title: item.name,
        text: `Check out this beautiful piece from AURELIA JEWELS!`,
        url: window.location.origin + `/product/${item.slug}`,
      });
    } else {
      navigator.clipboard.writeText(window.location.origin + `/product/${item.slug}`);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="container-custom py-8 lg:py-16">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8 lg:mb-12" data-reveal-section>
            <div>
              <h1 className="font-display text-display-sm lg:text-display-md text-foreground mb-2">My Wishlist</h1>
              <p className="text-body text-muted-foreground">Your saved items ({mockWishlistItems.length})</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowEmpty(!showEmpty)}
                className={cn(
                  'btn-outline data-magnetic',
                  showEmpty && 'bg-primary text-primary-foreground'
                )}
              >
                {showEmpty ? <X className="w-4 h-4 mr-1" /> : <RotateCcw className="w-4 h-4 mr-1" />}
                {showEmpty ? 'Show Removed' : 'Show Empty State'}
              </button>
              <div className="flex items-center gap-2">
                <label htmlFor="wishlist-sort" className="text-body-sm text-muted-foreground">Sort by:</label>
                <select
                  id="wishlist-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="input-base w-auto"
                >
                  <option value="newest">Newest First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Name A-Z</option>
                </select>
              </div>
              <button
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                className={cn(
                  'btn-ghost btn-icon p-2 data-magnetic',
                  viewMode === 'grid' ? 'bg-primary text-primary-foreground' : ''
                )}
                aria-label={viewMode === 'grid' ? 'List view' : 'Grid view'}
              >
                {viewMode === 'grid' ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>
                )}
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8 lg:mb-12" data-reveal-section>
            <StatCard title="Wishlist Items" value={mockWishlistItems.length} change="+3" changeType="up" icon={<Sparkles className="w-6 h-6" />} color="#C9A24B" />
            <StatCard title="Total Value" value="₹16,55,000" change="+15%" changeType="up" icon={<ShoppingBag className="w-6 h-6" />} color="#0F3D2E" />
            <StatCard title="In Stock" value={mockWishlistItems.filter(i => i.isInStock).length} change="+2" changeType="up" icon={<Sparkles className="w-6 h-6" />} color="#B76E79" />
            <StatCard title="Out of Stock" value={mockWishlistItems.filter(i => !i.isInStock).length} change="-1" changeType="down" icon={<AlertCircle className="w-6 h-6" />} color="#EF4444" />
          </div>

          {/* View Toggle */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'btn-ghost btn-icon p-2',
                  viewMode === 'grid' && 'bg-primary text-primary-foreground'
                )}
                aria-label="Grid view"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'btn-ghost btn-icon p-2',
                  viewMode === 'list' && 'bg-primary text-primary-foreground'
                )}
                aria-label="List view"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="wishlist-sort" className="text-body-sm text-muted-foreground">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="input-base w-auto"
              >
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name A-Z</option>
              </select>
            </div>
          </div>

          {/* Wishlist Items */}
          <div className="space-y-6" data-reveal-section>
            {mockWishlistItems.length === 0 ? (
              <div className="text-center py-16 lg:py-24" data-reveal-section>
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <Sparkles className="w-12 h-12 text-primary" />
                </div>
                <h2 className="font-display text-display-sm text-foreground mb-2">Your Wishlist is Empty</h2>
                <p className="text-body text-muted-foreground mb-6 max-w-sm mx-auto">
                  Start adding your favourite pieces to your wishlist and never lose track of them.
                </p>
                <Link href="/shop" className="btn-gold btn-lg data-magnetic data-gold-shimmer inline-flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Start Shopping
                </Link>
              </div>
            ) : (
              viewMode === 'grid' ? (
                <div 
                  ref={wishlistRef}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                  role="list"
                  aria-label="Wishlist items"
                >
                  {mockWishlistItems.map((item, index) => (
                    <WishlistItemCard
                      key={item.id}
                      ref={(el) => { wishlistCardsRef.current[index] = el; }}
                      item={item}
                      index={index}
                      onRemove={() => { /* removeItem(item.id) */ }}
                      onAddToCart={() => { /* handleAddToCart(item) */ }}
                      onShare={() => { /* handleShare(item) */ }}
                    />
                  )}
                </div>
              ) : (
                <div className="space-y-4" role="list">
                  {mockWishlistItems.map((item, index) => (
                    <WishlistItemListCard
                      key={item.id}
                      ref={(el) => { wishlistCardsRef.current[index] = el; }}
                      item={item}
                      index={index}
                      onRemove={() => { /* removeItem(item.id) */ }}
                      onAddToCart={() => { /* handleAddToCart(item) */ }}
                      onShare={() => { /* handleShare(item) */ }}
                    />
                  ))}
                </div>
              )}
            </div>

            {mockWishlistItems.length === 0 && !showEmpty && (
              <div className="text-center mt-12">
                <Link href="/shop" className="btn-gold btn-lg data-magnetic data-gold-shimmer inline-flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Start Shopping
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

function WishlistItemCard({ item, index, onRemove, onAddToCart, onShare }: { item: any; index: number; onRemove: () => void; onAddToCart: () => void; onShare: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const { animate } = useAnimeScope();

  useMagnetic(cardRef, { strength: 0.05, range: 60 });

  useEffect(() => {
    if (!cardRef.current) return;
    animate({
      targets: cardRef.current,
      translateY: [30, 0],
      opacity: [0, 1],
      duration: 500,
      easing: 'easeOutExpo',
      delay: index * 80,
    });
  }, [animate, index]);

  const discountPercent = item.compareAtPrice 
    ? Math.round((1 - item.price / item.compareAtPrice) * 100) 
    : 0;

  return (
    <article
      ref={cardRef}
      className="wishlist-item group relative"
      data-wishlist-item
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link
        href={`/product/${item.slug}`}
        className="block h-full"
        aria-label={item.name}
      >
        <Image
          src={item.image}
          alt={item.name}
          fill
          className={cn(
            'object-cover transition-transform duration-700',
            hovered && 'scale-105'
          )}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 25vw"
          placeholder="blur"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-onyx-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="absolute bottom-4 left-4 right-4 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-ivory-100">
                <span className="flex items-center gap-1 text-body-sm">
                  <Heart className="w-4 h-4 fill-current" />
                  {item.likes?.toLocaleString() || '0'}
                </span>
                <span className="flex items-center gap-1 text-body-sm">
                  <MessageSquare className="w-4 h-4" />
                  {item.comments?.length || 0}
                </span>
              </div>
              {item.productSlug && (
                <span className="badge badge-gold text-xs px-2 py-1">
                  Shop This Look
                </span>
              )}
            </div>

            {/* Product Tag */}
            {item.productName && (
              <div className="absolute bottom-4 left-4 right-4">
                <div className="bg-onyx-900/90 backdrop-blur-sm rounded-lg p-3 text-center">
                  <p className="text-caption text-ivory-200/70">Featured Product</p>
                  <p className="font-medium text-body-sm text-ivory-100 truncate">{item.productName}</p>
                </div>
              </div>
            )}
        </div>

        {/* Quick Actions */}
        <div className="absolute bottom-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0">
          <button className="p-2 rounded-full bg-onyx-900/90 backdrop-blur-sm text-ivory-100 hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Add to Cart" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
            <ShoppingBag className="w-5 h-5" />
          </button>
          <button className="p-2 rounded-full bg-onyx-900/90 backdrop-blur-sm text-ivory-100 hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Share">
            <ExternalLink className="w-5 h-5" />
          </button>
          <button className="p-2 rounded-full bg-onyx-900/90 backdrop-blur-sm text-ivory-100 hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Share">
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </Link>

      {/* Quick Actions */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0">
        <button className="p-2 rounded-full bg-onyx-900/90 backdrop-blur-sm text-ivory-100 hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Add to Cart" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
          <ShoppingBag className="w-5 h-5" />
        </button>
        <button className="p-2 rounded-full bg-onyx-900/90 backdrop-blur-sm text-ivory-100 hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Add to Wishlist">
          <Heart className="w-5 h-5 fill-current" />
        </button>
        <button className="p-2 rounded-full bg-onyx-900/90 backdrop-blur-sm text-ivory-100 hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Share">
          <ExternalLink className="w-5 h-5" />
        </button>
      </div>
    </article>
  );
}

function WishlistItemListCard({ item, index, onRemove, onAddToCart, onShare }: { item: any; index: number; onRemove: () => void; onAddToCart: () => void; onShare: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const { animate } = useAnimeScope();

  useMagnetic(cardRef, { strength: 0.05, range: 50 });

  return (
    <article
      ref={cardRef}
      className="wishlist-item group relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link
        href={`/product/${item.slug}`}
        className="block h-full"
        aria-label={item.name}
      >
        <Image
          src={item.image}
          alt={`Wishlist item: ${item.name}`}
          fill
          className={cn(
            'object-cover transition-transform duration-700',
            hovered && 'scale-105'
          )}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          placeholder="blur"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-onyx-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="absolute bottom-4 left-4 right-4 p-4">
            {/* Engagement */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-4 text-ivory-100">
                <span className="flex items-center gap-1 text-body-sm">
                  <Heart className="w-4 h-4 fill-current" />
                  {item.likes?.toLocaleString() || '0'}
                </span>
                <span className="flex items-center gap-1 text-body-sm">
                  <MessageSquare className="w-4 h-4" />
                  {item.comments?.length || 0}
                </span>
              </div>
              {item.productSlug && (
                <span className="badge badge-gold text-xs px-2 py-1">
                  Shop This Look
                </span>
              )}
            </div>

            {/* Caption */}
            <p className="text-body-sm text-ivory-100/90 line-clamp-3 mb-2">
              {item.caption}
            </p>

            {/* Hashtags */}
            <div className="flex flex-wrap gap-1">
              {item.hashtags.slice(0, 3).map((tag, i) => (
                <span key={i} className="text-caption text-ivory-100/70 hover:text-primary transition-colors cursor-pointer">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Product Tag */}
          {item.productName && (
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-onyx-900/90 backdrop-blur-sm rounded-lg p-3 text-center">
                <p className="text-caption text-ivory-200/70">Featured Product</p>
                <p className="font-medium text-body-sm text-ivory-100 truncate">{item.productName}</p>
              </div>
            </div>
          )}
        </Link>

        {/* Quick Actions */}
        <div className="absolute bottom-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0">
          <button className="p-2 rounded-full bg-onyx-900/90 backdrop-blur-sm text-ivory-100 hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Like">
            <Heart className="w-5 h-5 fill-current" />
          </button>
          <button className="p-2 rounded-full bg-onyx-900/90 backdrop-blur-sm text-ivory-100 hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Comment">
            <MessageSquare className="w-5 h-5" />
          </button>
          <button className="p-2 rounded-full bg-onyx-900/90 backdrop-blur-sm text-ivory-100 hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Share">
            <ExternalLink className="w-5 h-5" />
          </button>
        </div>
      </article>
    )
  );
}

export default WishlistPage;