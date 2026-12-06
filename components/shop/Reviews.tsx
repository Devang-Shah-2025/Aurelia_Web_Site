'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Star, ChevronLeft, ChevronRight, Quote, Shield, Heart, MessageSquare, ThumbsUp, ThumbsDown, Camera, Video } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

interface Review {
  id: string;
  author: string;
  location: string;
  avatar?: string;
  rating: number;
  title: string;
  content: string;
  pros?: string;
  cons?: string;
  images: string[];
  videoUrl?: string;
  date: string;
  verified: boolean;
  helpfulCount: number;
  unhelpfulCount: number;
}

const mockReviews: Review[] = [
  {
    id: '1',
    author: 'Priya Sharma',
    location: 'Mumbai, Maharashtra',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
    rating: 5,
    title: 'Absolutely breathtaking!',
    content: 'I ordered the Maharani Bridal Necklace Set for my wedding and it exceeded all expectations. The craftsmanship is impeccable - every tiny detail is perfect. The polki diamonds sparkle like stars and the ruby/emerald combination is exactly as shown. The team even helped me with custom sizing for the maang tikka. Will be a family heirloom for generations.',
    pros: 'Exquisite craftsmanship, beautiful design, fast delivery',
    cons: 'Heavy to wear for long periods',
    images: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400',
      'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=400',
    ],
    date: '2024-01-15',
    verified: true,
    helpfulCount: 24,
    unhelpfulCount: 1,
  },
  {
    id: '2',
    author: 'Rajesh Kumar',
    location: 'Delhi, NCR',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
    rating: 5,
    title: 'Perfect engagement ring',
    content: 'The Celestial Solitaire Ring is everything I hoped for and more. The 1.5ct GIA certified diamond has incredible fire and brilliance. The platinum setting is flawless. The buying experience was seamless - virtual consultation, detailed videos of the diamond, and delivery with insurance. My fiancée cries happy tears every time she looks at it.',
    pros: 'Excellent quality, beautiful design, great service',
    images: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400',
    ],
    date: '2024-02-20',
    verified: true,
    helpfulCount: 18,
    unhelpfulCount: 0,
  },
  {
    id: '3',
    author: 'Anita Desai',
    location: 'Ahmedabad, Gujarat',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
    rating: 5,
    title: 'Heirloom quality gold bangles',
    content: 'Purchased the 22K gold bangle pair for my mother\'s 60th birthday. The weight, finish, and traditional design are exactly what we wanted. They\'re substantial without being heavy, and the high polish hasn\'t dulled after months of daily wear. The BIS hallmark gives complete peace of mind. Packaging was beautiful too - felt like opening a treasure chest.',
    pros: 'Excellent quality, beautiful design, fast delivery',
    images: [
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400',
    ],
    date: '2024-03-10',
    verified: true,
    helpfulCount: 15,
    unhelpfulCount: 0,
  },
  {
    id: '4',
    author: 'Vikram Singh',
    location: 'Bangalore, Karnataka',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
    rating: 5,
    title: 'Exceptional service & quality',
    content: 'Custom designed a navratna pendant for my wife\'s anniversary. The design consultation was thorough - they understood exactly what we wanted. The 3D render was spot on. Production took 3 weeks as promised. The final piece is stunning with all nine gemstones perfectly set. Comes with individual gem certificates. Worth every rupee.',
    pros: 'Custom design process, excellent communication, stunning result',
    images: [
      'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=400',
    ],
    date: '2024-01-28',
    verified: true,
    helpfulCount: 22,
    unhelpfulCount: 1,
  },
  {
    id: '5',
    author: 'Meera Patel',
    location: 'Surat, Gujarat',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100',
    rating: 4,
    title: 'Beautiful but delivery delayed',
    content: 'The Antique Gold Jhumkas are gorgeous - the oxidised finish and pearl drops are exactly as pictured. Lightweight and comfortable for all-day wear. Only issue was delivery took 2 extra days due to courier issues, but customer service was proactive with updates and offered a goodwill gesture. Would definitely order again.',
    pros: 'Beautiful design, lightweight, good customer service',
    cons: 'Delivery delay',
    images: [
      'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=400',
    ],
    date: '2024-02-14',
    verified: true,
    helpfulCount: 12,
    unhelpfulCount: 2,
  },
  {
    id: '6',
    author: 'Arjun Mehta',
    location: 'Pune, Maharashtra',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
    rating: 5,
    title: 'Diamond tennis bracelet - wow!',
    content: 'Bought the 3cttw Diamond Tennis Bracelet for our 10th anniversary. The flexible setting is brilliant - it moves naturally with the wrist. Diamonds are perfectly matched in color and clarity. The box clasp with safety latch is secure and easy to use. She wears it daily and it still looks brand new. Lifetime warranty gives total confidence.',
    pros: 'Excellent quality, flexible setting, secure clasp',
    images: [
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400',
    ],
    date: '2024-03-05',
    verified: true,
    helpfulCount: 18,
    unhelpfulCount: 0,
  },
];

