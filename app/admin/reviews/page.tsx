'use client';

import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, Star, Shield, Eye, Edit, Trash2, Check, X, MessageSquare, Camera, Video, CheckCircle, AlertCircle } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

const mockReviews = [
  { id: '1', product: { id: '1', name: 'Maharani Bridal Necklace Set', slug: 'maharani-bridal-necklace-set', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400' }, author: 'Priya Sharma', location: 'Mumbai, Maharashtra', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100', rating: 5, title: 'Absolutely breathtaking!', content: 'I ordered the Maharani Bridal Necklace Set for my wedding and it exceeded all expectations. The craftsmanship is impeccable - every tiny detail is perfect. The polki diamonds sparkle like stars and the ruby/emerald combination is exactly as shown. The team even helped me with custom sizing for the maang tikka. Will be a family heirloom for generations.', pros: 'Exquisite craftsmanship, beautiful design, fast delivery', cons: 'Heavy to wear for long periods', images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400', 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=400'], date: '2024-01-15', verified: true, helpfulCount: 24, unhelpfulCount: 1, isApproved: true, isFeatured: false, response: null },
  { id: '2', product: { id: '2', name: 'Celestial Solitaire Ring', slug: 'celestial-solitaire-ring', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400' }, author: 'Rajesh Kumar', location: 'Delhi, NCR', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100', rating: 5, title: 'Perfect engagement ring', content: 'The Celestial Solitaire Ring is everything I hoped for and more. The 1.5ct GIA certified diamond has incredible fire and brilliance. The platinum setting is flawless. The buying experience was seamless - virtual consultation, detailed videos of the diamond, and delivery with insurance. My fiancée cries happy tears every time she looks at it.', pros: 'Excellent quality, beautiful design, great service', images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400'], date: '2024-02-20', verified: true, helpfulCount: 18, unhelpfulCount: 0, isApproved: true, isFeatured: true, response: null },
  { id: '3', product: { id: '3', name: 'Gold Bangle Set (Pair)', slug: 'gold-bangle-set-pair', image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400' }, author: 'Anita Desai', location: 'Ahmedabad, Gujarat', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100', rating: 5, title: 'Heirloom quality gold bangles', content: 'Purchased the 22K gold bangle pair for my mother\'s 60th birthday. The weight, finish, and traditional design are exactly what we wanted. They\'re substantial without being heavy, and the high polish hasn\'t dulled after months of daily wear. The BIS hallmark gives complete peace of mind. Packaging was beautiful too - felt like opening a treasure chest.', pros: 'Excellent quality, beautiful design, fast delivery', images: ['https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400'], date: '2024-03-10', verified: true, helpfulCount: 15, unhelpfulCount: 0, isApproved: true, isFeatured: false, response: null },
  { id: '4', product: { id: '4', name: 'Navratna Pendant', slug: 'navratna-pendant', image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=400' }, author: 'Vikram Singh', location: 'Bangalore, Karnataka', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100', rating: 5, title: 'Exceptional service & quality', content: 'Custom designed a navratna pendant for my wife\'s anniversary. The design consultation was thorough - they understood exactly what we wanted. The 3D render was spot on. Production took 3 weeks as promised. The final piece is stunning with all nine gemstones perfectly set. Comes with individual gem certificates. Worth every rupee.', pros: 'Custom design process, excellent communication, stunning result', images: ['https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=400'], date: '2024-01-28', verified: true, helpfulCount: 22, unhelpfulCount: 1, isApproved: true, isFeatured: true, response: { content: 'Thank you for your wonderful review! We\'re delighted you loved the custom navratna pendant.', author: 'AURELIA JEWELS Team', date: '2024-01-30' } },
  { id: '5', product: { id: '5', name: 'Antique Gold Jhumka Earrings', slug: 'antique-gold-jhumka-earrings', image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=400' }, author: 'Meera Patel', location: 'Surat, Gujarat', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100', rating: 4, title: 'Beautiful but delivery delayed', content: 'The Antique Gold Jhumkas are gorgeous - the oxidised finish and pearl drops are exactly as pictured. Lightweight and comfortable for all-day wear. Only issue was delivery took 2 extra days due to courier issues, but customer service was proactive with updates and offered a goodwill gesture. Would definitely order again.', pros: 'Beautiful design, lightweight, good customer service', cons: 'Delivery delay', images: ['https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=400'], date: '2024-02-14', verified: true, helpfulCount: 12, unhelpfulCount: 2, isApproved: true, isFeatured: false, response: null },
];

export default function AdminReviews() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  const [ratingFilter, setRatingFilter] = useState<'all' | '5' | '4' | '3' | '2' | '1'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [selectedReview, setSelectedReview] = useState<typeof mockReviews[0] | null>(null);
  const { animate } = useAnimeScope();

  const filteredReviews = mockReviews.filter(r => {
    const matchesSearch = r.author.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'approved' && r.isApproved) || 
      (statusFilter === 'pending' && !r.isApproved);
    const matchesRating = ratingFilter === 'all' || r.rating === parseInt(ratingFilter);
    return matchesSearch && matchesStatus && matchesRating;
  });

  const totalPages = Math.ceil(filteredReviews.length / 10);
  const currentReviews = filteredReviews.slice((currentPage - 1) * 10, currentPage * 10);

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between mb-10 lg:mb-16" data-admin-section>
          <div>
            <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-caption font-medium mb-4">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              Customer Reviews
            </p>
            <h2 className="font-display text-display-sm lg:text-display-md text-foreground">
              <span className="text-gold-gradient">Manage</span> Reviews
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-wrap gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="input-base w-auto"
              >
                <option value="all">All Status</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="input-base w-auto"
              >
                <option value="all">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
            </div>
            <button className="btn-outline data-magnetic flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-10 lg:mb-16" data-reveal-section>
          <StatCard title="Total Reviews" value={mockReviews.length} change="+12%" changeType="up" icon={<Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />} color="#F59E0B" />
          <StatCard title="Avg Rating" value="4.8" change="+0.2" changeType="up" icon={<Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />} color="#0F3D2E" />
          <StatCard title="Verified %", value="85%" change="+3%" changeType="up" icon={<Shield className="w-6 h-6" />} color="#B76E79" />
          <StatCard title="Featured", value="3" change="+1" changeType="up" icon={<Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />} color="#C9A24B" />
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8" data-reveal-section>
          <div className="flex flex-wrap gap-2">
            {[
              { value: 'all', label: 'All' },
              { value: 'approved', label: 'Approved' },
              { value: 'pending', label: 'Pending' },
              { value: 'rejected', label: 'Rejected' },
            ].map(filter => (
              <button
                key={filter.value}
                onClick={() => { /* setStatusFilter(filter.value) */ }}
                className={cn(
                  'px-4 py-2 rounded-lg text-body-sm font-medium transition-colors',
                  statusFilter === filter.value
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <select
              value={ratingFilter}
              onChange={(e) => { /* setRatingFilter(e.target.value) */ }}
              className="input-base w-auto"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>

        {/* Reviews Table */}
        <div className="space-y-6" data-reveal-section>
          {filteredReviews.map((review, index) => (
            <ReviewCard key={review.id} review={review} index={index} />
          ))}

          {/* Pagination */}
          <div className="flex items-center justify-center gap-2 mt-8">
            <button
              onClick={() => { /* setCurrentPage(prev => Math.max(1, prev - 1)) */ }}
              disabled={currentPage === 1}
              className="btn-ghost btn-icon p-2 disabled:opacity-30"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.ceil(filteredReviews.length / 10) }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => { /* setCurrentPage(page) */ }}
                  className={cn(
                    'w-10 h-10 rounded-lg text-body-sm font-medium transition-colors',
                    currentPage === page ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'
                  )}
                >
                  {page}
                </button>
              ))}
            </div>
            <button
              onClick={() => { /* setCurrentPage(prev => Math.min(Math.ceil(filteredReviews.length / 10), prev + 1)) */ }}
              disabled={currentPage >= Math.ceil(filteredReviews.length / 10)}
              className="btn-ghost btn-icon p-2 disabled:opacity-30"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

function StatCard({ title, value, change, changeType, icon, color }: { title: string; value: string; change: string; changeType: 'up' | 'down'; icon: React.ReactNode; color: string }) {
  return (
    <div className="card-base p-6 relative overflow-hidden data-magnetic data-gold-shimmer">
      <div className="absolute top-4 right-4 opacity-10">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}15`, color }}>
          {icon}
        </div>
      </div>
      <div className="relative z-10">
        <p className="text-caption text-muted-foreground uppercase tracking-wider mb-2">{title}</p>
        <p className="font-display text-heading-lg text-foreground mb-2">{value}</p>
        <div className="flex items-center gap-1 text-caption font-medium">
          {changeType === 'up' && <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7 7l7-7"/></svg>}
          {changeType === 'down' && <svg className="w-4 h-4 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7m0 0l7-7m-7 7l7 7"/></svg>}
          <span className={cn('font-medium', changeType === 'up' ? 'text-emerald-600' : 'text-rose-600')}>{change}</span>
          <span className="text-muted-foreground">vs last period</span>
        </div>
      </div>
    </div>
  );
}

function ReviewCard({ review, index }: { review: typeof mockReviews[0]; index: number }) {
  const [showFull, setShowFull] = useState(false);
  const [helpfulVoted, setHelpfulVoted] = useState<'helpful' | 'unhelpful' | null>(null);
  const isLong = review.content.length > 300;
  const displayContent = showFull || !isLong ? review.content : review.content.substring(0, 300) + '...';

  return (
    <article className="testimonial-card group" data-reveal-section style={{ animationDelay: `${index * 100}ms` }}>
      <div className="absolute top-6 right-6 opacity-10">
        <svg className="w-16 h-16 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
      </div>

      <div className="flex items-center gap-1 mb-4">
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} className={cn('w-5 h-5', i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30')} />
        ))}
      </div>

      <h4 className="font-heading text-heading-sm text-foreground mb-2">{review.title}</h4>
      <p className="testimonial-quote text-body text-muted-foreground leading-relaxed mb-4">
        "{displayContent}"
        {isLong && (
          <button onClick={() => setShowFull(!showFull)} className="text-primary hover:underline ml-1 text-body-sm font-medium">
            {showFull ? ' Show Less' : ' Show More'}
          </button>
        )}
      </p>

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

      {review.images.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {review.images.map((img, i) => (
            <Image key={i} src={img} alt={`Review photo ${i + 1}`} width={120} height={120} className="w-28 h-28 rounded-lg object-cover cursor-pointer hover:scale-105 transition-transform" />
          ))}
        </div>
      )}

      <div className="testimonial-author flex items-center gap-3">
        <div className="testimonial-avatar">
          {review.avatar ? (
            <Image src={review.avatar} alt={review.author} width={48} height={48} className="avatar-gold-image" />
          ) : (
            <div className="avatar-gold-fallback">{review.author[0]}</div>
          )}
        </div>
        <div>
          <p className="testimonial-name font-medium">{review.author}</p>
          <p className="testimonial-role text-caption">{review.location}</p>
        </div>
        {review.verified && (
          <span className="badge badge-emerald ml-auto">
            <Shield className="w-3 h-3 mr-1" /> Verified Purchase
          </span>
        )}
      </div>

      <p className="text-caption text-muted-foreground mt-4 text-right">
        {new Date(review.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>

      <div className="flex items-center gap-4 pt-4 border-t border-border">
        <button className={cn('flex items-center gap-2 px-3 py-2 rounded-lg text-body-sm font-medium transition-colors', helpfulVoted === 'helpful' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'text-muted-foreground hover:bg-emerald-50 hover:text-emerald-700 border border-transparent')} onClick={() => { /* setHelpfulVoted('helpful') */ }}>
          <ThumbsUp className={cn('w-4 h-4', helpfulVoted === 'helpful' ? 'fill-current' : '')} />
          <span>{review.helpfulCount}</span>
        </button>
        <button className={cn('flex items-center gap-2 px-3 py-2 rounded-lg text-body-sm font-medium transition-colors', helpfulVoted === 'unhelpful' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'text-muted-foreground hover:bg-rose-50 hover:text-rose-700 border border-transparent')} onClick={() => { /* setHelpfulVoted('unhelpful') */ }}>
          <ThumbsDown className={cn('w-4 h-4', helpfulVoted === 'unhelpful' ? 'fill-current' : '')} />
          <span>{review.unhelpfulCount}</span>
        </button>
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-body-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground">
          <MessageSquare className="w-4 h-4" />
          <span>Reply</span>
        </button>
      </div>
    </article>
  );
}

export default AdminReviews;