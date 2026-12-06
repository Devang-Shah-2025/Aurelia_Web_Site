'use client';

import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useState } from 'react';
import { Plus, Search, ChevronLeft, ChevronRight, Edit, Trash2, Eye, MoreVertical, Calendar, CalendarDays } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

const mockCoupons = [
  { id: '1', code: 'WELCOME10', name: 'Welcome Discount', description: '10% off on first order', type: 'PERCENTAGE', value: 10, minOrderAmount: 10000, maxDiscountAmount: 5000, usageLimit: null, usageCount: 245, userUsageLimit: 1, applicableProducts: [], applicableCategories: [], excludedProducts: [], excludedCategories: [], startsAt: '2024-01-01', endsAt: '2024-12-31', isActive: true, isStackable: false, createdAt: '2024-01-01' },
  { id: '2', code: 'GOLD5000', name: 'Gold Purchase Offer', description: '₹5,000 off on gold jewellery above ₹1L', type: 'FIXED_AMOUNT', value: 5000, minOrderAmount: 100000, maxDiscountAmount: 5000, usageLimit: 500, usageCount: 123, userUsageLimit: 1, applicableProducts: [], applicableCategories: ['gold'], excludedProducts: [], excludedCategories: [], startsAt: '2024-01-01', endsAt: '2024-12-31', isActive: true, isStackable: false, createdAt: '2024-01-15' },
  { id: '3', code: 'BRIDAL20', name: 'Bridal Collection Offer', description: '20% off on bridal collection', type: 'PERCENTAGE', value: 20, minOrderAmount: 200000, maxDiscountAmount: 50000, usageLimit: 100, usageCount: 67, userUsageLimit: 1, applicableProducts: [], applicableCategories: ['bridal'], excludedProducts: [], excludedCategories: [], startsAt: '2024-10-01', endsAt: '2025-03-31', isActive: true, isStackable: false, createdAt: '2024-10-01' },
  { id: '4', code: 'FREESHIP', name: 'Free Shipping', description: 'Free shipping on all orders', type: 'FREE_SHIPPING', value: 0, minOrderAmount: null, maxDiscountAmount: null, usageLimit: null, usageCount: 1567, userUsageLimit: 5, applicableProducts: [], applicableCategories: [], excludedProducts: [], excludedCategories: [], startsAt: '2024-01-01', endsAt: null, isActive: true, isStackable: true, createdAt: '2024-01-01' },
  { id: '5', code: 'FESTIVE15', name: 'Festive Offer', description: '15% off sitewide', type: 'PERCENTAGE', value: 15, minOrderAmount: 50000, maxDiscountAmount: 10000, usageLimit: 1000, usageCount: 432, userUsageLimit: 1, applicableProducts: [], applicableCategories: [], excludedProducts: [], excludedCategories: [], startsAt: '2024-10-01', endsAt: '2024-12-31', isActive: true, isStackable: false, createdAt: '2024-10-01' },
];

