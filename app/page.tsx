'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight, Sparkles, Award, Truck, Shield, RotateCcw, Crown, Heart, Gem, Users, Instagram, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { brandConfig } from '@/config/brand';
import { useAnimeScope, staggerIn, revealText, magneticButton, goldShimmer, float, createScope, animate } from '@/animations/anime-toolkit';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

// Dynamic imports for 3D components
const HeroRing = dynamic(() => import('@/components/three/HeroRing').then(m => m.HeroRing), {
  ssr: false,
  loading: () => <HeroRingSkeleton />,
});

const GoldDustParticles = dynamic(() => import('@/components/three/GoldDustParticles').then(m => m.GoldDustParticles), {
  ssr: false,
});

const FeaturedCollections = dynamic(() => import('@/components/home/FeaturedCollections').then(m => m.FeaturedCollections), {
  ssr: false,
  loading: () => <CollectionsSkeleton />,
});

const TrendingProducts = dynamic(() => import('@/components/home/TrendingProducts').then(m => m.TrendingProducts), {
  ssr: false,
  loading: () => <ProductsSkeleton />,
});

const CraftsmanshipSection = dynamic(() => import('@/components/home/CraftsmanshipSection').then(m => m.CraftsmanshipSection), {
  ssr: false,
});

const Testimonials = dynamic(() => import('@/components/home/Testimonials').then(m => m.Testimonials), {
  ssr: false,
});

const InstagramFeed = dynamic(() => import('@/components/home/InstagramFeed').then(m => m.InstagramFeed), {
  ssr: false,
});

const Newsletter = dynamic(() => import('@/components/home/Newsletter').then(m => m.Newsletter), {
  ssr: false,
});

// Skeleton Components
function HeroRingSkeleton() {
  return (
    <div className="relative aspect-square max-w-lg mx-auto">
      <div className="absolute inset-0 bg-gradient-to-br from-muted via-muted/50 to-muted rounded-full animate-pulse" />
      <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent rounded-full" />
    </div>
  );
}

function CollectionsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-8 w-32 bg-muted rounded animate-pulse" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[4/5] bg-muted rounded-2xl animate-pulse" />
            <div className="h-5 w-3/4 bg-muted rounded animate-pulse" />
            <div className="h-4 w-1/2 bg-muted rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-8 w-32 bg-muted rounded animate-pulse" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-square bg-muted rounded-xl animate-pulse" />
            <div className="h-5 w-3/4 bg-muted rounded animate-pulse" />
            <div className="h-4 w-1/2 bg-muted rounded animate-pulse" />
            <div className="h-6 w-24 bg-muted rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Main Home Page
