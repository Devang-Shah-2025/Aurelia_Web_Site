'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Search, ChevronDown, ChevronUp, MoreVertical, Edit, Trash2, Eye, UserCheck, Download, Filter } from 'lucide-react';
import { cn, formatPrice, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  lastOrder: string;
  status: 'active' | 'inactive';
  avatar?: string;
  loyaltyTier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND';
  loyaltyPoints: number;
  addresses: number;
  createdAt: string;
}

interface CustomerTableProps {
  customers?: Customer[];
  onEdit?: (customer: Customer) => void;
  onView?: (customer: Customer) => void;
  onDelete?: (id: string) => void;
  onStatusChange?: (id: string, status: 'active' | 'inactive') => void;
  searchQuery?: string;
  statusFilter?: 'all' | 'active' | 'inactive';
  tierFilter?: string;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  itemsPerPage?: number;
}

export function CustomerTable({
  customers = [],
  onEdit,
  onView,
  onDelete,
  onStatusChange,
  searchQuery = '',
  statusFilter = 'all',
  tierFilter = 'all',
  currentPage = 1,
  onPageChange,
  itemsPerPage = 10,
}: CustomerTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<'createdAt' | 'totalSpent' | 'totalOrders' | 'loyaltyPoints'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const tableRef = useRef<HTMLTableElement>(null);
  const { animate } = useAnimeScope();

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesTier = tierFilter === 'all' || c.loyaltyTier === tierFilter;
    return matchesSearch && matchesStatus && matchesTier;
  }).sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];
    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(filteredCustomers.length / 10);
  const currentCustomers = filteredCustomers.slice((currentPage - 1) * 10, currentPage * 10);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const openDetail = (customer: any) => {
    setSelectedCustomer(customer);
    setShowDetailModal(true);
  };

  return (
    <div className="space-y-6" data-admin-section>
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6" data-admin-section>
        <div className="flex items-center gap-4">
          <h2 className="font-heading text-heading-lg">Customers</h1>
          <span className="text-body-sm text-muted-foreground">{filteredCustomers.length} customers total</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-base pl-12 pr-4 w-64"
              placeholder="Search customers..."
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
            <option value="BRONZE">Bronze</option>
            <option value="SILVER">Silver</option>
            <option value="GOLD">Gold</option>
            <option value="PLATINUM">Platinum</option>
            <option value="DIAMOND">Diamond</option>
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
                        onClick={() => onView?.(customer)}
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
  );
}

export default CustomerTable;