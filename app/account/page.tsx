'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { 
  Package, CreditCard, Heart, Calendar, Shield, Crown, Truck, 
  RotateCcw, Sparkles, Star, Award, TrendingUp, Target, 
  CheckCircle, ChevronRight
} from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton, goldShimmer } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic, useGoldShimmer } from '@/animations/anime-toolkit';
import { useAuthStore, useCartStore, useWishlistStore, useNotificationsStore, useLoyaltyStore } from '@/store';

const stats = [
  { label: 'Total Orders', value: '12', icon: Package, trend: '+2', trendUp: true },
  { label: 'Total Spent', value: '₹2,45,000', icon: CreditCard, trend: '+₹15,000', trendUp: true },
  { label: 'Wishlist Items', value: '8', icon: Heart, trend: '+3', trendUp: true },
  { label: 'Loyalty Points', value: '15,420', icon: Crown, trend: '+1,200', trendUp: true },
];

const quickActions = [
  { label: 'Track Order', href: '/account/orders', icon: Package, description: 'Track your recent orders' },
  { label: 'Wishlist', href: '/account/wishlist', icon: Heart, description: 'View saved items' },
  { label: 'Book Appointment', href: '/appointments', icon: Calendar, description: 'Visit our showroom' },
  { label: 'Loyalty Rewards', href: '/account/loyalty', icon: Crown, description: 'View your rewards' },
];

const recentOrders = [
  { id: 'AUR-A1B2C3', date: '2024-01-15', status: 'DELIVERED', total: 85000, items: 1 },
  { id: 'AUR-D4E5F6', date: '2024-01-10', status: 'SHIPPED', total: 48500, items: 2 },
  { id: 'AUR-G7H8I9', date: '2024-01-05', status: 'PROCESSING', total: 125000, items: 3 },
];

const loyaltyTiers = [
  { name: 'BRONZE', minPoints: 0, color: '#CD7F32', benefits: ['Birthday bonus 500 pts', 'Early access to sales'] },
  { name: 'SILVER', minPoints: 1000, color: '#C0C0C0', benefits: ['Free express shipping', 'Birthday bonus 1000 pts', 'Dedicated support'] },
  { name: 'GOLD', minPoints: 5000, color: '#FFD700', benefits: ['Free international shipping', 'Birthday bonus 2500 pts', 'Exclusive previews', 'Annual jewellery check-up'] },
  { name: 'PLATINUM', minPoints: 20000, color: '#E5E4E2', benefits: ['Personal stylist', 'Birthday bonus 5000 pts', 'VIP event invites', 'Free customization'] },
  { name: 'DIAMOND', minPoints: 50000, color: '#B9F2FF', benefits: ['Concierge service', 'Birthday bonus 10000 pts', 'Private viewing room', 'Heirloom redesign consultation'] },
};