export default function HomePage() {
  const heroRef = useRef<HTMLSectionElement>(null);
  const { animate, timeline } = useAnimeScope();
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize animations on mount
  useEffect(() => {
    if (!heroRef.current) return;

    const tl = timeline();

    // Hero text reveal
    tl.add({
      targets: heroRef.current.querySelectorAll('[data-reveal="title"]'),
      translateY: [50, 0],
      opacity: [0, 1],
      duration: 1000,
      easing: 'easeOutExpo',
      delay: stagger(0.1, { start: 0.2 }),
    });

    tl.add({
      targets: heroRef.current.querySelectorAll('[data-reveal="subtitle"]'),
      translateY: [30, 0],
      opacity: [0, 1],
      duration: 800,
      easing: 'easeOutExpo',
    }, '-=600');

    tl.add({
      targets: heroRef.current.querySelectorAll('[data-reveal="cta"]'),
      translateY: [20, 0],
      opacity: [0, 1],
      scale: [0.95, 1],
      duration: 600,
      easing: 'easeOutExpo',
    }, '-=400');

    tl.add({
      targets: heroRef.current.querySelectorAll('[data-reveal="trust"]'),
      translateY: [20, 0],
      opacity: [0, 1],
      duration: 500,
      easing: 'easeOutExpo',
      delay: stagger(0.08),
    }, '-=300');

    // Floating animations for decorative elements
    animate({
      targets: heroRef.current.querySelectorAll('[data-float]'),
      translateY: [0, -15, 0],
      rotate: [0, 3, 0],
      duration: 4000,
      easing: 'easeInOutSine',
      delay: stagger(500),
      loop: true,
      direction: 'alternate',
    });

    // Gold shimmer on CTA
    const ctaButtons = heroRef.current.querySelectorAll('[data-gold-shimmer]');
    ctaButtons.forEach(btn => {
      goldShimmer(btn as HTMLElement);
    });

    // Magnetic effect on CTA buttons
    const magneticButtons = heroRef.current.querySelectorAll('[data-magnetic]');
    magneticButtons.forEach(btn => {
      magneticButton(btn as HTMLElement, { strength: 0.3, range: 100 });
    });

    // Stagger in for scroll sections
    const scrollSections = heroRef.current.querySelectorAll('[data-scroll-reveal]');
    if (scrollSections.length > 0) {
      staggerIn(Array.from(scrollSections), {
        startDelay: 0.2,
        staggerDelay: 0.1,
        translateY: 40,
        duration: 800,
      });
    }

    setIsLoaded(true);
  }, [animate, timeline]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main id="main-content">
        {/* Hero Section */}
        <section
          ref={heroRef}
          className="relative min-h-screen flex items-center justify-center overflow-hidden"
          aria-labelledby="hero-title"
        >
          {/* Background */}
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 bg-gradient-to-b from-ivory-50 via-background to-background" />
            <div className="absolute inset-0 bg-[url('/patterns/grain.png')] opacity-[0.02]" aria-hidden="true" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-to-br from-primary/10 via-transparent to-emerald/10 rounded-full blur-3xl" aria-hidden="true" />
          </div>

          {/* 3D Hero Ring */}
          <div className="relative z-10 flex items-center justify-center px-4 py-20">
            <div className="relative max-w-5xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                {/* 3D Ring */}
                <div className="relative aspect-square max-w-lg mx-auto lg:max-w-none">
                  <Suspense fallback={<HeroRingSkeleton />}>
                    <HeroRing />
                  </Suspense>
                  <GoldDustParticles count={150} spread={2} />
                  
                  {/* Floating decorative elements */}
                  <div 
                    className="absolute -top-4 -right-4 w-24 h-24 opacity-20" 
                    data-float
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-primary">
                      <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="1"/>
                      <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="0.5"/>
                    </svg>
                  </div>
                  <div 
                    className="absolute -bottom-8 -left-8 w-16 h-16 opacity-15" 
                    data-float
                    style={{ animationDelay: '1s' }}
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-emerald-600">
                      <polygon points="50,10 90,90 10,90" stroke="currentColor" strokeWidth="1"/>
                    </svg>
                  </div>
                </div>

                {/* Hero Content */}
                <div className="text-center lg:text-left space-y-8">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium" data-reveal="badge">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    New Collection: Bridal Splendor
                  </div>

                  <h1 
                    id="hero-title"
                    className="font-display text-display-xl lg:text-display-lg text-foreground" 
                    data-reveal="title"
                  >
                    <span className="block">Timeless Elegance,</span>
                    <span className="block text-gold-gradient">Crafted Forever</span>
                  </h1>

                  <p 
                    className="text-body-lg lg:text-body text-muted-foreground max-w-xl mx-auto lg:mx-0" 
                    data-reveal="subtitle"
                  >
                    Discover exquisite diamond, gold, and gemstone jewellery. 
                    Handcrafted with precision by master artisans. 
                    Free shipping, easy returns, lifetime warranty.
                  </p>

                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4" data-reveal="cta">
                    <Link
                      href="/collections/bridal-splendor"
                      className="btn-gold btn-lg data-magnetic data-gold-shimmer group relative overflow-hidden"
                      aria-label="Shop Bridal Collection"
                    >
                      <span className="relative z-10">Explore Bridal Collection</span>
                      <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/appointments"
                      className="btn-outline btn-lg data-magnetic"
                      aria-label="Book Appointment"
                    >
                      <Crown className="w-5 h-5 mr-2" aria-hidden="true" />
                      Book Appointment
                    </Link>
                  </div>

                  {/* Trust Indicators */}
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 lg:gap-8 pt-4" data-reveal="trust">
                    <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
                      <Shield className="w-5 h-5 text-primary" aria-hidden="true" />
                      <span>BIS Hallmarked</span>
                    </div>
                    <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
                      <Truck className="w-5 h-5 text-primary" aria-hidden="true" />
                      <span>Free Shipping ₹50K+</span>
                    </div>
                    <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
                      <RotateCcw className="w-5 h-5 text-primary" aria-hidden="true" />
                      <span>30-Day Returns</span>
                    </div>
                    <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
                      <Crown className="w-5 h-5 text-primary" aria-hidden="true" />
                      <span>Lifetime Warranty</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce" aria-hidden="true">
            <svg className="w-6 h-6 text-muted-foreground/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </section>

        {/* Gold Rate Ticker */}
        <GoldRateTicker />

        {/* Featured Collections */}
        <section className="section lg:section-lg" aria-labelledby="collections-heading">
          <div className="container-custom">
            <Suspense fallback={<CollectionsSkeleton />}>
              <FeaturedCollections />
            </Suspense>
          </div>
        </section>

        {/* Trending Products */}
        <section className="section lg:section-lg bg-muted/30" aria-labelledby="trending-heading">
          <div className="container-custom">
            <Suspense fallback={<ProductsSkeleton />}>
              <TrendingProducts />
            </Suspense>
          </div>
        </section>

        {/* Craftsmanship */}
        <section className="section lg:section-lg" aria-labelledby="craftsmanship-heading">
          <div className="container-custom">
            <Suspense fallback={<CraftsmanshipSkeleton />}>
              <CraftsmanshipSection />
            </Suspense>
          </div>
        </section>

        {/* Showroom Teaser */}
        <ShowroomTeaser />

        {/* Testimonials */}
        <section className="section lg:section-lg bg-muted/30" aria-labelledby="testimonials-heading">
          <div className="container-custom">
            <Suspense fallback={<TestimonialsSkeleton />}>
              <Testimonials />
            </Suspense>
          </div>
        </section>

        {/* Instagram Feed */}
        <section className="section lg:section-lg" aria-labelledby="instagram-heading">
          <div className="container-custom">
            <Suspense fallback={<InstagramSkeleton />}>
              <InstagramFeed />
            </Suspense>
          </div>
        </section>

        {/* Newsletter */}
        <section className="section lg:section-lg bg-onyx-900" aria-labelledby="newsletter-heading">
          <div className="container-custom">
            <Suspense fallback={<NewsletterSkeleton />}>
              <Newsletter />
            </Suspense>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

// ============================================
// Sub Components
// ============================================

function GoldRateTicker() {
  const rates = [
    { metal: '24K Gold (999)', price: 6350, change: 0.5 },
    { metal: '22K Gold (916)', price: 5820, change: 0.4 },
    { metal: '18K Gold (750)', price: 4760, change: 0.3 },
    { metal: 'Silver (999)', price: 78.5, change: -0.2 },
  ];

  return (
    <div className="gold-rate-ticker" role="region" aria-label="Live gold and silver rates">
      <div className="container-custom">
        <div className="flex items-center gap-8 lg:gap-16 overflow-hidden">
          <div className="flex items-center gap-4 text-body-sm font-medium text-primary whitespace-nowrap">
            <Gem className="w-5 h-5" aria-hidden="true" />
            <span>LIVE RATES</span>
          </div>
          <div className="flex items-center gap-8 lg:gap-16 animate-marquee" style={{ animationDuration: '30s' }}>
            {rates.map((rate, i) => (
              <div key={i} className="gold-rate-item flex-shrink-0">
                <span className="gold-rate-metal">{rate.metal}</span>
                <span className="gold-rate-price">₹{rate.price.toLocaleString('en-IN')}<span className="text-body-sm font-normal ml-1">/g</span></span>
                <span className={cn('gold-rate-change flex items-center gap-1', rate.change >= 0 ? 'gold-rate-change-positive' : 'gold-rate-change-negative')}>
                  {rate.change >= 0 ? '▲' : '▼'} {Math.abs(rate.change).toFixed(1)}%
                </span>
              </div>
            ))}
            {/* Duplicate for seamless loop */}
            {rates.map((rate, i) => (
              <div key={`${i}-dup`} className="gold-rate-item flex-shrink-0">
                <span className="gold-rate-metal">{rate.metal}</span>
                <span className="gold-rate-price">₹{rate.price.toLocaleString('en-IN')}<span className="text-body-sm font-normal ml-1">/g</span></span>
                <span className={cn('gold-rate-change flex items-center gap-1', rate.change >= 0 ? 'gold-rate-change-positive' : 'gold-rate-change-negative')}>
                  {rate.change >= 0 ? '▲' : '▼'} {Math.abs(rate.change).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ShowroomTeaser() {
  return (
    <section className="section lg:section-lg relative overflow-hidden" aria-labelledby="showroom-heading">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-emerald/5" aria-hidden="true" />
      <div className="container-custom relative">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium">
              <Sparkles className="w-4 h-4" />
              Experience Our Flagship
            </div>
            <h2 id="showroom-heading" className="font-display text-display-md lg:text-display-lg text-foreground">
              Step Inside Our <span className="text-gold-gradient">3D Showroom</span>
            </h2>
            <p className="text-body-lg text-muted-foreground">
              Explore our Mumbai flagship showroom in stunning 3D. Navigate through bridal, diamond, gold, and silver zones. 
              Book appointments, view products up close, and experience luxury like never before.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/showroom" className="btn-gold btn-lg data-magnetic data-gold-shimmer">
                Enter 3D Showroom
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link href="/floor-plan" className="btn-outline btn-lg data-magnetic">
                View Floor Plan
              </Link>
            </div>
            <div className="flex items-center gap-6 pt-4">
              <div className="flex items-center gap-2">
                <Award className="w-6 h-6 text-primary" />
                <div>
                  <p className="font-heading text-heading-sm">Award Winning</p>
                  <p className="text-body-sm text-muted-foreground">Best Retail Design 2024</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-6 h-6 text-primary" />
                <div>
                  <p className="font-heading text-heading-sm">10,000+</p>
                  <p className="text-body-sm text-muted-foreground">Happy Visitors</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="w-6 h-6 text-rose-500" />
                <div>
                  <p className="font-heading text-heading-sm">4.9/5</p>
                  <p className="text-body-sm text-muted-foreground">Customer Rating</p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-muted">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-emerald/10" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center p-8">
                <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <Sparkles className="w-12 h-12 text-primary" />
                </div>
                <p className="font-heading text-heading-md">3D Showroom Preview</p>
                <p className="text-body-sm text-muted-foreground mt-2">Click to enter the immersive experience</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Skeleton components for other sections
function CraftsmanshipSkeleton() {
  return (
    <div className="grid lg:grid-cols-2 gap-12 items-center">
      <div className="aspect-video bg-muted rounded-2xl animate-pulse" />
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-10 w-64 bg-muted rounded animate-pulse" />
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-6 bg-muted rounded animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

function TestimonialsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-8 w-32 bg-muted rounded animate-pulse" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="card-base p-6 space-y-4 animate-pulse">
            <div className="h-10 w-full bg-muted rounded" />
            <div className="h-6 w-3/4 bg-muted rounded" />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted" />
              <div className="space-y-1">
                <div className="h-4 w-24 bg-muted rounded" />
                <div className="h-3 w-16 bg-muted rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function InstagramSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-8 w-32 bg-muted rounded animate-pulse" />
      </div>
      <div className="instagram-grid">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="instagram-item aspect-square bg-muted rounded-xl animate-pulse" />
        ))}
      </div>
    </div>
  );
}

function NewsletterSkeleton() {
  return (
    <div className="max-w-2xl mx-auto text-center space-y-6 animate-pulse">
      <div className="h-8 w-64 bg-onyx-700 rounded mx-auto" />
      <div className="h-6 w-80 bg-onyx-700 rounded mx-auto" />
      <div className="flex items-center justify-center gap-2">
        <div className="h-12 w-64 bg-onyx-700 rounded" />
        <div className="h-12 w-24 bg-primary rounded" />
      </div>
    </div>
  );
}

export default HomePage;