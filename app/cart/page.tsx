'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Trash2, Minus, Plus, Shield, Truck, RotateCcw, Crown, Sparkles, ArrowRight, Loader2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { magneticButton, goldShimmer, staggerIn } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic, useGoldShimmer } from '@/animations/anime-toolkit';
import { useCartStore } from '@/store';
import { Layout } from '@/components/layout/MainLayout';
import { ProductCard } from '@/components/shop/ProductCard';

const shippingThreshold = 50000;
const baseShipping = 500;

export default function CartPage() {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    getTotalItems,
    getSubtotal,
    syncFromServer,
  } = useCartStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const { animate } = useAnimeScope();

  const subtotal = getSubtotal();
  const discount = couponDiscount;
  const shipping = subtotal - discount > shippingThreshold ? 0 : baseShipping;
  const tax = Math.round((subtotal - discount + shipping) * 0.03);
  const total = subtotal - discount + shipping + tax;

  // Stagger animation on mount
  useEffect(() => {
    const sections = document.querySelectorAll('[data-reveal-section]');
    staggerIn(Array.from(sections), {
      startDelay: 0.1,
      staggerDelay: 0.1,
      translateY: 20,
      duration: 500,
    });
  }, []);

  // Load cart from server on mount
  useEffect(() => {
    const loadCart = async () => {
      try {
        const response = await fetch('/api/cart');
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data.items) {
            syncFromServer(data.data.items);
          }
        }
      } catch (err) {
        console.error('Failed to load cart:', err);
      }
    };
    loadCart();
  }, [syncFromServer]);

  const handleUpdateQuantity = async (variantId: string, quantity: number) => {
    if (quantity < 1) {
      removeItem(variantId);
      return;
    }
    updateQuantity(variantId, quantity);
    
    // Sync with server
    try {
      await fetch('/api/cart', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variantId, quantity }),
      });
    } catch (err) {
      console.error('Failed to update cart:', err);
    }
  };

  const handleRemoveItem = (variantId: string) => {
    removeItem(variantId);
    
    // Sync with server
    fetch('/api/cart', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ variantId }),
    }).catch(console.error);
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    
    setIsApplyingCoupon(true);
    setCouponError('');

    try {
      const response = await fetch('/api/cart/coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode.trim().toUpperCase() }),
      });

      const data = await response.json();

      if (!response.ok) {
        setCouponError(data.error || 'Invalid coupon code');
        return;
      }

      setAppliedCoupon(couponCode.trim().toUpperCase());
      setCouponDiscount(data.discount || 0);
      setCouponCode('');
    } catch (err) {
      setCouponError('Failed to apply coupon');
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
  };

  const subtotalAfterDiscount = subtotal - couponDiscount;
  const shippingCost = subtotalAfterDiscount > shippingThreshold ? 0 : baseShipping;
  const taxAmount = Math.round((subtotalAfterDiscount + shippingCost) * 0.03);
  const grandTotal = subtotalAfterDiscount + shipping + taxAmount;

  if (items.length === 0) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <div className="text-center space-y-8">
            <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-12 h-12 text-primary" />
            </div>
            <h1 className="font-display text-display-sm text-foreground">Your Cart is Empty</h1>
            <p className="text-body text-muted-foreground max-w-sm mx-auto">
              Looks like you haven't added any jewellery yet. Start exploring our collections!
            </p>
            <Link href="/shop" className="btn-gold btn-lg data-magnetic data-gold-shimmer inline-flex">
              <Sparkles className="w-5 h-5 mr-2" />
              Start Shopping
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Page Header */}
        <section className="pt-32 pb-8 lg:pt-40 lg:pb-12 bg-gradient-to-b from-primary/5 via-background to-background">
          <div className="container-custom">
            <h1 className="font-display text-display-md lg:text-display-lg text-foreground mb-2">Shopping Cart</h1>
            <p className="text-body-lg text-muted-foreground">
              {getTotalItems()} item{getTotalItems() !== 1 ? 's' : ''} in your cart
            </p>
          </div>
        </section>

        <section className="section lg:section-sm">
          <div className="container-custom">
            <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-6" data-reveal-section>
                {items.map((item, index) => (
                  <CartItemCard
                    key={item.variantId}
                    item={item}
                    index={index}
                    onUpdateQuantity={handleUpdateQuantity}
                    onRemove={handleRemoveItem}
                  />
                ))}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="sticky top-24 space-y-6" data-reveal-section>
                  {/* Coupon */}
                  <div className="bg-background border border-border rounded-xl p-6">
                    <h3 className="font-heading text-heading-sm mb-4">Promo Code</h3>
                    
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                          <span className="font-medium text-emerald-800">{appliedCoupon}</span>
                        </div>
                        <span className="font-heading text-emerald-800">
                          -{formatPrice(couponDiscount)}
                        </span>
                        <button
                          onClick={handleRemoveCoupon}
                          className="p-1 text-rose-500 hover:text-rose-700 transition-colors"
                          aria-label="Remove coupon"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleApplyCoupon} className="flex gap-2">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          placeholder="Enter promo code"
                          className="flex-1 input-base"
                          disabled={isApplyingCoupon}
                          placeholder="ENTER CODE"
                        />
                        <button
                          type="submit"
                          disabled={isApplyingCoupon || !couponCode.trim()}
                          className="btn-primary whitespace-nowrap"
                        >
                          Apply
                        </button>
                      </form>
                    )}
                    {couponError && (
                      <p className="mt-2 text-body-sm text-rose-500">{couponError}</p>
                    )}
                  </div>

                  {/* Order Summary */}
                  <div className="bg-background border border-border rounded-xl p-6">
                    <h3 className="font-heading text-heading-sm mb-4">Order Summary</h3>
                    <dl className="space-y-3 text-body-sm">
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Subtotal</dt>
                        <dd className="font-medium">{formatPrice(subtotal)}</dd>
                      </div>
                      {couponDiscount > 0 && (
                        <div className="flex justify-between text-emerald-600">
                          <dt className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4" />
                            Discount ({appliedCoupon})
                          </dt>
                          <dd className="font-medium">-{formatPrice(couponDiscount)}</dd>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Shipping</dt>
                        <dd className="font-medium">
                          {shippingCost === 0 ? (
                            <span className="text-emerald-600 font-medium">FREE</span>
                          ) : (
                            formatPrice(shippingCost)
                          )}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Tax (3%)</dt>
                        <dd className="font-medium">{formatPrice(taxAmount)}</dd>
                      </div>
                    </dl>
                    <div className="border-t border-border pt-4 mt-4">
                      <div className="flex justify-between text-heading-sm font-heading">
                        <dt>Total</dt>
                        <dd className="text-primary">{formatPrice(grandTotal)}</dd>
                      </div>
                    </div>
                    <p className="mt-4 text-caption text-muted-foreground text-center">
                      Taxes and shipping calculated at checkout
                    </p>
                  </div>

                  {/* Trust Badges */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                      <Shield className="w-5 h-5 text-primary" />
                      <span className="text-caption text-muted-foreground">BIS Hallmarked</span>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                      <Truck className="w-5 h-5 text-primary" />
                      <span className="text-caption text-muted-foreground">Free Shipping ₹50K+</span>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                      <RotateCcw className="w-5 h-5 text-primary" />
                      <span className="text-caption text-muted-foreground">30-Day Returns</span>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                      <Crown className="w-5 h-5 text-primary" />
                      <span className="text-caption text-muted-foreground">Lifetime Warranty</span>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <Link
                    href="/checkout"
                    className="btn-gold btn-lg w-full data-magnetic data-gold-shimmer flex items-center justify-center gap-2"
                  >
                    <ArrowRight className="w-5 h-5" />
                    Proceed to Checkout
                  </Link>

                  <p className="text-caption text-muted-foreground text-center">
                    Secure checkout with Razorpay & Stripe
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Continue Shopping */}
        <section className="section lg:section-sm bg-muted/30">
          <div className="container-custom">
            <h2 className="font-display text-display-sm text-center mb-8" data-reveal-section>
              <span className="text-gold-gradient">You May Also Like</span>
            </h2>
            <ProductGrid
              products={[]} // Would fetch from API
              loading={false}
              columns={{ base: 1, sm: 2, lg: 4 }}
            />
          </div>
        </section>
      </main>
    </Layout>
  );
}

