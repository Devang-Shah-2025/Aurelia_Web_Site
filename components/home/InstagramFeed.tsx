'use client';

import { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Instagram, Heart, MessageSquare, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { brandConfig } from '@/config/brand';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

interface InstagramPost {
  id: string;
  image: string;
  likes: number;
  comments: number;
  caption: string;
  hashtags: string[];
  productSlug?: string;
  productName?: string;
  timestamp: string;
}

const mockPosts: InstagramPost[] = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=600',
    likes: 12400,
    comments: 234,
    caption: 'The Maharani Bridal Set - where heritage meets luxury. Every polki diamond tells a story of royal grandeur. ✨ #AureliaBridal #RoyalHeritage',
    hashtags: ['#AureliaBridal', '#RoyalHeritage', '#PolkiDiamonds'],
    productSlug: 'maharani-bridal-necklace-set',
    productName: 'Maharani Bridal Necklace Set',
    timestamp: '2024-03-15',
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600',
    likes: 8900,
    comments: 156,
    caption: 'Celestial Solitaire - 1.5ct of pure brilliance. GIA certified, ethically sourced, eternally beautiful. 💎 #AureliaDiamonds #Solitaire',
    hashtags: ['#AureliaDiamonds', '#Solitaire', '#GIAcertified'],
    productSlug: 'celestial-solitaire-ring',
    productName: 'Celestial Solitaire Ring',
    timestamp: '2024-03-12',
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600',
    likes: 6700,
    comments: 98,
    caption: 'Temple traditions reimagined. Our Heritage Temple Necklace with Lakshmi motifs - where devotion meets design. 🙏 #AureliaHeritage #TempleJewellery',
    hashtags: ['#AureliaHeritage', '#TempleJewellery', '#LakshmiMotif'],
    productSlug: 'heritage-temple-necklace',
    productName: 'Heritage Temple Necklace',
    timestamp: '2024-03-10',
  },
  {
    id: '4',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600',
    likes: 5400,
    comments: 87,
    caption: 'Modern minimalism at its finest. The Halo Diamond Pendant - versatile elegance for every occasion. ✨ #AureliaModern #EverydayLuxury',
    hashtags: ['#AureliaModern', '#EverydayLuxury', '#HaloDiamond'],
    productSlug: 'halo-diamond-pendant',
    productName: 'Halo Diamond Pendant',
    timestamp: '2024-03-08',
  },
  {
    id: '5',
    image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=600',
    likes: 4300,
    comments: 72,
    caption: 'Antique gold jhumkas - our bestseller for a reason. Handcrafted with ruby and pearl drops. Timeless beauty. 💫 #AureliaAntique #Jhumkas',
    hashtags: ['#AureliaAntique', '#Jhumkas', '#OxidisedGold'],
    productSlug: 'antique-gold-jhumka-earrings',
    productName: 'Antique Gold Jhumka Earrings',
    timestamp: '2024-03-05',
  },
  {
    id: '6',
    image: 'https://images.unsplash.com/photo-1603974719598-c0e4b08b4a7e?w=600',
    likes: 7800,
    comments: 134,
    caption: 'Bridal dreams come true. The Rani Haar with emerald drops - a masterpiece for your special day. 👑 #AureliaBridal #RaniHaar',
    hashtags: ['#AureliaBridal', '#RaniHaar', '#BridalJewellery'],
    productSlug: 'rani-haar-polki-emeralds',
    productName: 'Rani Haar with Polki & Emeralds',
    timestamp: '2024-03-01',
  },
  {
    id: '7',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600',
    likes: 3200,
    comments: 45,
    caption: 'Daily wear luxury. Our 18K gold cable chain - the perfect foundation for your pendant collection. 💛 #AureliaGold #DailyWear',
    hashtags: ['#AureliaGold', '#DailyWear', '#GoldChain'],
    productSlug: 'daily-wear-gold-chain',
    productName: 'Daily Wear Gold Chain',
    timestamp: '2024-02-28',
  },
  {
    id: '8',
    image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=600',
    likes: 9100,
    comments: 167,
    caption: 'Diamond Tennis Bracelet - 3cttw of continuous sparkle. The flexible setting moves with you. ✨ #AureliaDiamonds #TennisBracelet',
    hashtags: ['#AureliaDiamonds', '#TennisBracelet', '#DiamondJewellery'],
    productSlug: 'diamond-tennis-bracelet',
    productName: 'Diamond Tennis Bracelet',
    timestamp: '2024-02-25',
  },
  {
    id: '9',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600',
    likes: 5600,
    comments: 89,
    caption: 'Three-stone diamond ring - past, present, future. A symbol of eternal love in platinum. 💍 #AureliaEngagement #ThreeStone',
    hashtags: ['#AureliaEngagement', '#ThreeStone', '#PlatinumJewellery'],
    productSlug: 'three-stone-diamond-ring',
    productName: 'Three-Stone Diamond Ring',
    timestamp: '2024-02-20',
  },
  {
    id: '10',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600',
    likes: 4800,
    comments: 76,
    caption: 'Colombian Emerald Pendant - vivid green perfection. 3.2ct emerald cut surrounded by diamond bail. 💚 #AureliaGemstones #Emerald',
    hashtags: ['#AureliaGemstones', '#Emerald', '#ColombianEmerald'],
    productSlug: 'colombian-emerald-pendant',
    productName: 'Colombian Emerald Pendant',
    timestamp: '2024-02-15',
  },
];