interface ReviewsProps {
  productId: string;
  rating: number;
  reviewCount: number;
}

export function Reviews({ productId, rating, reviewCount }: ReviewsProps) {
  const [currentFilter, setCurrentFilter] = useState<'all' | '5' | '4' | '3' | '2' | '1' | 'verified' | 'with-media'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest' | 'lowest' | 'helpful'>('newest');
  const [showWriteReview, setShowWriteReview] = useState(false);
  const reviewsRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  const filteredReviews = mockReviews.filter(review => {
    if (currentFilter === 'verified' && !review.verified) return false;
    if (currentFilter === 'with-media' && review.images.length === 0 && !review.videoUrl) return false;
    if (currentFilter !== 'all' && currentFilter !== 'verified' && currentFilter !== 'with-media') {
      if (review.rating !== parseInt(currentFilter)) return false;
    }
    return true;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'oldest': return new Date(a.date).getTime() - new Date(b.date).getTime();
      case 'highest': return b.rating - a.rating;
      case 'lowest': return a.rating - b.rating;
      case 'helpful': return b.helpfulCount - a.helpfulCount;
      default: return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
  });

  // Stagger animation
  useEffect(() => {
    if (!reviewsRef.current) return;
    const cards = reviewsRef.current.querySelectorAll('[data-review-card]');
    if (cards.length > 0) {
      staggerIn(Array.from(cards), {
        startDelay: 0.1,
        staggerDelay: 0.1,
        translateY: 20,
        duration: 500,
      });
    }
  }, [currentFilter, sortBy]);

  const getRatingDistribution = () => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    mockReviews.forEach(r => counts[r.rating as keyof typeof counts]++);
    return counts;
  };

  const ratingDistribution = getRatingDistribution();

  return (
    <section id="reviews" className="section lg:section-lg" aria-labelledby="reviews-heading">
      <div className="container-custom">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10 lg:mb-16" data-reveal-section>
          <div>
            <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium mb-4">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              Customer Reviews
            </p>
            <h2 id="reviews-heading" className="font-display text-display-sm lg:text-display-md text-foreground">
              <span className="text-gold-gradient">Trusted by</span> Thousands
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowWriteReview(true)}
              className="btn-primary data-magnetic data-gold-shimmer"
            >
              <MessageSquare className="w-5 h-5 mr-2" />
              Write a Review
            </button>
          </div>
        </div>

        {/* Rating Summary */}
        <div className="grid lg:grid-cols-4 gap-8 mb-12" data-reveal-section>
          {/* Overall Rating */}
          <div className="lg:col-span-1">
            <div className="text-center p-8 rounded-2xl bg-background border border-border">
              <div className="font-display text-6xl lg:text-7xl text-foreground font-light mb-2">{rating.toFixed(1)}</div>
              <div className="flex items-center justify-center gap-1 mb-4">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={cn('w-6 h-6', i <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30')} />
                ))}
              </div>
              <p className="text-body text-muted-foreground">Based on {reviewCount} reviews</p>
            </div>

            {/* Rating Bars */}
            <div className="lg:col-span-2 space-y-3">
              {[5,4,3,2,1].map(star => {
                const count = ratingDistribution[star as keyof typeof ratingDistribution] || 0;
                const percentage = reviewCount > 0 ? (count / reviewCount) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-3">
                    <span className="w-8 text-right text-body-sm text-muted-foreground">{star} Star</span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-16 text-body-sm text-muted-foreground">{count}</span>
                  </div>
                );
              })}
            </div>

            {/* Verified Stats */}
            <div className="lg:col-span-1">
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-heading text-heading-sm">Verified Purchases</h3>
                    <p className="text-caption text-muted-foreground">Reviews from verified buyers only</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-background rounded-xl">
                    <p className="font-display text-3xl text-primary">{mockReviews.filter(r => r.verified).length}</p>
                    <p className="text-caption text-muted-foreground">Verified Reviews</p>
                  </div>
                  <div className="text-center p-4 bg-background rounded-xl">
                    <p className="font-display text-3xl text-primary">{mockReviews.filter(r => r.images.length > 0).length}</p>
                    <p className="text-caption text-muted-foreground">With Photos</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Filters & Sort */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8" data-reveal-section>
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'all', label: 'All' },
                { value: '5', label: '5 Star' },
                { value: '4', label: '4 Star' },
                { value: '3', label: '3 Star' },
                { value: '2', label: '2 Star' },
                { value: '1', label: '1 Star' },
                { value: 'verified', label: 'Verified' },
                { value: 'with-media', label: 'With Photos' },
              ].map(filter => (
                <button
                  key={filter.value}
                  onClick={() => setCurrentFilter(filter.value)}
                  className={cn(
                    'px-4 py-2 rounded-lg text-body-sm font-medium transition-all',
                    currentFilter === filter.value
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-foreground hover:bg-primary/10 hover:text-primary'
                  )}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-body-sm text-muted-foreground">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="input-base w-auto bg-background border-border text-foreground cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Rated</option>
                <option value="lowest">Lowest Rated</option>
                <option value="helpful">Most Helpful</option>
              </select>
            </div>
          </div>

          {/* Reviews List */}
          <div 
            ref={reviewsRef}
            className="space-y-6"
            role="list"
            aria-label="Customer reviews"
          >
            {filteredReviews.map((review, index) => (
              <ReviewCard
                key={review.id}
                review={review}
                index={index}
              />
            ))}
          </div>

          {/* Pagination */}
          <Pagination
            currentPage={1}
            totalPages={Math.ceil(filteredReviews.length / 10)}
            onPageChange={() => {}}
            showFirstLast
            maxVisiblePages={5}
            className="mt-12"
          />

          {/* Write Review Modal */}
          {showWriteReview && (
            <WriteReviewModal
              onClose={() => setShowWriteReview(false)}
              productId={productId}
            />
          )}
        </section>
      </div>
    </div>
  );
}

