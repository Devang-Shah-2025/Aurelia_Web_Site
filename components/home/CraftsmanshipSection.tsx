'use client';

import { useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Sparkles, Award, Gem, Hammer, Eye, Heart, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerIn, revealText, magneticButton, goldShimmer } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic, useGoldShimmer } from '@/animations/anime-toolkit';

const craftSteps = [
  {
    number: '01',
    title: 'Design & Concept',
    description: 'Our master designers sketch each piece by hand, blending traditional motifs with contemporary aesthetics. Every design begins as a detailed gouache painting.',
    icon: Sparkles,
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800',
  },
  {
    number: '02',
    title: 'Metal Selection',
    description: 'We source only the finest 18K, 22K, and 24K gold, along with platinum and sterling silver. Each batch is tested for purity before entering our workshop.',
    icon: Gem,
    image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800',
  },
  {
    number: '03',
    title: 'Hand Fabrication',
    description: 'Skilled artisans shape, solder, and assemble each component by hand. Traditional techniques like filigree, granulation, and kundan setting are preserved.',
    icon: Hammer,
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800',
  },
  {
    number: '04',
    title: 'Stone Setting',
    description: 'Our gemologists hand-select every diamond and gemstone. Stones are set using precision techniques - prong, bezel, pavé, channel, and invisible settings.',
    icon: Gem,
    image: 'https://images.unsplash.com/photo-1603974719598-c0e4b08b4a7e?w=800',
  },
  {
    number: '05',
    title: 'Quality Inspection',
    description: 'Each piece undergoes 27-point inspection under magnification. We verify symmetry, polish, stone security, hallmark placement, and structural integrity.',
    icon: Eye,
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800',
  },
  {
    number: '06',
    title: 'Final Polish & Blessing',
    description: 'The final mirror polish brings out the metal\'s true radiance. Every piece receives our master craftsman\'s blessing before being placed in its signature box.',
    icon: Heart,
    image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800',
  },
];

const awards = [
  { name: 'India Design Mark', year: '2024', icon: Award },
  { name: 'Best Luxury Retailer', year: '2023', icon: Award },
  { name: 'Sustainable Practices Award', year: '2023', icon: Award },
  { name: 'Master Craftsman Recognition', year: '2022', icon: Award },
];