export function InstagramFeed() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);
  const { animate } = useAnimeScope();

  const itemsPerView = typeof window !== 'undefined' 
    ? window.innerWidth >= 1280 ? 5 : window.innerWidth >= 1024 ? 4 : window.innerWidth >= 768 ? 3 : window.innerWidth >= 480 ? 2 : 1
    : 5;

  // Auto-scroll
  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => prev >= mockPosts.length - itemsPerView ? 0 : prev + 1);
    }, 4000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, itemsPerView]);

  // Stagger animation
  useEffect(() => {
    const cards = cardsRef.current.filter(Boolean);
    if (cards.length > 0) {
      staggerIn(cards, {
        startDelay: 0.05,
        staggerDelay: 0.05,
        translateY: 20,
        duration: 500,
      });
    }
  }, [currentIndex]);

  const goToPrev = () => {
    setCurrentIndex(prev => Math.max(0, prev - 1));
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 8000);
  };

  const goToNext = () => {
    setCurrentIndex(prev => Math.min(mockPosts.length - itemsPerView, prev + 1));
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 8000);
  };

  const formatCount = (count: number) => {
    if (count >= 10000) return `${(count / 1000).toFixed(1)}k`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
    return count.toString();
  };

  return (
    <section aria-labelledby="instagram-heading">
      <div className="flex items-center justify-between mb-10 lg:mb-16">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium">
            <Instagram className="w-4 h-4" />
            @aureliajewels
          </div>
          <div className="hidden sm:block">
            <h2 id="instagram-heading" className="font-display text-display-sm lg:text-display-md text-foreground">
              Our <span className="text-gold-gradient">Instagram</span> Gallery
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={goToPrev}
            disabled={currentIndex === 0}
            className="btn-ghost btn-icon p-2 hover:bg-accent transition-colors disabled:opacity-30 hidden sm:flex"
            aria-label="Previous posts"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={goToNext}
            disabled={currentIndex >= mockPosts.length - itemsPerView}
            className="btn-ghost btn-icon p-2 hover:bg-accent transition-colors disabled:opacity-30 hidden sm:flex"
            aria-label="Next posts"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <Link
            href={brandConfig.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline data-magnetic hidden sm:inline-flex"
          >
            Follow Us
            <ExternalLink className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </div>

      {/* Mobile Header */}
      <div className="flex items-center justify-between mb-6 lg:hidden">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium">
          <Instagram className="w-4 h-4" />
          @aureliajewels
        </div>
        <Link
          href={brandConfig.social.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline btn-sm"
        >
          Follow
        </Link>
      </div>

      {/* Feed */}
      <div className="relative">
        <div
          ref={trackRef}
          className="instagram-grid grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${itemsPerView}, 1fr)`,
            transform: `translateX(${-currentIndex * (100 / itemsPerView)}%)`,
            transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          role="list"
          aria-label="Instagram posts"
        >
          {mockPosts.map((post, index) => (
            <InstagramPostCard
              key={post.id}
              ref={(el) => { cardsRef.current[index] = el; }}
              post={post}
              index={index}
              formatCount={formatCount}
            />
          ))}
        </div>

        {/* Mobile Navigation Dots */}
        <div className="flex items-center justify-center gap-2 mt-6 lg:hidden">
          {mockPosts.slice(0, mockPosts.length - itemsPerView + 1).map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={cn(
                'w-2 h-2 rounded-full transition-all',
                i === currentIndex ? 'bg-primary w-6' : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
              )}
              aria-label={`View posts ${i * itemsPerView + 1}-${Math.min((i + 1) * itemsPerView, mockPosts.length)}`}
              aria-current={i === currentIndex ? 'true' : 'false'}
            />
          ))}
        </div>

        {/* Mobile Navigation Arrows */}
        <div className="flex items-center justify-center gap-4 mt-4 lg:hidden">
          <button
            onClick={goToPrev}
            disabled={currentIndex === 0}
            className="btn-ghost btn-icon p-2 disabled:opacity-30"
            aria-label="Previous posts"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={goToNext}
            disabled={currentIndex >= mockPosts.length - itemsPerView}
            className="btn-ghost btn-icon p-2 disabled:opacity-30"
            aria-label="Next posts"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center mt-10 lg:mt-16">
        <Link
          href={brandConfig.social.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline btn-lg data-magnetic inline-flex items-center gap-2"
        >
          <Instagram className="w-5 h-5" />
          Follow @aureliajewels
        </Link>
        <p className="text-body-sm text-muted-foreground mt-4">
          Join 250K+ followers for daily inspiration, behind-the-scenes, and exclusive offers
        </p>
      </div>
    </section>
  );
}

// ============================================
// Instagram Post Card
// ============================================

interface InstagramPostCardProps {
  post: InstagramPost;
  index: number;
  formatCount: (count: number) => string;
}

function InstagramPostCard({ post, index, formatCount }: InstagramPostCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const { animate } = useAnimeScope();

  useMagnetic(cardRef, { strength: 0.05, range: 50 });

  return (
    <article
      ref={cardRef}
      className="instagram-item group relative aspect-square overflow-hidden rounded-xl bg-muted"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link
        href={post.productSlug ? `/product/${post.productSlug}` : brandConfig.social.instagram}
        target={post.productSlug ? undefined : '_blank'}
        rel={post.productSlug ? undefined : 'noopener noreferrer'}
        className="block h-full"
        aria-label={post.caption}
      >
        <Image
          src={post.image}
          alt={`Instagram post: ${post.caption.slice(0, 50)}...`}
          fill
          className={cn(
            'instagram-image transition-transform duration-700',
            hovered && 'scale-105'
          )}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 20vw"
          placeholder="blur"
        />

        {/* Overlay */}
        <div className="instagram-overlay">
          <div className="p-4 w-full">
            {/* Engagement */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-4 text-ivory-100">
                <span className="flex items-center gap-1 text-body-sm">
                  <Heart className="w-4 h-4 fill-current" />
                  {formatCount(post.likes)}
                </span>
                <span className="flex items-center gap-1 text-body-sm">
                  <MessageSquare className="w-4 h-4" />
                  {formatCount(post.comments)}
                </span>
              </div>
              {post.productSlug && (
                <span className="badge badge-gold text-xs px-2 py-1">
                  Shop This Look
                </span>
              )}
            </div>

            {/* Caption */}
            <p className="text-body-sm text-ivory-100/90 line-clamp-3 mb-2">
              {post.caption}
            </p>

            {/* Hashtags */}
            <div className="flex flex-wrap gap-1">
              {post.hashtags.slice(0, 3).map((tag, i) => (
                <span key={i} className="text-caption text-ivory-100/70 hover:text-primary transition-colors cursor-pointer">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Product Tag */}
        {post.productName && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-onyx-900/90 backdrop-blur-sm rounded-lg p-3 text-center">
              <p className="text-caption text-ivory-200/70">Featured Product</p>
              <p className="font-medium text-body-sm text-ivory-100 truncate">{post.productName}</p>
            </div>
          </div>
        )}
      </Link>

      {/* Quick Actions */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0">
        <button className="p-2 rounded-full bg-onyx-900/90 backdrop-blur-sm text-ivory-100 hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Like">
          <Heart className="w-5 h-5" />
        </button>
        <button className="p-2 rounded-full bg-onyx-900/90 backdrop-blur-sm text-ivory-100 hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Comment">
          <MessageSquare className="w-5 h-5" />
        </button>
        <button className="p-2 rounded-full bg-onyx-900/90 backdrop-blur-sm text-ivory-100 hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Share">
          <ExternalLink className="w-5 h-5" />
        </button>
      </div>
    </article>
  );
}

export default InstagramFeed;