// ============================================
// Review Card Component
// ============================================

interface ReviewCardProps {
  review: typeof mockReviews[0];
  index: number;
}

function ReviewCard({ review, index }: ReviewCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [showFullContent, setShowFullContent] = useState(false);
  const [helpfulVoted, setHelpfulVoted] = useState<'helpful' | 'unhelpful' | null>(null);
  const { animate } = useAnimeScope();

  useMagnetic(cardRef, { strength: 0.05, range: 60 });

  const isLongContent = review.content.length > 300;
  const displayContent = showFullContent || !isLongContent ? review.content : review.content.substring(0, 300) + '...';

  return (
    <article
      ref={cardRef}
      className="testimonial-card group"
      data-review-card
      style={{ opacity: 0, transform: 'translateY(20px)' }}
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
              i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'
            )}
          />
        ))}
      </div>

      {/* Title */}
      <h4 className="font-heading text-heading-sm text-foreground mb-2">{review.title}</h4>

      {/* Content */}
      <p className="testimonial-quote text-body text-muted-foreground leading-relaxed mb-4">
        "{displayContent}"
        {isLongContent && (
          <button
            onClick={() => setShowFullContent(!showFullContent)}
            className="text-primary hover:underline ml-1 text-body-sm font-medium"
          >
            {showFullContent ? ' Show Less' : ' Show More'}
          </button>
        )}
      </p>

      {/* Pros & Cons */}
      {(review.pros || review.cons) && (
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          {review.pros && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              <p className="font-medium text-emerald-800 text-body-sm mb-1">Pros</p>
              <p className="text-body-sm text-emerald-700">{review.pros}</p>
            </div>
          )}
          {review.cons && (
            <div className="bg-rose-50 border border-rose-200 rounded-lg p-3">
              <p className="font-medium text-rose-800 text-body-sm mb-1">Cons</p>
              <p className="text-body-sm text-rose-700">{review.cons}</p>
            </div>
          )}
        </div>
      )}

      {/* Images */}
      {review.images.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {review.images.map((img, i) => (
            <Image
              key={i}
              src={img}
              alt={`Review photo ${i + 1}`}
              width={120}
              height={120}
              className="w-28 h-28 rounded-lg object-cover cursor-pointer hover:scale-105 transition-transform"
            />
          ))}
        </div>
      )}

      {/* Video */}
      {review.videoUrl && (
        <div className="relative aspect-video rounded-xl overflow-hidden mb-4 bg-onyx-900">
          <video
            src={review.videoUrl}
            controls
            className="w-full h-full object-cover"
            poster={review.images[0]}
          />
        </div>
      )}

      {/* Author */}
      <div className="testimonial-author flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="testimonial-avatar">
            {review.avatar ? (
              <Image
                src={review.avatar}
                alt={review.author}
                width={48}
                height={48}
                className="avatar-gold-image"
              />
            ) : (
              <div className="avatar-gold-fallback">{review.author[0]}</div>
            )}
          </div>
          <div>
            <p className="testimonial-name font-medium">{review.author}</p>
            <p className="testimonial-role text-caption">{review.location}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {review.verified && (
            <span className="badge badge-emerald">
              <Shield className="w-3 h-3 mr-1" /> Verified Purchase
            </span>
          )}
        </div>
      </div>

      {/* Date */}
      <p className="text-caption text-muted-foreground mt-4 text-right">
        {new Date(review.date).toLocaleDateString('en-IN', { 
          day: 'numeric', 
          month: 'long', 
          year: 'numeric' 
        })}
      </p>

      {/* Helpful Votes */}
      <div className="flex items-center gap-4 pt-4 border-t border-border">
        <button
          onClick={() => setHelpfulVoted('helpful')}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg text-body-sm font-medium transition-colors',
            helpfulVoted === 'helpful' 
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
              : 'text-muted-foreground hover:bg-emerald-50 hover:text-emerald-700 border border-transparent'
          )}
        >
          <ThumbsUp className={cn('w-4 h-4', helpfulVoted === 'helpful' ? 'fill-current' : '')} />
          <span>{review.helpfulCount}</span>
        </button>
        <button
          onClick={() => setHelpfulVoted('unhelpful')}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg text-body-sm font-medium transition-colors',
            helpfulVoted === 'unhelpful' 
              ? 'bg-rose-50 text-rose-700 border border-rose-200' 
              : 'text-muted-foreground hover:bg-rose-50 hover:text-rose-700 border border-transparent'
          )}
        >
          <ThumbsDown className={cn('w-4 h-4', helpfulVoted === 'unhelpful' ? 'fill-current' : '')} />
          <span>{review.unhelpfulCount}</span>
        </button>
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-body-sm font-medium text-muted-foreground hover:bg-muted transition-colors">
          <MessageSquare className="w-4 h-4" />
          <span>Reply</span>
        </button>
      </div>
    </article>
  );
}

