'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Star, ChevronLeft, ChevronRight, Quote, Shield, Truck, RotateCcw, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

interface Testimonial {
  id: string;
  author: string;
  location: string;
  avatar?: string;
  rating: number;
  title: string;
  content: string;
  product?: {
    name: string;
    image: string;
    slug: string;
  };
  date: string;
  verified: boolean;
}

const mockTestimonials: Testimonial[] = [
  {
    id: '1',
    author: 'Priya Sharma',
    location: 'Mumbai, Maharashtra',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
    rating: 5,
    title: 'Absolutely breathtaking!',
    content: 'I ordered the Maharani Bridal Necklace Set for my wedding and it exceeded all expectations. The craftsmanship is impeccable - every tiny detail is perfect. The polki diamonds sparkle like stars and the ruby/emerald combination is exactly as shown. The team even helped me with custom sizing for the maang tikka. Will be a family heirloom for generations.',
    product: {
      name: 'Maharani Bridal Necklace Set',
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400',
      slug: 'maharani-bridal-necklace-set',
    },
    date: '2024-01-15',
    verified: true,
  },
  {
    id: '2',
    author: 'Rajesh Kumar',
    location: 'Delhi, NCR',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
    rating: 5,
    title: 'Perfect engagement ring',
    content: 'The Celestial Solitaire Ring is everything I hoped for and more. The 1.5ct GIA certified diamond has incredible fire and brilliance. The platinum setting is flawless. The buying experience was seamless - virtual consultation, detailed videos of the diamond, and delivery with insurance. My fiancée cries happy tears every time she looks at it.',
    product: {
      name: 'Celestial Solitaire Ring',
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400',
      slug: 'celestial-solitaire-ring',
    },
    date: '2024-02-20',
    verified: true,
  },
  {
    id: '3',
    author: 'Anita Desai',
    location: 'Ahmedabad, Gujarat',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
    rating: 5,
    title: 'Heirloom quality gold bangles',
    content: 'Purchased the 22K gold bangle pair for my mother\'s 60th birthday. The weight, finish, and traditional design are exactly what we wanted. They\'re substantial without being heavy, and the high polish hasn\'t dulled after months of daily wear. The BIS hallmark gives complete peace of mind. Packaging was beautiful too - felt like opening a treasure chest.',
    product: {
      name: 'Gold Bangle Set (Pair)',
      image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400',
      slug: 'gold-bangle-set-pair',
    },
    date: '2024-03-10',
    verified: true,
  },
  {
    id: '4',
    author: 'Vikram Singh',
    location: 'Bangalore, Karnataka',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
    rating: 5,
    title: 'Exceptional service & quality',
    content: 'Custom designed a navratna pendant for my wife\'s anniversary. The design consultation was thorough - they understood exactly what we wanted. The 3D render was spot on. Production took 3 weeks as promised. The final piece is stunning with all nine gemstones perfectly set. Comes with individual gem certificates. Worth every rupee.',
    product: {
      name: 'Navratna Pendant',
      image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=400',
      slug: 'navratna-pendant',
    },
    date: '2024-01-28',
    verified: true,
  },
  {
    id: '5',
    author: 'Meera Patel',
    location: 'Surat, Gujarat',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100',
    rating: 4,
    title: 'Beautiful but delivery delayed',
    content: 'The Antique Gold Jhumkas are gorgeous - the oxidised finish and pearl drops are exactly as pictured. Lightweight and comfortable for all-day wear. Only issue was delivery took 2 extra days due to courier issues, but customer service was proactive with updates and offered a goodwill gesture. Would definitely order again.',
    product: {
      name: 'Antique Gold Jhumka Earrings',
      image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=400',
      slug: 'antique-gold-jhumka-earrings',
    },
    date: '2024-02-14',
    verified: true,
  },
  {
    id: '6',
    author: 'Arjun Mehta',
    location: 'Pune, Maharashtra',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
    rating: 5,
    title: 'Diamond tennis bracelet - wow!',
    content: 'Bought the 3cttw Diamond Tennis Bracelet for our 10th anniversary. The flexible setting is brilliant - it moves naturally with the wrist. Diamonds are perfectly matched in color and clarity. The box clasp with safety latch is secure and easy to use. She wears it daily and it still looks brand new. Lifetime warranty gives total confidence.',
    product: {
      name: 'Diamond Tennis Bracelet',
      image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400',
      slug: 'diamond-tennis-bracelet',
    },
    date: '2024-03-05',
    verified: true,
  },
];