export default function AccountDashboard() {
  const { user } = useAuthStore();
  const { items: cartItems } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const { notifications, unreadCount } = useNotificationsStore();
  const { pointsBalance, tier, tierProgress } = useLoyaltyStore();
  const { animate } = useAnimeScope();

  useEffect(() => {
    const sections = document.querySelectorAll('[data-account-section]');
    staggerIn(Array.from(sections), {
      startDelay: 0.1,
      staggerDelay: 0.1,
      translateY: 30,
      duration: 600,
    });
  }, []);

  const currentTier = loyaltyTiers.find(t => t.name === tier) || loyaltyTiers[0];
  const nextTier = loyaltyTiers[loyaltyTiers.findIndex(t => t.name === tier) + 1];

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-gradient-to-br from-primary/5 via-background to-emerald/5 rounded-2xl p-6 lg:p-8" data-account-section>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <h1 className="font-display text-display-sm lg:text-display-md text-foreground mb-2">
              Welcome back, <span className="text-gold-gradient">{user?.name?.split(' ')[0] || 'there'}</span>!
            </h1>
            <p className="text-body-lg text-muted-foreground">
              Welcome back to your AURELIA JEWELS account. Continue shopping or manage your account.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="btn-gold data-magnetic data-gold-shimmer">
              <Sparkles className="w-5 h-5 mr-2" />
              Start Shopping
            </Link>
            <Link href="/appointments" className="btn-outline data-magnetic">
              <Calendar className="w-5 h-5 mr-2" />
              Book Appointment
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6" data-account-section>
        {stats.map((stat, i) => (
          <Link
            key={stat.label}
            href={stat.label === 'Total Orders' ? '/account/orders' : 
                 stat.label === 'Total Spent' ? '/account/orders' :
                 stat.label === 'Wishlist Items' ? '/account/wishlist' :
                 '/account/loyalty'}
            className={cn(
              'card-hover-lift p-6 relative overflow-hidden',
              'data-magnetic data-gold-shimmer'
            )}
            data-account-section
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="absolute top-4 right-4 opacity-10">
              <stat.icon className="w-12 h-12 text-primary" />
            </div>
            <div className="relative z-10">
              <p className="text-caption text-muted-foreground uppercase tracking-wider mb-1">{stat.label}</p>
              <p className="font-display text-heading-lg text-foreground mb-2">{stat.value}</p>
              <div className="flex items-center gap-1 text-caption">
                <TrendingUp className={cn('w-3 h-3', stat.trendUp ? 'text-emerald-600' : 'text-rose-600')} />
                <span className={cn('font-medium', stat.trendUp ? 'text-emerald-600' : 'text-rose-600')}>{stat.trend}</span>
                <span className="text-muted-foreground">vs last month</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div data-account-section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-heading-lg">Quick Actions</h2>
          <Link href="/shop" className="text-body-sm text-primary hover:underline flex items-center gap-1">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, i) => (
            <Link
              key={action.label}
              href={action.href}
              className={cn(
                'card-base p-6 text-center data-magnetic data-gold-shimmer',
                'hover:border-primary/50'
              )}
              style={{ animationDelay: `${i * 80}ms` }}
              data-account-section
            >
              <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <action.icon className="w-7 h-7" />
              </div>
              <h3 className="font-heading text-heading-sm mb-1">{action.label}</h3>
              <p className="text-body-sm text-muted-foreground">{action.description}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Orders */}
      <div data-account-section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-heading-lg">Recent Orders</h2>
          <Link href="/account/orders" className="text-body-sm text-primary hover:underline flex items-center gap-1">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="card-base overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 font-medium text-muted-foreground">Order</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Total</th>
                <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                  <td className="p-4">
                    <Link href={`/account/orders/${order.id}`} className="font-medium text-foreground hover:text-primary">
                      {order.id}
                    </Link>
                  </td>
                  <td className="p-4 text-body text-muted-foreground">{new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td className="p-4">
                    <span className={cn(
                      'inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium',
                      order.status === 'DELIVERED' && 'bg-emerald-50 text-emerald-700',
                      order.status === 'SHIPPED' && 'bg-primary-50 text-primary-700',
                      order.status === 'PROCESSING' && 'bg-amber-50 text-amber-700',
                      order.status === 'PENDING' && 'bg-muted text-muted-foreground',
                      order.status === 'CANCELLED' && 'bg-rose-50 text-rose-700'
                    )}>
                      {order.status}
                    </span>
                  </td>
                  <td className="p-4 text-right font-heading text-heading-sm text-foreground">{formatPrice(order.total)}</td>
                  <td className="p-4 text-right">
                    <Link href={`/account/orders/${order.id}`} className="text-body-sm text-primary hover:underline flex items-center gap-1 justify-end">
                      View Details <ChevronRight className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Loyalty Progress */}
      <div data-account-section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-heading-lg">Loyalty Progress</h2>
          <Link href="/account/loyalty" className="text-body-sm text-primary hover:underline flex items-center gap-1">
            View Details <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="card-base p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-heading text-heading-md text-foreground">{currentTier.name} Tier</p>
              <p className="text-body-sm text-muted-foreground">{pointsBalance.toLocaleString()} points</p>
            </div>
            {nextTier && (
              <div className="text-right">
                <p className="text-caption text-muted-foreground mb-1">Next: {nextTier.name} Tier</p>
                <p className="font-medium text-primary">{nextTier.minPoints - pointsBalance} points to go</p>
              </div>
            )}
          </div>
          <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary-700 via-primary-400 to-primary-200 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (pointsBalance / (nextTier?.minPoints || 50000)) * 100)}%` }}
            />
          </div>
          <div className="mt-4 grid grid-cols-2 lg:grid-cols-5 gap-4">
            {loyaltyTiers.map((tierData) => (
              <div key={tierData.name} className={cn(
                'p-4 rounded-xl text-center transition-all',
                tierData.name === currentTier.name
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'bg-muted/50 border border-border'
              )}>
                <div className="w-10 h-10 mx-auto mb-2 rounded-full flex items-center justify-center font-heading text-heading-sm text-white"
                     style={{ backgroundColor: tierData.color }}>
                  {tierData.name.charAt(0)}
                </div>
                <p className="font-heading text-heading-sm">{tierData.name}</p>
                <p className="text-caption text-muted-foreground mt-1">{tierData.minPoints.toLocaleString()} pts</p>
                {tierData.name === currentTier.name && (
                  <span className="inline-block mt-2 px-2 py-1 text-[10px] font-medium bg-primary text-primary-foreground rounded-full">Current</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Loyalty Tier Benefits */}
      <div data-account-section>
        <h2 className="font-heading text-heading-lg mb-6">Your Tier Benefits</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {currentTier.benefits.map((benefit, i) => (
            <div key={i} className="p-4 rounded-xl bg-muted/50 border border-border flex items-start gap-3" data-account-section style={{ animationDelay: `${i * 100}ms` }}>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                <CheckCircle className="w-5 h-5" />
              </div>
              <p className="text-body-sm text-foreground">{benefit}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Notifications */}
      {unreadCount > 0 && (
        <div data-account-section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-heading-lg">Notifications</h2>
            <span className="badge badge-primary">{unreadCount} unread</span>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {notifications.slice(0, 5).map((notification) => (
              <div key={notification.id} className={cn(
                'p-4 rounded-xl border border-border transition-colors',
                notification.isRead ? 'bg-background' : 'bg-primary/5 border-primary/20'
              )}>
                <div className="flex items-start gap-3">
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                    notification.priority === 'HIGH' && 'bg-rose-50 text-rose-600',
                    notification.priority === 'URGENT' && 'bg-rose-100 text-rose-700',
                    notification.type === 'ORDER_PLACED' && 'bg-primary-50 text-primary',
                    notification.type === 'PAYMENT_SUCCESS' && 'bg-emerald-50 text-emerald-600',
                    'bg-muted text-muted-foreground'
                  )}>
                    {notification.type === 'ORDER_PLACED' && <Package className="w-5 h-5" />}
                    {notification.type === 'PAYMENT_SUCCESS' && <CreditCard className="w-5 h-5" />}
                    {notification.type === 'GOLD_RATE_ALERT' && <TrendingUp className="w-5 h-5" />}
                    {notification.type === 'LOYALTY_POINTS' && <Star className="w-5 h-5" />}
                    {notification.type === 'PROMOTIONAL' && <Sparkles className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-body-sm text-foreground">{notification.title}</p>
                    <p className="text-body-sm text-muted-foreground mt-1">{notification.message}</p>
                    <p className="text-caption text-muted-foreground mt-1">{formatDate(notification.createdAt)}</p>
                  </div>
                  {!notification.isRead && (
                    <button className="p-1 text-muted-foreground hover:text-primary transition-colors" aria-label="Mark as read">
                      <CheckCircle className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {notifications.length > 5 && (
              <Link href="/account/notifications" className="btn-outline w-full mt-4 data-magnetic">
                View All Notifications
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}