export default function AdminCoupons() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'expired'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingCoupon, setEditingCoupon] = useState<typeof mockCoupons[0] | null>(null);
  const { animate } = useAnimeScope();

  const statusFilterOptions = ['all', 'active', 'inactive', 'expired'];
  const typeFilterOptions = ['all', 'PERCENTAGE', 'FIXED_AMOUNT', 'FREE_SHIPPING', 'GIFT'];

  const filteredCoupons = mockCoupons.filter(c => {
    const matchesSearch = c.code.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && c.isActive && (!c.endsAt || new Date(c.endsAt) > new Date())) ||
      (statusFilter === 'inactive' && (!c.isActive || (c.endsAt && new Date(c.endsAt) <= new Date()))) ||
      (statusFilter === 'expired' && c.endsAt && new Date(c.endsAt) <= new Date());
    const matchesType = typeFilter === 'all' || c.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const totalPages = Math.ceil(mockCoupons.length / 10);
  const currentCoupons = mockCoupons.slice((currentPage - 1) * 10, currentPage * 10);

  const getStatusBadge = (coupon: typeof mockCoupons[0]) => {
    if (!coupon.isActive) return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium bg-rose-50 text-rose-700">Inactive</span>;
    if (coupon.endsAt && new Date(coupon.endsAt) <= new Date()) return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium bg-rose-50 text-rose-700">Expired</span>;
    return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium bg-emerald-50 text-emerald-700">Active</span>;
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      PERCENTAGE: 'bg-primary-50 text-primary-700',
      FIXED_AMOUNT: 'bg-emerald-50 text-emerald-700',
      FREE_SHIPPING: 'bg-blue-50 text-blue-700',
      GIFT: 'bg-rose-50 text-rose-700',
    };
    return <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium ${colors[type] || 'bg-muted text-muted-foreground'}`}>{type}</span>;
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8" data-admin-section>
          <div>
            <h1 className="font-display text-display-sm text-foreground">Coupons</h1>
            <p className="text-body text-muted-foreground">Manage discount coupons and promotions</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input
                type="search"
                placeholder="Search coupons..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-base pl-12 pr-4 w-64"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="input-base w-auto"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="expired">Expired</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-base w-auto"
            >
              <option value="all">All Types</option>
              <option value="PERCENTAGE">Percentage</option>
              <option value="FIXED_AMOUNT">Fixed Amount</option>
              <option value="FREE_SHIPPING">Free Shipping</option>
              <option value="GIFT">Gift</option>
            </select>
            <button className="btn-gold data-magnetic data-gold-shimmer">
              <Plus className="w-5 h-5 mr-2" />
              Create Coupon
            </button>
          </div>
        </div>

        <div className="card-base overflow-hidden" data-admin-section>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-4 font-medium text-muted-foreground">Code</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Name</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Type</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Value</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Usage</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Validity</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentCoupons.map((coupon) => (
                  <tr key={coupon.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="p-4 font-mono font-medium text-foreground">{coupon.code}</td>
                    <td className="p-4 font-medium text-foreground">{coupon.name}</td>
                    <td className="p-4">{getTypeBadge(coupon.type)}</td>
                    <td className="p-4 font-medium text-foreground">
                      {coupon.type === 'PERCENTAGE' ? `${coupon.value}%` : coupon.type === 'FIXED_AMOUNT' ? formatPrice(coupon.value) : coupon.type === 'FREE_SHIPPING' ? 'Free Shipping' : 'Gift'}
                    </td>
                    <td className="p-4 text-body-sm text-muted-foreground">
                      {coupon.usageLimit ? `${coupon.usageCount}/${coupon.usageLimit}` : `${coupon.usageCount}/∞`}
                    </td>
                    <td className="p-4 text-body-sm text-muted-foreground">
                      {coupon.startsAt && new Date(coupon.startsAt).toLocaleDateString('en-IN')} - 
                      {coupon.endsAt ? new Date(coupon.endsAt).toLocaleDateString('en-IN') : 'No expiry'}
                    </td>
                    <td className="p-4">{getStatusBadge(coupon)}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { /* view */ }}
                          className="p-2 rounded-lg hover:bg-accent transition-colors"
                          aria-label="View"
                        >
                          <Eye className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                        </button>
                        <button
                          onClick={() => setEditingCoupon(coupon)}
                          className="p-2 rounded-lg hover:bg-accent transition-colors"
                          aria-label="Edit"
                        >
                          <Edit className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                        </button>
                        <button
                          className="p-2 rounded-lg hover:bg-rose-50 text-rose-500 hover:bg-rose-100 transition-colors"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-6">
            <p className="text-body-sm text-muted-foreground">
              Showing {(currentPage - 1) * 10 + 1} to {Math.min(currentPage * 10, mockCoupons.length)} of {mockCoupons.length} coupons
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="btn-ghost btn-icon p-2 disabled:opacity-30"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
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
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage >= totalPages}
                className="btn-ghost btn-icon p-2 disabled:opacity-30"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminCoupons;