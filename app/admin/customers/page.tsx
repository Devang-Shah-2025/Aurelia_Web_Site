'use client';

import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, Download, Mail, Phone, MapPin, MoreVertical, Edit, Trash2, Eye } from 'lucide-react';
import { cn, formatPrice, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

const mockCustomers = [
  { id: '1', name: 'Priya Sharma', email: 'priya@example.com', phone: '+91 98765 43210', totalOrders: 5, totalSpent: 1250000, lastOrder: '2024-01-15', status: 'active', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100', loyaltyTier: 'GOLD', loyaltyPoints: 15000, addresses: 3, createdAt: '2023-06-15' },
  { id: '2', name: 'Rajesh Kumar', email: 'rajesh@example.com', phone: '+91 98765 43211', totalOrders: 3, totalSpent: 850000, lastOrder: '2024-01-10', status: 'active', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100', loyaltyTier: 'SILVER', loyaltyPoints: 8500, addresses: 2, createdAt: '2023-11-20' },
  { id: '3', name: 'Anita Desai', email: 'anita@example.com', phone: '+91 98765 43212', totalOrders: 8, totalSpent: 2100000, lastOrder: '2024-01-20', status: 'active', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100', loyaltyTier: 'PLATINUM', loyaltyPoints: 45000, addresses: 4, createdAt: '2023-03-10' },
  { id: '4', name: 'Vikram Singh', email: 'vikram@example.com', phone: '+91 98765 43213', totalOrders: 2, totalSpent: 350000, lastOrder: '2024-01-05', status: 'inactive', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100', loyaltyTier: 'BRONZE', loyaltyPoints: 3500, addresses: 1, createdAt: '2023-12-01' },
  { id: '5', name: 'Meera Patel', email: 'meera@example.com', phone: '+91 98765 43214', totalOrders: 12, totalSpent: 3200000, lastOrder: '2024-01-18', status: 'active', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100', loyaltyTier: 'DIAMOND', loyaltyPoints: 125000, addresses: 5, createdAt: '2022-08-15' },
];

export default function AdminCustomers() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const { animate } = useAnimeScope();

  const itemsPerPage = 10;
  const filteredCustomers = mockCustomers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesTier = tierFilter === 'all' || c.loyaltyTier === tierFilter;
    return matchesSearch && matchesStatus && matchesTier;
  });

  const totalPages = Math.ceil(filteredCustomers.length / 10);
  const currentCustomers = filteredCustomers.slice((currentPage - 1) * 10, currentPage * 10);

  const loyaltyTiers = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND'];

  const getTierColor = (tier: string) => {
    const colors: Record<string, string> = {
      BRONZE: '#CD7F32', SILVER: '#C0C0C0', GOLD: '#FFD700', PLATINUM: '#E5E4E2', DIAMOND: '#B9F2FF'
    };
    return colors[tier] || '#666';
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8" data-admin-section>
          <div>
            <h1 className="font-display text-display-sm text-foreground">Customers</h1>
            <p className="text-body text-muted-foreground">Manage your customer relationships</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input
                type="search"
                placeholder="Search customers..."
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
            </select>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="input-base w-auto"
            >
              <option value="all">All Tiers</option>
              {['BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND'].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <button className="btn-outline data-magnetic flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8" data-admin-section>
          <StatCard title="Total Customers" value={mockCustomers.length.toLocaleString()} change="+12%" changeType="up" icon={<Users className="w-6 h-6" />} color="#C9A24B" />
          <StatCard title="Active Customers" value={mockCustomers.filter(c => c.status === 'active').length.toLocaleString()} change="+8%" changeType="up" icon={<UserCheck className="w-6 h-6" />} color="#0F3D2E" />
          <StatCard title="Total Revenue", value="₹4.2 Cr" change="+15%" changeType="up" icon={<DollarSign className="w-6 h-6" />} color="#B76E79" />
          <StatCard title="Avg Order Value", value="₹18,500" change="+2.1%" changeType="up" icon={<TrendingUp className="w-6 h-6" />} color="#0F3D2E" />
        </div>

        {/* Customers Table */}
        <div className="card-base overflow-hidden" data-admin-section>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-body-sm text-muted-foreground">Show</label>
              <select className="input-base w-auto" onChange={(e) => setItemsPerPage(Number(e.target.value))}>
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
                <option value={50}>50 per page</option>
                <option value={100}>100 per page</option>
              </select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left p-4 font-medium text-muted-foreground">Customer</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Tier</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Orders</th>
                    <th className="text-right p-4 font-medium text-muted-foreground">Total Spent</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Last Order</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                    <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentCustomers.map((customer) => (
                    <tr key={customer.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="p-4">
                        <Link href={`/admin/customers/${customer.id}`} className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-muted">
                            {customer.avatar ? (
                              <Image src={customer.avatar} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-medium">
                                {customer.name[0]}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-foreground truncate max-w-[150px]">{customer.name}</p>
                            <p className="text-caption text-muted-foreground truncate max-w-[150px]">{customer.email}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="p-4">
                        <span className={cn(
                          'inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium',
                          customer.loyaltyTier === 'BRONZE' && 'bg-amber-100 text-amber-800',
                          customer.loyaltyTier === 'SILVER' && 'bg-gray-100 text-gray-700',
                          customer.loyaltyTier === 'GOLD' && 'bg-yellow-100 text-yellow-800',
                          customer.loyaltyTier === 'PLATINUM' && 'bg-gray-100 text-gray-700',
                          customer.loyaltyTier === 'DIAMOND' && 'bg-blue-100 text-blue-800'
                        )}>
                          {customer.loyaltyTier}
                        </span>
                      </td>
                      <td className="p-4 text-right font-medium text-foreground">{customer.totalOrders}</td>
                      <td className="p-4 text-right font-heading text-heading-sm text-foreground">{formatPrice(customer.totalSpent)}</td>
                      <td className="p-4 text-muted-foreground">{formatDate(customer.lastOrder)}</td>
                      <td className="p-4">
                        <span className={cn(
                          'inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium',
                          customer.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        )}>
                          {customer.status === 'active' ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => { /* view details */ }}
                            className="p-2 rounded-lg hover:bg-accent transition-colors"
                            aria-label="View details"
                          >
                            <Eye className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                          </button>
                          <button
                            onClick={() => { /* edit */ }}
                            className="p-2 rounded-lg hover:bg-accent transition-colors"
                            aria-label="Edit"
                          >
                            <Edit className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                          </button>
                          <button
                            onClick={() => { /* delete */ }}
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

            {/* Pagination */}
            <div className="flex items-center justify-between mt-6">
              <p className="text-body-sm text-muted-foreground">
                Showing {(currentPage - 1) * 10 + 1} to {Math.min(currentPage * 10, filteredCustomers.length)} of {filteredCustomers.length} customers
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
      </div>
    </AdminLayout>
  );
}

export default AdminCustomers;