export function CraftsmanshipSection() {
  const sectionRef = useRef<HTMLSectionElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { animate, timeline } = useAnimeScope();

  useEffect(() => {
    if (!sectionRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            // Trigger scroll animations
            const steps = sectionRef.current?.querySelectorAll('[data-craft-step]');
            steps?.forEach((step, i) => {
              animate({
                targets: step,
                translateY: [50, 0],
                opacity: [0, 1],
                duration: 800,
                easing: 'easeOutExpo',
                delay: i * 150,
              });
            });

            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -100px 0px' }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [animate]);

  return (
    <section 
      ref={sectionRef}
      className="section lg:section-lg relative overflow-hidden"
      aria-labelledby="craftsmanship-heading"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-emerald/5" aria-hidden="true" />
      <div className="container-custom relative">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 lg:mb-24" data-reveal="header">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            Our Legacy
          </p>
          <h2 id="craftsmanship-heading" className="font-display text-display-md lg:text-display-lg text-foreground mb-6">
            Where <span className="text-gold-gradient">Artistry Meets Legacy</span>
          </h2>
          <p className="text-body-lg text-muted-foreground">
            Six generations of master craftsmen. Over 200 artisans. One unwavering commitment to excellence. 
            Every AURELIA JEWELS piece carries the soul of its maker and the heritage of our workshop.
          </p>
        </div>

        {/* Video Showcase */}
        <div className="relative max-w-5xl mx-auto mb-20 lg:mb-24" data-reveal="video">
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-muted">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              poster="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200"
              aria-label="Craftsmanship process video"
            >
              <source src="/videos/craftsmanship.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-t from-onyx-900/80 via-transparent to-transparent" />
            
            {/* Play/Pause Button */}
            <button
              onClick={() => {
                if (videoRef.current?.paused) {
                  videoRef.current.play();
                } else {
                  videoRef.current?.pause();
                }
              }}
              className="absolute bottom-6 right-6 p-4 rounded-full bg-primary/90 hover:bg-primary transition-colors"
              aria-label={videoRef.current?.paused ? 'Play video' : 'Pause video'}
            >
              {videoRef.current?.paused ? (
                <svg className="w-6 h-6 text-primary-foreground" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              ) : (
                <svg className="w-6 h-6 text-primary-foreground" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
              )}
            </button>
          </div>
        </div>

        {/* Craft Steps */}
        <div className="space-y-12 lg:space-y-16">
          {craftSteps.map((step, index) => (
            <CraftStepCard 
              key={step.number} 
              step={step} 
              index={index}
              isEven={index % 2 === 0}
            />
          ))}
        </div>

        {/* Awards */}
        <div className="mt-20 lg:mt-24" data-reveal="awards">
          <div className="text-center mb-12">
            <h3 className="font-heading text-heading-lg text-foreground mb-4">Recognized Excellence</h3>
            <p className="text-body text-muted-foreground max-w-xl mx-auto">
              Our commitment to quality and design has been honored by industry leaders worldwide.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-12">
            {awards.map((award, i) => (
              <div 
                key={award.name} 
                className="flex items-center gap-3 px-6 py-4 rounded-xl bg-background border border-border hover:border-primary/50 transition-colors"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <award.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-medium text-body-sm">{award.name}</p>
                  <p className="text-caption text-muted-foreground">{award.year}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-20 lg:mt-24" data-reveal="cta">
          <Link
            href="/craftsmanship"
            className="btn-gold btn-lg data-magnetic data-gold-shimmer inline-flex items-center gap-2"
          >
            Explore Our Craftsmanship
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ============================================
// Craft Step Card
// ============================================

import { ChevronRight } from 'lucide-react';

interface CraftStepCardProps {
  step: typeof craftSteps[0];
  index: number;
  isEven: boolean;
}

function CraftStepCard({ step, index, isEven }: CraftStepCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  useEffect(() => {
    if (!cardRef.current) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animate({
              targets: entry.target,
              translateX: isEven ? [80, 0] : [-80, 0],
              opacity: [0, 1],
              duration: 800,
              easing: 'easeOutExpo',
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [animate, isEven]);

  return (
    <div 
      ref={cardRef}
      className={cn(
        'grid lg:grid-cols-2 gap-12 lg:gap-16 items-center',
        isEven ? 'lg:grid-flow-dense' : ''
      )}
      data-craft-step
      style={{ opacity: 0 }}
    >
      {/* Image */}
      <div className={cn('relative aspect-[4/3] rounded-2xl overflow-hidden', isEven ? 'lg:order-2' : '')}>
        <Image
          src={step.image}
          alt={step.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority={index < 2}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-transparent to-transparent" />
        
        {/* Number Badge */}
        <div className="absolute top-6 left-6 z-10">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground font-display text-heading-md">
            {step.number}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className={cn('space-y-6', isEven ? 'lg:order-1' : '')}>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium">
          <step.icon className="w-4 h-4" />
          Step {step.number}
        </div>
        <h3 className="font-display text-heading-lg lg:text-heading-xl text-foreground">
          {step.title}
        </h3>
        <p className="text-body-lg text-muted-foreground leading-relaxed">
          {step.description}
        </p>
        <Link 
          href={`/craftsmanship/${step.title.toLowerCase().replace(/\s+/g, '-')}`}
          className="inline-flex items-center gap-2 text-body font-medium text-primary hover:text-primary-hover transition-colors"
        >
          Learn More
          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}

export default CraftsmanshipSection;