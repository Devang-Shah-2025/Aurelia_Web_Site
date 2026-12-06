'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Search, ChevronLeft, ChevronRight, Calendar, Clock, 
  Tag, Heart, Share2, ExternalLink, ArrowRight,
  Sparkles, BookOpen, Feather, Eye, Loader2
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { Layout } from '@/components/layout/MainLayout';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  author: { name: string; avatar?: string; role: string };
  publishedAt: string;
  readingTime: number;
  tags: string[];
  category: string;
  viewCount: number;
}

const mockPosts: BlogPost[] = [
  {
    id: '1',
    title: 'How to Choose the Perfect Engagement Ring',
    slug: 'how-to-choose-perfect-engagement-ring',
    excerpt: 'A comprehensive guide to selecting an engagement ring that symbolizes your unique love story.',
    content: `# How to Choose the Perfect Engagement Ring

Choosing an engagement ring is one of the most significant decisions you'll make. This guide will help you navigate the process with confidence.

## Understanding the 4Cs

The 4Cs—Cut, Color, Clarity, and Carat—are the universal standards for evaluating diamond quality.

### Cut
The most important C. A well-cut diamond reflects light beautifully, creating that signature sparkle.

### Color
Diamonds are graded from D (colorless) to Z (light yellow). For engagement rings, we recommend G-H for the best value.

### Clarity
Refers to the presence of inclusions. VS1-VS2 offers eye-clean appearance at a better price than flawless.

### Carat
Weight, not size. A well-cut 0.90ct can appear larger than a poorly cut 1.00ct.

## Setting Styles

- **Solitaire**: Timeless, focuses on the center stone
- **Halo**: Adds perceived size and sparkle
- **Three-Stone**: Symbolic, represents past/present/future
- **Pavé**: Maximum sparkle with accent diamonds

## Metal Choices

- **Platinum**: Most durable, naturally white, hypoallergenic
- **18K White Gold**: Bright white, requires rhodium plating
- **18K Yellow Gold**: Classic, warm, traditional
- **18K Rose Gold**: Romantic, vintage appeal

## Budget Considerations

The old "three months salary" rule is outdated. Set a budget that feels comfortable for your financial situation. Remember, the ring's meaning matters more than its price tag.

## AURELIA JEWELS Difference

Every diamond at AURELIA JEWELS is hand-selected, certified, and comes with our lifetime warranty. Visit our showroom for a personalized consultation.`,
    featuredImage: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200',
    author: { name: 'Priya Sharma', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100', role: 'Head Gemologist' },
    publishedAt: '2024-01-15',
    readingTime: 8,
    tags: ['engagement', 'guide', 'diamonds', 'education'],
    category: 'Education',
    viewCount: 12500,
  },
  {
    id: '2',
    title: 'Caring for Your Gold Jewellery: Expert Tips',
    slug: 'caring-for-gold-jewellery-expert-tips',
    excerpt: 'Keep your gold jewellery looking new for generations with these professional care tips.',
    content: `# Caring for Your Gold Jewellery

Gold is durable but requires proper care to maintain its beauty.

## Daily Care

- Remove before swimming, bathing, or exercising
- Apply perfumes and lotions before putting on jewellery
- Store pieces separately to prevent scratching

## Cleaning at Home

1. Mix warm water with mild dish soap
2. Soak for 15-20 minutes
3. Gently brush with soft toothbrush
4. Rinse and pat dry with lint-free cloth

## Professional Care

Visit AURELIA JEWELS annually for:
- Professional ultrasonic cleaning
- Prong and setting inspection
- Polishing and rhodium plating (white gold)

## Storage Tips

- Use the original AURELIA JEWELS pouch
- Keep away from direct sunlight
- Avoid extreme temperature changes

## When to Seek Professional Help

- Loose stones or prongs
- Broken clasps or chains
- Deep scratches or dents
- Discoloration that won't clean

Our master craftsmen can restore any piece to its original glory.`,
    featuredImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200',
    author: { name: 'Rajesh Kumar', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100', role: 'Master Craftsman' },
    publishedAt: '2024-02-20',
    readingTime: 5,
    tags: ['care', 'gold', 'maintenance', 'tips'],
    category: 'Care Guide',
    viewCount: 8900,
  },
  {
    id: '3',
    title: 'The Art of Kundan: A Timeless Tradition',
    slug: 'art-of-kundan-timeless-tradition',
    excerpt: 'Explore the centuries-old craft of Kundan jewellery making, from royal courts to modern brides.',
    content: `# The Art of Kundan

Kundan is one of India's oldest and most revered jewellery techniques, dating back to the Mughal era.

## History

Originating in the royal courts of Rajasthan and Gujarat, Kundan was patronized by maharajas and emperors. The technique reached its zenith during the Mughal period.

## The Process

1. **Ghaat**: Creating the gold framework
2. **Khudai**: Engraving and detailing
3. **Meenakari**: Enamel work on the reverse
4. **Jadai**: Setting uncut stones in gold foil
5. **Chillai**: Final polishing

## Why Kundan Endures

- No two pieces are identical
- Stones appear to float in gold
- Reverse is as beautiful as front
- Heirloom quality that lasts generations

## Modern Interpretations

Contemporary designers are reinventing Kundan with:
- Lighter frameworks for daily wear
- Fusion with diamond pavé
- Minimalist silhouettes
- Color combinations beyond traditional

## AURELIA JEWELS Kundan Collection

Our master artisans, trained in Jaipur's traditional workshops, create Kundan pieces that honor tradition while embracing modern aesthetics. Each piece takes 200-400 hours to complete.`,
    featuredImage: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1200',
    author: { name: 'Anita Desai', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100', role: 'Heritage Specialist' },
    publishedAt: '2024-03-10',
    readingTime: 7,
    tags: ['kundan', 'tradition', 'craftsmanship', 'heritage', 'bridal'],
    category: 'Heritage',
    viewCount: 6700,
  },
];

const categories = ['All', 'Education', 'Care Guide', 'Heritage', 'Trends', 'Bridal'];

export default function JournalPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const postsRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  const filteredPosts = mockPosts.filter(post => {
    const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const postsPerPage = 6;
  const totalPages = Math.ceil(filteredPosts.length / 6);
  const currentPosts = filteredPosts.slice((currentPage - 1) * 6, currentPage * 6);

  // Stagger animation on mount and filter change
  useEffect(() => {
    const posts = postsRef.current?.querySelectorAll('[data-post]');
    if (posts && posts.length > 0) {
      staggerIn(Array.from(posts), {
        startDelay: 0.1,
        staggerDelay: 0.1,
        translateY: 20,
        duration: 500,
      });
    }
  }, [currentPage, selectedCategory, searchQuery]);

  const filteredPosts = mockPosts.filter(post => {
    const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const totalPages = Math.ceil(filteredPosts.length / 6);
  const currentPosts = filteredPosts.slice((currentPage - 1) * 6, currentPage * 6);

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <section className="pt-32 pb-16 lg:pt-40 lg:pb-24 bg-gradient-to-b from-primary/5 via-background to-background">
          <div className="container-custom">
            <div className="text-center max-w-3xl mx-auto" data-reveal-section>
              <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium mb-4">
                <Sparkles className="w-4 h-4" />
                The AURELIA Journal
              </p>
              <h1 className="font-display text-display-md lg:text-display-lg text-foreground mb-4">
                Stories of <span className="text-gold-gradient">Craftsmanship</span> & <span className="text-gold-gradient">Heritage</span>
              </h1>
              <p className="text-body-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Discover the stories behind our creations, learn about jewellery care, 
                explore heritage techniques, and stay updated with the latest trends.
              </p>
            </div>
          </div>
        </section>

        <section className="section lg:section-sm">
          <div className="container-custom">
            {/* Search & Filter */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-10 lg:mb-12" data-reveal-section>
              <div className="relative flex-1 max-w-md">
                <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-base pl-12 pr-4"
                  placeholder="Search articles..."
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      'px-4 py-2 rounded-full text-body-sm font-medium transition-all',
                      selectedCategory === cat
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Posts Grid */}
            <div ref={postsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8" data-reveal-section>
              {currentPosts.map((post, index) => (
                <article
                  ref={(el) => { if (el) postsRef.current?.querySelectorAll('[data-post]')[index] = el; }}
                  key={post.id}
                  className="card-hover-lift group"
                  data-post
                  style={{ opacity: 0, transform: 'translateY(20px)' }}
                >
                  <Link href={`/journal/${post.slug}`} className="block" aria-label={`Read: ${post.title}`}>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                      <Image
                        src={post.featuredImage}
                        alt=""
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        placeholder="blur"
                        blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-onyx-900/80 via-transparent to-transparent" />
                      
                      <div className="absolute top-3 left-3 right-3 flex justify-between">
                        <span className="badge badge-primary">{post.category}</span>
                        <div className="flex items-center gap-1 text-ivory-100/80 text-caption">
                          <Eye className="w-3.5 h-3.5" />
                          {post.viewCount.toLocaleString()}
                        </div>
                      </div>
                      
                      <div className="absolute bottom-3 left-3 right-3">
                        <div className="flex items-center gap-2 text-ivory-100/90 text-caption">
                          <Heart className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                          <span>{post.viewCount > 1000 ? (post.viewCount/1000).toFixed(1)+'k' : post.viewCount}</span>
                          <span className="text-ivory-100/50">•</span>
                          <span>{post.readingTime} min read</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="badge badge-primary">{post.category}</span>
                        <span className="text-caption text-muted-foreground">{formatDate(post.publishedAt)}</span>
                        <span className="text-caption text-muted-foreground">{post.readingTime} min read</span>
                      </div>
                      
                      <h3 className="font-display text-heading-md lg:text-heading-lg text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {post.title}
                      </h3>
                      
                      <p className="text-body text-muted-foreground line-clamp-3">
                        {post.excerpt}
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <div className="flex items-center gap-2">
                          {post.author.avatar ? (
                            <Image
                              src={post.author.avatar}
                              alt={post.author.name}
                              width={32}
                              height={32}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-caption font-medium">
                              {post.author.name[0]}
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-body-sm">{post.author.name}</p>
                            <p className="text-caption text-muted-foreground">{post.author.role}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-caption text-muted-foreground">
                          <Tag className="w-3.5 h-3.5" />
                          <span>{post.tags[0]}</span>
                          {post.tags.length > 1 && <span>+{post.tags.length - 1}</span>}
                        </div>
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10 lg:mt-16" data-reveal-section>
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="btn-ghost btn-icon p-2 disabled:opacity-30"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={cn(
                        'w-10 h-10 rounded-lg text-body-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground',
                        currentPage === page && 'bg-primary text-primary-foreground'
                      )}
                      aria-label={`Page ${page}`}
                      aria-current={currentPage === page ? 'page' : undefined}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage >= totalPages}
                  className="btn-ghost btn-icon p-2 disabled:opacity-30"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Newsletter CTA */}
        <section className="section lg:section-lg bg-onyx-900" aria-labelledby="newsletter-heading">
          <div className="container-custom">
            <div className="max-w-3xl mx-auto text-center">
              <div className="space-y-6 mb-12 lg:mb-16" data-reveal="header">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 text-primary text-caption font-medium">
                  <Sparkles className="w-4 h-4" />
                  Join Our Inner Circle
                </div>
                <h2 className="font-display text-display-md lg:text-display-lg text-ivory-100">
                  Subscribe to <span className="text-gold-gradient">Timeless Inspiration</span>
                </h2>
                <p className="text-body-lg text-ivory-200/70 max-w-xl mx-auto leading-relaxed">
                  Receive exclusive access to new collections, private sales, jewellery guides, and special occasion reminders. 
                  No spam, just curated elegance delivered to your inbox.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-12 mb-10 lg:mb-14" data-reveal="social-proof">
                <div className="text-center">
                  <div className="font-display text-heading-lg text-primary mb-1">250,000+</div>
                  <div className="text-caption text-ivory-200/60">Subscribers</div>
                </div>
                <div className="text-center">
                  <div className="font-display text-heading-lg text-primary mb-1">4.9/5</div>
                  <div className="text-caption text-ivory-200/60">Satisfaction</div>
                </div>
                <div className="text-center">
                  <div className="font-display text-heading-lg text-primary mb-1">Weekly</div>
                  <div className="text-caption text-ivory-200/60">Inspiration</div>
                </div>
              </div>

              <form className="newsletter-form max-w-md mx-auto mb-12 lg:mb-16" data-reveal="form">
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" aria-hidden="true" />
                  <input
                    type="email"
                    placeholder="Enter your email address"
                    className={cn(
                      'newsletter-input pl-12 pr-16 bg-onyx-800/50 border-onyx-700 text-ivory-100 placeholder-ivory-200/50',
                      'focus:border-primary focus:ring-2 focus:ring-primary/20'
                    )}
                    disabled={isLoading}
                    required
                    autoComplete="email"
                    aria-label="Email address"
                  />
                  {isLoading ? (
                    <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary animate-spin" aria-hidden="true" />
                  ) : status === 'success' ? (
                    <Check className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <button
                      type="submit"
                      className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary btn-sm px-6"
                      disabled={!email || !email.includes('@') || isLoading}
                      aria-label="Subscribe"
                    >
                      Subscribe
                    </button>
                  )}
                </div>
                <p className="mt-3 text-caption text-ivory-200/50 text-center">
                  By subscribing, you agree to our{' '}
                  <Link href="/privacy" className="underline hover:text-primary">Privacy Policy</Link>
                  {' '}and{' '}
                  <Link href="/terms" className="underline hover:text-primary">Terms of Service</Link>.
                  Unsubscribe anytime.
                </p>
              </form>

              <div className="flex flex-wrap items-center justify-center gap-6 lg:gap-10 mt-10 lg:mt-14 pt-10 lg:pt-14 border-t border-onyx-800" data-reveal="trust">
                <div className="flex items-center gap-3">
                  <Shield className="w-6 h-6 text-primary" />
                  <div>
                    <p className="font-medium text-body-sm text-ivory-100">Privacy Protected</p>
                    <p className="text-caption text-ivory-200/60">We never share your data</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-6 h-6 text-primary" />
                  <div>
                    <p className="font-medium text-body-sm text-ivory-100">Weekly Digest</p>
                    <p className="text-caption text-ivory-200/60">Curated content, no spam</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <RotateCcw className="w-6 h-6 text-primary" />
                  <div>
                    <p className="font-medium text-body-sm text-ivory-100">Easy Unsubscribe</p>
                    <p className="text-caption text-ivory-200/60">One click, anytime</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

export default JournalPage;