'use client';

import { useState, useRef, useEffect } from 'react';
import { Bell, ChevronLeft, ChevronRight, Shield, Heart, MessageSquare, ExternalLink, Check, X, Loader2, RotateCcw, Filter, Bell as BellIcon, Mail, Calendar, Truck, Crown, Sparkles, Star, Heart, Shield as ShieldIcon, RotateCcw, MessageSquare as MessageSquareIcon, CheckCircle, AlertCircle, Trash2, Eye, RotateCcw, Filter as FilterIcon } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { Layout } from '@/components/layout/AccountLayout';
import { useNotificationsStore } from '@/store';

const mockNotifications = [
  { id: '1', type: 'ORDER_PLACED', title: 'Order Confirmed', message: 'Your order AUR-A1B2C3 has been confirmed', data: { orderId: 'AUR-A1B2C3' }, actionUrl: '/account/orders/AUR-A1B2C3', isRead: false, priority: 'HIGH', createdAt: '2024-01-15T10:30:00Z' },
  { id: '2', type: 'PAYMENT_SUCCESS', title: 'Payment Successful', message: 'Your payment of ₹85,000 has been processed', data: { amount: 85000 }, actionUrl: '/account/orders/AUR-A1B2C3', isRead: false, priority: 'HIGH', createdAt: '2024-01-15T10:35:00Z' },
  { id: '3', type: 'ORDER_SHIPPED', title: 'Order Shipped', message: 'Your order AUR-A1B2C3 has been shipped', data: { orderId: 'AUR-A1B2C3', trackingNumber: 'TRK123456' }, actionUrl: '/account/orders/AUR-A1B2C3', isRead: true, priority: 'NORMAL', createdAt: '2024-01-18T14:00:00Z' },
  { id: '4', type: 'ORDER_DELIVERED', title: 'Order Delivered', message: 'Your order AUR-A1B2C3 has been delivered', data: { orderId: 'AUR-A1B2C3' }, actionUrl: '/account/orders/AUR-A1B2C3', isRead: true, priority: 'NORMAL', createdAt: '2024-01-20T14:30:00Z' },
  { id: '5', type: 'GOLD_RATE_ALERT', title: 'Gold Rate Alert', message: 'Gold prices have dropped by 0.5% today. Great time to buy!', data: { changePercent: -0.5 }, actionUrl: '/gold-rates', isRead: false, priority: 'HIGH', createdAt: '2024-01-20T09:00:00Z' },
  { id: '6', type: 'PROMOTIONAL', title: 'Festive Offer: 15% Off', message: 'Celebrate the season with 15% off on all diamond jewellery', data: { couponCode: 'FESTIVE15' }, actionUrl: '/collections/diamond', isRead: false, priority: 'NORMAL', createdAt: '2024-01-10T10:00:00Z' },
  { id: '7', type: 'LOYALTY_POINTS', title: 'Points Earned!', message: 'You earned 4,500 loyalty points on your recent purchase', data: { points: 4500 }, actionUrl: '/account/loyalty', isRead: true, priority: 'NORMAL', createdAt: '2024-01-15T10:35:00Z' },
  { id: '8', type: 'APPOINTMENT_REMINDER', title: 'Appointment Reminder', message: 'Your consultation is tomorrow at 10:00 AM', data: { appointmentId: 'APT-123' }, actionUrl: '/account/appointments', isRead: false, priority: 'HIGH', createdAt: '2024-01-19T18:00:00Z' },
];

export default function NotificationsPage() {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showDetail, setShowDetail] = useState<typeof mockNotifications[0] | null>(null);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotificationsStore();
  const { animate } = useAnimeScope();

  const filteredNotifications = mockNotifications.filter(n => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'read') return n.isRead;
    return true;
  });

  const handleMarkAllRead = () => {
    markAllAsRead();
  };

  const handleMarkRead = (id: string) => {
    markAsRead(id);
  };

  return (
    <Layout>
      <div className="container-custom py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8 lg:mb-12" data-reveal-section>
          <div>
            <h1 className="font-display text-display-sm lg:text-display-md text-foreground mb-2">Notifications</h1>
            <p className="text-body text-muted-foreground">Stay updated with your account activity</p>
          </div>
          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="btn-primary data-magnetic data-gold-shimmer flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                Mark All as Read ({unreadCount})
              </button>
            )}
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="input-base w-auto"
            >
              <option value="all">All Notifications</option>
              <option value="unread">Unread Only</option>
              <option value="read">Read Only</option>
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8 lg:mb-12" data-reveal-section>
          <StatCard title="Total" value={mockNotifications.length} change="" changeType="up" icon={<BellIcon className="w-6 h-6" />} color="#C9A24B" />
          <StatCard title="Unread" value={unreadCount} change="+3" changeType="up" icon={<BellIcon className="w-6 h-6" />} color="#EF4444" />
          <StatCard title="This Week" value="12" change="+2" changeType="up" icon={<Calendar className="w-6 h-6" />} color="#0F3D2E" />
          <StatCard title="High Priority", value="3" change="0" changeType="up" icon={<AlertCircle className="w-6 h-6" />} color="#EF4444" />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-8" data-reveal-section>
          <div className="flex flex-wrap gap-2">
            {['all', 'unread', 'read'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={cn(
                  'px-4 py-2 rounded-lg text-body-sm font-medium transition-colors',
                  filter === f
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4" data-reveal-section>
          {mockNotifications.map((notification, index) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              index={index}
              onMarkRead={() => handleMarkRead(notification.id)}
              onView={() => { /* setShowDetail(n) */ }}
            />
          )}

          {mockNotifications.length === 0 && (
            <div className="text-center py-16 lg:py-24" data-reveal-section>
              <Bell className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
              <h2 className="font-display text-display-sm text-foreground mb-2">No Notifications</h2>
              <p className="text-body text-muted-foreground">You're all caught up!</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="btn-ghost btn-icon p-2 disabled:opacity-30"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: 3 }, (_, i) => i + 1).map(page => (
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
            onClick={() => setCurrentPage(prev => Math.min(3, prev + 1))}
            disabled={currentPage >= 3}
            className="btn-ghost btn-icon p-2 disabled:opacity-30"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </Layout>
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
          {changeType === 'up' && <ArrowUpRight className="w-4 h-4 text-emerald-600" />}
          {changeType === 'down' && <ArrowDownRight className="w-4 h-4 text-rose-600" />}
          <span className={cn('font-medium', changeType === 'up' ? 'text-emerald-600' : 'text-rose-600')}>{change}</span>
          <span className="text-muted-foreground">vs last period</span>
        </div>
      </div>
    </div>
  );
}

export default NotificationsPage;