// ============================================
// Cart Item Card Component
// ============================================

interface CartItemCardProps {
  item: {
    id: string;
    productId: string;
    variantId: string;
    quantity: number;
    price: number;
    product: {
      name: string;
      slug: string;
      images: Array<{ url: string; alt: string }>;
      category: { name: string; slug: string };
    };
    variant: {
      metal: string;
      purity: string;
      size?: string;
      stoneType?: string;
    };
  };
  index: number;
  onUpdateQuantity: (variantId: string, quantity: number) => void;
  onRemove: (variantId: string) => void;
}

function CartItemCard({ item, index, onUpdateQuantity, onRemove }: CartItemCardProps) {
  const { animate } = useAnimeScope();
  const cardRef = useRef<HTMLDivElement>(null);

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

  const handleQuantityChange = (delta: number) => {
    const newQty = item.quantity + delta;
    if (newQty >= 1) {
      onUpdateQuantity(item.variantId, newQty);
    }
  };

  return (
    <article
      ref={cardRef}
      className="product-card group flex gap-4 p-4 bg-background border border-border rounded-xl"
      style={{ opacity: 0, transform: 'translateY(30px)' }}
    >
      <Link href={`/product/${item.product.slug}`} className="relative aspect-square w-24 flex-shrink-0 overflow-hidden rounded-lg" aria-label={item.product.name}>
        <Image
          src={item.product.images[0]?.url}
          alt={item.product.images[0]?.alt || item.product.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="96px"
        />
      </Link>

      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <Link href={`/product/${item.product.slug}`} className="block">
            <p className="text-caption text-muted-foreground uppercase tracking-wider mb-1">{item.product.category.name}</p>
            <h3 className="font-heading text-heading-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors">{item.product.name}</h3>
          </Link>
          <div className="flex items-center gap-2 text-caption text-muted-foreground mt-2">
            <span className="px-2 py-1 rounded bg-muted">{item.variant.metal.replace('_', ' ')}</span>
            <span className="px-2 py-1 rounded bg-muted">{item.variant.purity}</span>
            {item.variant.size && (
              <span className="px-2 py-1 rounded bg-muted">Size {item.variant.size}</span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleQuantityChange(-1)}
              className="p-1.5 rounded-lg bg-muted hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-10 text-center font-medium text-body">{item.quantity}</span>
            <button
              onClick={() => handleQuantityChange(1)}
              className="p-1.5 rounded-lg bg-muted hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="text-right">
            <p className="font-heading text-heading-sm text-primary">{formatPrice(item.price * item.quantity)}</p>
            <button
              onClick={() => onRemove(item.variantId)}
              className="text-caption text-muted-foreground hover:text-rose-500 transition-colors mt-1 block"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

// Need to import CheckCircle
import { CheckCircle } from 'lucide-react';

export default CartPage;