// ============================================
// Write Review Modal
// ============================================

interface WriteReviewModalProps {
  onClose: () => void;
  productId: string;
}

function WriteReviewModal({ onClose, productId }: WriteReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pros, setPros] = useState('');
  const [cons, setCons] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0 || !title || !content) return;
    
    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    // Close modal and show success
    alert('Thank you for your review! It will be published after moderation.');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-onyx-900/80 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="write-review-title">
      <div className="bg-background rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-elevation-5 animate-scale-in">
        <div className="sticky top-0 flex items-center justify-between p-4 border-b border-border bg-background/95 backdrop-blur-sm z-10">
          <h2 id="write-review-title" className="font-heading text-heading-md">Write a Review</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-accent transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Rating */}
          <div>
            <label className="block text-body-sm font-medium text-foreground mb-3">Your Rating *</label>
            <div className="flex items-center gap-2">
              {[1,2,3,4,5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={cn(
                    'p-2 rounded-lg transition-colors',
                    star <= rating
                      ? 'bg-yellow-100 text-yellow-500 hover:bg-yellow-200'
                      : 'bg-muted text-muted-foreground hover:bg-yellow-50'
                  )}
                  aria-label={`${star} star${star > 1 ? 's' : ''}`}
                >
                  <Star className="w-6 h-6" />
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="review-title" className="block text-body-sm font-medium text-foreground mb-2">Review Title *</label>
            <input
              id="review-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Summarize your experience"
              className="input-base"
              required
              maxLength={100}
            />
          </div>

          {/* Content */}
          <div>
            <label htmlFor="review-content" className="block text-body-sm font-medium text-foreground mb-2">Your Review *</label>
            <textarea
              id="review-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your experience... What did you love? Any issues?"
              className="input-base min-h-[120px] resize-y"
              required
              minLength={50}
              maxLength={2000}
            />
            <p className="text-caption text-muted-foreground mt-1">{content.length}/2000 characters</p>
          </div>

          {/* Pros & Cons */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="review-pros" className="block text-body-sm font-medium text-foreground mb-2">Pros</label>
              <textarea
                id="review-pros"
                value={pros}
                onChange={(e) => setPros(e.target.value)}
                placeholder="What did you love?"
                className="input-base min-h-[80px] resize-y"
                maxLength={500}
              />
            </div>
            <div>
              <label htmlFor="review-cons" className="block text-body-sm font-medium text-foreground mb-2">Cons</label>
              <textarea
                id="review-cons"
                value={cons}
                onChange={(e) => setCons(e.target.value)}
                placeholder="Any issues or improvements?"
                className="input-base min-h-[80px] resize-y"
                maxLength={500}
              />
            </div>
          </div>

          {/* Images */}
          <div>
            <label className="block text-body-sm font-medium text-foreground mb-3">Add Photos/Videos</label>
            <div className="flex flex-wrap gap-2">
              <label className="flex items-center justify-center w-20 h-20 rounded-lg border-2 border-dashed border-border hover:border-primary/50 cursor-pointer transition-colors">
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={(e) => setImages(Array.from(e.target.files))}
                  className="hidden"
                />
                <span className="text-body text-muted-foreground">+ Add Media</span>
              </label>
              {images.map((file, i) => (
                <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden">
                  <img src={URL.createObjectURL(file)} alt={`Preview ${i+1}`} className="w-full h-full object-cover" />
                  <button type="button" onClick={() => setImages(images.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 p-1 rounded-full bg-rose-500 text-white hover:bg-rose-600">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || rating === 0 || !title || !content}
              className="btn-primary flex-1"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                  Submitting...
                </span>
              ) : (
                'Submit Review'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================
// Skeleton Components
// ============================================

function ReviewCardSkeleton() {
  return (
    <article className="testimonial-card animate-pulse">
      <div className="h-5 w-1/4 bg-muted rounded mb-4" />
      <div className="h-5 w-1/2 bg-muted rounded mb-4" />
      <div className="h-6 w-full bg-muted rounded mb-4" />
      <div className="h-4 w-3/4 bg-muted rounded mb-2" />
      <div className="h-4 w-1/2 bg-muted rounded mb-2" />
      <div className="h-4 w-1/3 bg-muted rounded mb-4" />
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-muted" />
        <div className="space-y-1">
          <div className="h-4 w-24 bg-muted rounded" />
          <div className="h-3 w-16 bg-muted rounded" />
        </div>
      </div>
    </article>
  );
}

export default Reviews;