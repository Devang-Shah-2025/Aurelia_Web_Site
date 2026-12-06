'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ChevronLeft, ChevronRight, Heart, ShoppingBag, Share2, 
  Truck, RotateCcw, Shield, Crown, Star, Minus, Plus,
  Sparkles, Gem, Eye, Expand, X, Check, AlertCircle
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton, goldShimmer, tweenThree } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic, useGoldShimmer } from '@/animations/anime-toolkit';
import { useCartStore, useWishlistStore } from '@/store';
import { ProductViewer } from '@/components/shop/ProductViewer';
import { SizeGuide } from '@/components/shop/SizeGuide';
import { Reviews } from '@/components/shop/Reviews';
import { RelatedProducts } from '@/components/shop/RelatedProducts';
import { Layout } from '@/components/layout/MainLayout';
import { ProductTabs } from '@/components/shop/ProductTabs';

// Mock product data - in real app, fetch from API
const mockProduct = {
  id: '1',
  name: 'Celestial Solitaire Ring',
  slug: 'celestial-solitaire-ring',
  sku: 'DIA-RNG-001',
  shortDesc: '1.5 carat GIA certified round brilliant diamond in platinum',
  description: 'The Celestial Solitaire Ring features a magnificent 1.50 carat round brilliant cut diamond, GIA certified at F color and VVS1 clarity. Set in a classic four-prong platinum setting that maximizes light return. The knife-edge band tapers elegantly toward the center stone, creating a timeless silhouette.',
  price: 850000,
  compareAtPrice: 925000,
  images: [
    { url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200', alt: 'Celestial Solitaire Ring - Main' },
    { url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200', alt: 'Celestial Solitaire Ring - Side' },
    { url: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1200', alt: 'Celestial Solitaire Ring - Top' },
    { url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200', alt: 'Celestial Solitaire Ring - Worn' },
  ],
  category: { name: 'Diamond Rings', slug: 'diamond-rings' },
  collection: { name: 'Celestial Diamonds', slug: 'celestial-diamonds' },
  metal: 'PLATINUM',
  purity: '950',
  size: '14',
  stoneType: 'DIAMOND',
  stoneQuality: 'VVS1',
  stoneCarat: 1.5,
  weightGrams: 4.2,
  isNew: true,
  isBestseller: true,
  rating: 4.9,
  reviewCount: 24,
  badge: 'Bestseller',
  variants: [
    { id: '1', sku: 'DIA-RNG-001-PLAT-950-12', metal: 'PLATINUM', purity: '950', size: '12', stoneType: 'DIAMOND', stoneQuality: 'VVS1', stoneCarat: 1.5, weightGrams: 4.2, price: 850000, stockQty: 1, isDefault: true },
    { id: '2', sku: 'DIA-RNG-001-PLAT-950-14', metal: 'PLATINUM', purity: '950', size: '14', stoneType: 'DIAMOND', stoneQuality: 'VVS1', stoneCarat: 1.5, weightGrams: 4.3, price: 850000, stockQty: 1, isDefault: false },
    { id: '3', sku: 'DIA-RNG-001-PLAT-950-16', metal: 'PLATINUM', purity: '950', size: '16', stoneType: 'DIAMOND', stoneQuality: 'VVS1', stoneCarat: 1.5, weightGrams: 4.4, price: 850000, stockQty: 0, isDefault: false },
    { id: '4', sku: 'DIA-RNG-001-WHITE-18K-12', metal: 'WHITE_GOLD', purity: '18K', size: '12', stoneType: 'DIAMOND', stoneQuality: 'VVS1', stoneCarat: 1.5, weightGrams: 3.8, price: 795000, stockQty: 1, isDefault: false },
    { id: '5', sku: 'DIA-RNG-001-YELLOW-18K-12', metal: 'YELLOW_GOLD', purity: '18K', size: '12', stoneType: 'DIAMOND', stoneQuality: 'VVS1', stoneCarat: 1.5, weightGrams: 3.8, price: 795000, stockQty: 1, isDefault: false },
    { id: '6', sku: 'DIA-RNG-001-ROSE-18K-12', metal: 'ROSE_GOLD', purity: '18K', size: '12', stoneType: 'DIAMOND', stoneQuality: 'VVS1', stoneCarat: 1.5, weightGrams: 3.8, price: 795000, stockQty: 1, isDefault: false },
  ],
  gemstones: [
    { id: '1', gemstoneId: 'diamond', caratWeight: 1.5, count: 1, settingType: 'PRONG', position: 'CENTER', isPrimary: true },
  ],
  makingChargesPerGram: 500,
  gstRate: 3,
};

const metalOptions = [
  { value: 'YELLOW_GOLD', label: 'Yellow Gold', color: '#C9A24B' },
  { value: 'WHITE_GOLD', label: 'White Gold', color: '#E8E8F0' },
  { value: 'ROSE_GOLD', label: 'Rose Gold', color: '#B76E79' },
  { value: 'PLATINUM', label: 'Platinum', color: '#E5E4E2' },
];

const purityOptions = [
  { value: '24K', label: '24K (999)', multiplier: 1.0 },
  { value: '22K', label: '22K (916)', multiplier: 0.916 },
  { value: '18K', label: '18K (750)', multiplier: 0.75 },
  { value: '14K', label: '14K (585)', multiplier: 0.585 },
  { value: '925', label: '925 Sterling', multiplier: 0.925 },
  { value: '950', label: '950 Platinum', multiplier: 0.95 },
];

const sizeOptions = ['10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'];

export default function ProductPage() {
  const [selectedImages, setSelectedImages] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(mockProduct.variants[0]);
  const [activeTab, setActiveTab] = useState('details');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showQuickView, setShowQuickView] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  const { animate } = useAnimeScope();
  const thumbsRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const { addItem: addToCart } = useCartStore();
  const { addItem: addToWishlist, isInWishlist } = useWishlistStore();
  const [toastMessage, setToastMessage] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const inWishlist = isInWishlist(mockProduct.id);

  // Calculate price breakdown
  const priceBreakdown = useMemo(() => {
    const variant = selectedVariant;
    const goldRate = 6350; // Current 24K gold rate per gram
    const purityMultiplier = purityOptions.find(p => p.value === variant.purity)?.multiplier || 1;
    const goldValue = variant.weightGrams * purityMultiplier * goldRate;
    const makingCharges = variant.weightGrams * 500;
    const subtotal = variant.price;
    const gst = subtotal * 0.03;
    const total = subtotal + gst;
    
    return {
      goldValue: Math.round(goldValue),
      makingCharges: Math.round(makingCharges),
      subtotal: Math.round(subtotal),
      gst: Math.round(gst),
      total: Math.round(total),
    };
  }, [selectedVariant]);

  // Stagger animation on mount
  useEffect(() => {
    const sections = document.querySelectorAll('[data-reveal-section]');
    staggerIn(Array.from(sections), {
      startDelay: 0.1,
      staggerDelay: 0.1,
      translateY: 30,
      duration: 600,
    });
  }, []);

  const handleAddToCart = () => {
    if (selectedVariant.stockQty <= 0) {
      showToast('This variant is out of stock', 'error');
      return;
    }
    
    addToCart({
      productId: mockProduct.id,
      variantId: selectedVariant.id,
      quantity,
      price: selectedVariant.price,
    });
    
    showToast(`${mockProduct.name} added to cart!`, 'success');
  };

  const handleToggleWishlist = () => {
    if (inWishlist) {
      // Remove from wishlist
    } else {
      addToWishlist({
        productId: mockProduct.id,
        variantId: selectedVariant.id,
        notifyMe: false,
      });
      showToast('Added to wishlist!', 'success');
    }
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const discountPercent = mockProduct.compareAtPrice 
    ? Math.round((1 - mockProduct.price / mockProduct.compareAtPrice) * 100) 
    : 0;

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Toast */}
        {toastMessage && (
          <div className="fixed bottom-4 right-4 z-50 animate-slide-up">
            <div className={cn(
              'px-6 py-4 rounded-xl shadow-elevation-4 flex items-center gap-3',
              toastMessage.type === 'success' 
                ? 'bg-emerald-600 text-white' 
                : 'bg-rose-600 text-white'
            )}
            role="alert"
          >
            <span className="flex-1">{toastMessage.message}</span>
            <button onClick={() => setToastMessage(null)} className="p-1 hover:bg-white/20 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Breadcrumb */}
        <nav className="py-4 border-b border-border" aria-label="Breadcrumb">
          <div className="container-custom">
            <Breadcrumb 
              items={[
                { label: 'Home', href: '/' },
                { label: 'Shop', href: '/shop' },
                { label: mockProduct.category.name, href: `/shop/category/${mockProduct.category.slug}` },
                { label: mockProduct.name, current: true },
              ]} 
            />
          </div>
        </nav>

        <main className="py-8 lg:py-12">
          <div className="container-custom">
            {/* Product Grid */}
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
              {/* Gallery */}
              <div className="space-y-4" data-reveal-section>
                {/* Main Image */}
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
                  <Image
                    src={mockProduct.images[selectedImages].url}
                    alt={mockProduct.images[selectedImages].alt}
                    fill
                    className="object-cover transition-transform duration-500 hover:scale-105"
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                  
                  {/* AR Badge */}
                  <div className="absolute top-4 right-4">
                    <button
                      onClick={() => setShowQuickView(true)}
                      className="btn-gold btn-sm data-magnetic data-gold-shimmer flex items-center gap-2"
                      aria-label="View in AR"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span className="hidden sm:inline">View in AR</span>
                    </button>
                  </div>

                  {/* Wishlist */}
                  <button
                    onClick={handleToggleWishlist}
                    className={cn(
                      'absolute top-4 left-4 p-2 rounded-full bg-background/90 backdrop-blur-sm',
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

                  {/* Share */}
                  <button
                    className="absolute top-4 right-4 p-2 rounded-full bg-background/90 backdrop-blur-sm text-ivory-200/80 hover:text-primary transition-colors"
                    aria-label="Share product"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Thumbnails */}
                <div 
                  ref={thumbsRef}
                  className="flex gap-2 overflow-x-auto scrollbar-hide pb-2"
                  role="list"
                  aria-label="Product images"
                >
                  {mockProduct.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImages(index)}
                      className={cn(
                        'product-gallery-thumb relative flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all',
                        index === selectedImages ? 'border-primary' : 'border-transparent hover:border-primary/50'
                      )}
                      aria-label={`View image ${index + 1}`}
                      aria-current={index === selectedImages ? 'true' : 'false'}
                    >
                      <Image
                        src={image.url}
                        alt={image.alt}
                        width={80}
                        height={80}
                        className="product-gallery-thumb-img"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Info */}
              <div className="space-y-6" data-reveal-section>
                {/* Badges & Category */}
                <div className="flex flex-wrap items-center gap-3">
                  <Link 
                    href={`/shop/category/${mockProduct.category.slug}`}
                    className="text-caption text-muted-foreground uppercase tracking-wider hover:text-primary transition-colors"
                  >
                    {mockProduct.category.name}
                  </Link>
                  {mockProduct.collection && (
                    <>
                      <span className="text-muted-foreground">/</span>
                      <Link 
                        href={`/collections/${mockProduct.collection.slug}`}
                        className="text-caption text-primary hover:underline"
                      >
                        {mockProduct.collection.name}
                      </Link>
                    </>
                  )}
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-2">
                  {mockProduct.isNew && (
                    <span className="badge badge-primary">New</span>
                  )}
                  {mockProduct.isBestseller && (
                    <span className="badge badge-gold">Bestseller</span>
                  )}
                  {mockProduct.badge && !mockProduct.isNew && !mockProduct.isBestseller && (
                    <span className="badge badge-outline">{mockProduct.badge}</span>
                  )}
                  {discountPercent > 0 && (
                    <span className="badge badge-rose">-{discountPercent}%</span>
                  )}
                </div>

                {/* Title */}
                <h1 className="font-display text-display-sm lg:text-display-md text-foreground">
                  {mockProduct.name}
                </h1>

                {/* SKU */}
                <p className="text-caption text-muted-foreground">SKU: {mockProduct.sku}</p>

                {/* Rating */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="font-heading text-heading-sm text-foreground">{mockProduct.rating.toFixed(1)}</span>
                  </div>
                  <span className="text-body text-muted-foreground">({mockProduct.reviewCount} reviews)</span>
                  <Link href="#reviews" className="text-body text-primary hover:underline">
                    Write a review
                  </Link>
                </div>

                {/* Price */}
                <div className="flex flex-wrap items-baseline gap-4">
                  <span className="font-display text-display-sm text-primary">
                    {formatPrice(selectedVariant.price)}
                  </span>
                  {mockProduct.compareAtPrice && (
                    <span className="text-body-lg text-muted-foreground line-through">
                      {formatPrice(mockProduct.compareAtPrice)}
                    </span>
                  )}
                  {discountPercent > 0 && (
                    <span className="badge badge-rose px-3 py-1">
                      -{discountPercent}% OFF
                    </span>
                  )}
                </div>

                {/* Price Breakdown */}
                <details className="group bg-muted/50 rounded-xl p-4 border border-border">
                  <summary className="flex items-center justify-between cursor-pointer list-none">
                    <span className="font-medium text-body text-foreground">Price Breakdown</span>
                    <ChevronDown className="w-5 h-5 text-muted-foreground transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="mt-4 grid grid-cols-2 gap-4 text-body-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Gold Value ({selectedVariant.weightGrams}g × {purityOptions.find(p => p.value === selectedVariant.purity)?.label})</span>
                      <span className="font-medium">{formatPrice(priceBreakdown.goldValue)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Making Charges ({selectedVariant.weightGrams}g × ₹500/g)</span>
                      <span className="font-medium">{formatPrice(priceBreakdown.makingCharges)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Stone Value</span>
                      <span className="font-medium">Included</span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-2">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">{formatPrice(priceBreakdown.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">GST (3%)</span>
                      <span className="font-medium">{formatPrice(priceBreakdown.gst)}</span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-2 font-heading">
                      <span>Total</span>
                      <span className="text-primary">{formatPrice(priceBreakdown.total)}</span>
                    </div>
                  </div>
                </details>

                {/* Variant Selection */}
                <div className="space-y-6" data-reveal-section>
                  {/* Metal */}
                  <div>
                    <label className="block text-body-sm font-medium text-foreground mb-3">Metal</label>
                    <div className="flex flex-wrap gap-3">
                      {metalOptions.map(metal => (
                        <button
                          key={metal.value}
                          onClick={() => {
                            const newVariant = mockProduct.variants.find(v => v.metal === metal.value && v.purity === selectedVariant.purity);
                            if (newVariant) setSelectedVariant(newVariant);
                          }}
                          className={cn(
                            'flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all',
                            selectedVariant.metal === metal.value
                              ? 'border-primary bg-primary/5 text-primary'
                              : 'border-border hover:border-primary/50 text-foreground'
                          )}
                          style={{ borderColor: metal.color }}
                        >
                          <span 
                            className="w-8 h-8 rounded-full flex items-center justify-center text-ivory-100 font-medium text-sm"
                            style={{ backgroundColor: metal.color }}
                          >
                            {metal.label.charAt(0)}
                          </span>
                          <span className="font-medium">{metal.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Purity */}
                  <div>
                    <label className="block text-body-sm font-medium text-foreground mb-3">Purity</label>
                    <div className="flex flex-wrap gap-2">
                      {purityOptions.map(purity => (
                        <button
                          key={purity.value}
                          onClick={() => {
                            const newVariant = mockProduct.variants.find(v => v.metal === selectedVariant.metal && v.purity === purity.value);
                            if (newVariant) setSelectedVariant(newVariant);
                          }}
                          className={cn(
                            'px-4 py-2 rounded-lg border-2 text-body-sm font-medium transition-all',
                            selectedVariant.purity === purity.value
                              ? 'border-primary bg-primary/5 text-primary'
                              : 'border-border hover:border-primary/50 text-foreground'
                          )}
                        >
                          {purity.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size */}
                  <div>
                    <label className="block text-body-sm font-medium text-foreground mb-3">
                      Ring Size
                      <SizeGuide 
                        onSizeSelect={(size) => {
                          const newVariant = mockProduct.variants.find(v => v.metal === selectedVariant.metal && v.purity === selectedVariant.purity && v.size === size);
                          if (newVariant) setSelectedVariant(newVariant);
                        }}
                        currentSize={selectedVariant.size}
                      />
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {sizeOptions.map(size => (
                        <button
                          key={size}
                          onClick={() => {
                            const newVariant = mockProduct.variants.find(v => v.metal === selectedVariant.metal && v.purity === selectedVariant.purity && v.size === size);
                            if (newVariant) setSelectedVariant(newVariant);
                          }}
                          disabled={!mockProduct.variants.some(v => v.metal === selectedVariant.metal && v.purity === selectedVariant.purity && v.size === size && v.stockQty > 0)}
                          className={cn(
                            'w-12 h-12 rounded-lg border-2 text-body font-medium transition-all',
                            selectedVariant.size === size
                              ? 'border-primary bg-primary/5 text-primary'
                              : 'border-border hover:border-primary/50 text-foreground disabled:opacity-30 disabled:cursor-not-allowed'
                          )}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                    {mockProduct.variants.some(v => v.metal === selectedVariant.metal && v.purity === selectedVariant.purity && v.size === selectedVariant.size && v.stockQty === 0) && (
                      <p className="mt-2 text-body-sm text-rose-500">Selected size is out of stock</p>
                    )}
                  </div>
                </div>

                {/* Quantity Selector */}
                <div className="flex items-center gap-4" data-reveal-section>
                  <label className="text-body-sm font-medium text-foreground">Quantity</label>
                  <div className="flex items-center border border-border rounded-lg overflow-hidden">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-4 py-3 bg-muted/50 hover:bg-muted transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Math.min(parseInt(e.target.value) || 1, selectedVariant.stockQty)))}
                      className="w-16 text-center border-none bg-transparent focus:outline-none text-body font-medium"
                      min="1"
                      max={selectedVariant.stockQty}
                    />
                    <button
                      onClick={() => setQuantity(Math.min(selectedVariant.stockQty, quantity + 1))}
                      className="px-4 py-3 bg-muted/50 hover:bg-muted transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                  <span className="text-caption text-muted-foreground">
                    Max {selectedVariant.stockQty} available
                  </span>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-border" data-reveal-section>
                  <button
                    onClick={handleAddToCart}
                    disabled={selectedVariant.stockQty <= 0}
                    className="btn-gold btn-lg flex-1 data-magnetic data-gold-shimmer flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    {selectedVariant.stockQty <= 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                  <button
                    onClick={handleToggleWishlist}
                    className={cn(
                      'btn-outline flex-1 flex items-center justify-center gap-2',
                      inWishlist ? 'text-rose-500 border-rose-500' : ''
                    )}
                    aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                  >
                    <Heart 
                      className="w-5 h-5" 
                      strokeWidth={inWishlist ? 0 : 2}
                      fill={inWishlist ? 'currentColor' : 'none'}
                    />
                    <span>{inWishlist ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

                {/* Trust Badges */}
                <div className="flex flex-wrap items-center justify-center gap-6 py-6 border-t border-border" data-reveal-section>
                  <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
                    <Shield className="w-5 h-5 text-primary" />
                    <span>BIS Hallmarked</span>
                  </div>
                  <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
                    <Truck className="w-5 h-5 text-primary" />
                    <span>Free Shipping ₹50K+</span>
                  </div>
                  <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
                    <RotateCcw className="w-5 h-5 text-primary" />
                    <span>30-Day Returns</span>
                  </div>
                  <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
                    <Crown className="w-5 h-5 text-primary" />
                    <span>Lifetime Warranty</span>
                  </div>
                </div>

                {/* Delivery & Services */}
                <div className="bg-muted/50 rounded-xl p-6" data-reveal-section>
                  <h3 className="font-heading text-heading-sm mb-4">Delivery & Services</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <Truck className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-body-sm">Free Shipping</p>
                        <p className="text-body-sm text-muted-foreground">On orders above ₹50,000</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-body-sm">BIS Hallmarked</p>
                        <p className="text-body-sm text-muted-foreground">Government certified purity</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <RotateCcw className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-body-sm">Easy Returns</p>
                        <p className="text-body-sm text-muted-foreground">30-day return policy</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Crown className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-body-sm">Lifetime Warranty</p>
                        <p className="text-body-sm text-muted-foreground">On manufacturing defects</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Product Tabs */}
          <ProductTabs 
            product={mockProduct}
            selectedVariant={selectedVariant}
            priceBreakdown={priceBreakdown}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />

          {/* Reviews */}
          <Reviews 
            productId={mockProduct.id}
            rating={mockProduct.rating}
            reviewCount={mockProduct.reviewCount}
          />

          {/* Related Products */}
          <RelatedProducts 
            currentProductId={mockProduct.id}
            categorySlug={mockProduct.category.slug}
          />
        </main>
      </div>
    </Layout>
  );
}