export function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);
  const { animate } = useAnimeScope();

  const itemsPerView = typeof window !== 'undefined' 
    ? window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1 
    : 3;

  // Auto-play carousel
  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => prev >= mockTestimonials.length - itemsPerView ? 0 : prev + 1);
    }, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, itemsPerView]);

  // Stagger animation
  useEffect(() => {
    const cards = cardsRef.current.filter(Boolean);
    if (cards.length > 0) {
      staggerIn(cards, {
        startDelay: 0.1,
        staggerDelay: 0.1,
        translateY: 20,
        duration: 600,
      });
    }
  }, [currentIndex]);

  const goToPrev = useCallback(() => {
    setCurrentIndex(prev => Math.max(0, prev - 1));
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  }, []);

  const goToNext = useCallback(() => {
    setCurrentIndex(prev => Math.min(mockTestimonials.length - itemsPerView, prev + 1));
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  }, [itemsPerView]);

  return (
    <section aria-labelledby="testimonials-heading">
      <div className="flex items-center justify-between mb-10 lg:mb-16">
        <div>
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium mb-4">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            Customer Stories
          </p>
          <h2 id="testimonials-heading" className="font-display text-display-md lg:text-display-lg text-foreground">
            <span className="text-gold-gradient">Trusted by</span> Thousands
          </h2>
        </div>
        <div className="hidden lg:flex items-center gap-3">
          <button
            onClick={goToPrev}
            disabled={currentIndex === 0}
            className="btn-ghost btn-icon p-2 hover:bg-accent transition-colors disabled:opacity-30"
            aria-label="Previous testimonial"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={goToNext}
            disabled={currentIndex >= mockTestimonials.length - itemsPerView}
            className="btn-ghost btn-icon p-2 hover:bg-accent transition-colors disabled:opacity-30"
            aria-label="Next testimonial"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Trust Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-10 lg:mb-16" data-reveal="stats">
        <TrustStat icon={Shield} value="BIS" label="Hallmarked" desc="Government Certified" />
        <TrustStat icon={Truck} value="Free" label="Shipping" desc="On Orders ₹50K+" />
        <TrustStat icon={RotateCcw} value="30" label="Days" desc="Easy Returns" />
        <TrustStat icon={Crown} value="Life" label="Warranty" desc="On All Jewellery" />
      </div>

      {/* Carousel */}
      <div className="relative">
        <div
          ref={trackRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          style={{
            transform: `translateX(${-currentIndex * (100 / itemsPerView)}%)`,
            transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          role="list"
          aria-label="Customer testimonials"
        >
          {mockTestimonials.map((testimonial, index) => (
            <TestimonialCard
              key={testimonial.id}
              ref={(el) => { cardsRef.current[index] = el; }}
              testimonial={testimonial}
              index={index}
            />
          ))}
        </div>

        {/* Mobile Navigation */}
        <div className="flex items-center justify-center gap-2 mt-8 lg:hidden">
          {mockTestimonials.slice(0, mockTestimonials.length - itemsPerView + 1).map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={cn(
                'w-2.5 h-2.5 rounded-full transition-all',
                i === currentIndex ? 'bg-primary w-8' : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
              )}
              aria-label={`Go to testimonial ${i + 1}`}
              aria-current={i === currentIndex ? 'true' : 'false'}
            />
          ))}
        </div>
      </div>

      <div className="text-center mt-10 lg:hidden">
        <button className="btn-outline btn-lg data-magnetic inline-flex items-center gap-2">
          Read All Reviews
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}

// ============================================
// Sub Components
// ============================================

function TrustStat({ icon: Icon, value, label, desc }: { icon: React.ComponentType<{ className?: string }>; value: string; label: string; desc: string }) {
  return (
    <div className="text-center p-4 rounded-xl bg-background border border-border hover:border-primary/50 transition-colors">
      <div className="flex h-12 w-12 items-center justify-center mx-auto mb-3 rounded-lg bg-primary/10 text-primary">
        <Icon className="w-6 h-6" />
      </div>
      <div className="font-display text-heading-md text-foreground">{value}</div>
      <div className="font-medium text-body-sm text-foreground">{label}</div>
      <div className="text-caption text-muted-foreground">{desc}</div>
    </div>
  );
}

function TestimonialCard({ testimonial, index }: { testimonial: Testimonial; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  useEffect(() => {
    if (!cardRef.current) return;
    const cleanup = magneticButton(cardRef.current, { strength: 0.05, range: 60 });
    return cleanup;
  }, []);

  return (
    <article
      ref={cardRef}
      className="testimonial-card group"
    >
      {/* Quote Icon */}
      <div className="absolute top-6 right-6 opacity-10">
        <Quote className="w-16 h-16 text-primary" />
      </div>

      {/* Rating */}
      <div className="flex items-center gap-1 mb-4">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={cn(
              'w-5 h-5',
              i < testimonial.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'
            )}
          />
        ))}
      </div>

      {/* Content */}
      <h4 className="font-heading text-heading-sm text-foreground mb-2">{testimonial.title}</h4>
      <p className="testimonial-quote text-body text-muted-foreground leading-relaxed mb-6">
        "{testimonial.content}"
      </p>

      {/* Product Reference */}
      {testimonial.product && (
        <a 
          href={`/product/${testimonial.product.slug}`}
          className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors mb-4"
        >
          <Image
            src={testimonial.product.image}
            alt={testimonial.product.name}
            width={60}
            height={60}
            className="w-12 h-12 rounded-lg object-cover"
          />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-body-sm text-foreground truncate">{testimonial.product.name}</p>
            <p className="text-caption text-muted-foreground">View Product</p>
          </div>
        </a>
      )}

      {/* Author */}
      <div className="testimonial-author">
        <div className="testimonial-avatar">
          {testimonial.avatar ? (
            <Image
              src={testimonial.avatar}
              alt={testimonial.author}
              width={48}
              height={48}
              className="avatar-gold-image"
            />
          ) : (
            <div className="avatar-gold-fallback">{testimonial.author[0]}</div>
          )}
        </div>
        <div>
          <p className="testimonial-name font-medium">{testimonial.author}</p>
          <p className="testimonial-role text-caption">{testimonial.location}</p>
        </div>
        {testimonial.verified && (
          <span className="badge badge-emerald ml-auto">
            <Shield className="w-3 h-3 mr-1" /> Verified Purchase
          </span>
        )}
      </div>

      {/* Date */}
      <p className="text-caption text-muted-foreground mt-4 text-right">
        {new Date(testimonial.date).toLocaleDateString('en-IN', { 
          day: 'numeric', 
          month: 'long', 
          year: 'numeric' 
        })}
      </p>
    </article>
  );
}

// Need to import ChevronRight
import { ChevronRight, ChevronLeft } from 'lucide-react';

export default Testimonials;