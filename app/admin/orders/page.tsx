'use client';

import { AdminLayout } from '@/components/admin/AdminLayout';
import { OrderTable } from '@/components/admin/OrderTable';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useState } from 'react';

const mockOrders = [
  {
    id: '1',
    orderNumber: 'AUR-A1B2C3',
    customer: { name: 'Priya Sharma', email: 'priya@example.com', phone: '+91 98765 43210' },
    status: 'DELIVERED',
    items: [
      { id: '1', name: 'Maharani Bridal Necklace Set', sku: 'BRD-NEC-001', quantity: 1, price: 485000, image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400' },
    ],
    shippingAddress: { firstName: 'Priya', lastName: 'Sharma', addressLine1: '123 Marine Drive', city: 'Mumbai', state: 'Maharashtra', postalCode: '400020', country: 'IN', phone: '+91 98765 43210' },
    billingAddress: { firstName: 'Priya', lastName: 'Sharma', addressLine1: '123 Marine Drive', city: 'Mumbai', state: 'Maharashtra', postalCode: '400020', country: 'IN', phone: '+91 98765 43210' },
    shippingMethod: 'express',
    paymentMethod: 'razorpay',
    subtotal: 485000,
    discountAmount: 0,
    shippingAmount: 0,
    taxAmount: 14550,
    total: 499550,
    currency: 'INR',
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-20T14:30:00Z',
    statusHistory: [
      { status: 'PENDING', note: 'Order placed', createdAt: '2024-01-15T10:30:00Z', changedBy: 'customer' },
      { status: 'CONFIRMED', note: 'Payment confirmed', createdAt: '2024-01-15T10:35:00Z', changedBy: 'system' },
      { status: 'PROCESSING', note: 'Order processing started', createdAt: '2024-01-16T09:00:00Z', changedBy: 'staff' },
      { status: 'SHIPPED', note: 'Shipped via express', createdAt: '2024-01-18T14:00:00Z', changedBy: 'staff' },
      { status: 'DELIVERED', note: 'Delivered to customer', createdAt: '2024-01-20T14:30:00Z', changedBy: 'courier' },
    ],
    payments: [{ provider: 'RAZORPAY', status: 'CAPTURED', amount: 499550, method: 'UPI', capturedAt: '2024-01-15T10:35:00Z' }],
    invoice: { id: '1', invoiceNumber: 'INV-AUR-A1B2C3', pdfUrl: '/invoices/INV-AUR-A1B2C3.pdf' },
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-20T14:30:00Z',
  },
];

const statusColors: Record<string, string> = {
  PENDING: 'bg-muted text-muted-foreground',
  CONFIRMED: 'bg-primary-50 text-primary-700',
  PROCESSING: 'bg-amber-50 text-amber-700',
  SHIPPED: 'bg-primary-50 text-primary-700',
  DELIVERED: 'bg-emerald-50 text-emerald-700',
  CANCELLED: 'bg-rose-50 text-rose-700',
  RETURNED: 'bg-rose-50 text-rose-700',
  REFUNDED: 'bg-rose-50 text-rose-700',
  PARTIALLY_REFUNDED: 'bg-amber-50 text-amber-700',
};

const getStatusColor = (status: string) => statusColors[status] || 'bg-muted text-muted-foreground';

const mockOrders = [/* ... */];

const statusColors: Record<string, string> = {
  PENDING: 'bg-muted text-muted-foreground',
  CONFIRMED: 'bg-primary-50 text-primary-700',
  PROCESSING: 'bg-amber-50 text-amber-700',
  SHIPPED: 'bg-primary-50 text-primary-700',
  DELIVERED: 'bg-emerald-50 text-emerald-700',
  CANCELLED: 'bg-rose-50 text-rose-700',
  RETURNED: 'bg-rose-50 text-rose-700',
  REFUNDED: 'bg-rose-50 text-rose-700',
  PARTIALLY_REFUNDED: 'bg-amber-50 text-amber-700',
};

const getStatusColor = (status: string) => statusColors[status] || 'bg-muted text-muted-foreground';

export default function AdminOrders() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RETURNED' | 'REFUNDED' | 'PARTIALLY_REFUNDED'>('all');
  const [sortBy, setSortBy] = useState<'createdAt' | 'total' | 'status'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const { animate } = useAnimeScope();

  const itemsPerPage = 10;
  const filteredOrders = mockOrders.filter(order => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];
    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(filteredOrders.length / 10);
  const currentOrders = filteredOrders.slice((currentPage - 1) * 10, currentPage * 10);

  const handleSort = (field: 'createdAt' | 'total' | 'status') => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const openDetail = (order: any) => {
    setSelectedOrder(order);
    setShowDetailModal(true);
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6" data-admin-section>
          <div className="flex items-center gap-4">
            <div>
              <h1 className="font-display text-heading-lg">Orders</h1>
              <p className="text-body-sm text-muted-foreground">{mockOrders.length} orders total</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search orders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-base pl-12 pr-4 w-64"
                placeholder="Search orders..."
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="input-base w-auto"
            >
              <option value="all">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PROCESSING">Processing</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="RETURNED">Returned</option>
              <option value="REFUNDED">Refunded</option>
            </select>
            <button className="btn-outline data-magnetic flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* Orders Table */}
        <div className="card-base overflow-hidden" data-admin-section>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-4 font-medium text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => handleSort('orderNumber')}>
                    Order <ChevronUp className="w-4 h-4 inline ml-1" />
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => handleSort('customer')}>
                    Customer <ChevronUp className="w-4 h-4 inline ml-1" />
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => handleSort('status')}>
                    Status <ChevronUp className="w-4 h-4 inline ml-1" />
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => handleSort('total')}>
                    Total <ChevronUp className="w-4 h-4 inline ml-1" />
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground cursor-pointer hover:text-foreground" onClick={() => handleSort('createdAt')}>
                    Date <ChevronUp className="w-4 h-4 inline ml-1" />
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Payment</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="p-4">
                      <Link href={`/admin/orders/${order.id}`} className="font-mono text-foreground hover:text-primary transition-colors">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="p-4">
                      <div>
                        <p className="font-medium text-foreground">{order.customer.name}</p>
                        <p className="text-body-sm text-muted-foreground">{order.customer.email}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={cn('inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium', getStatusColor(order.status))}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-right font-heading text-heading-sm text-foreground">{formatPrice(order.total)}</td>
                    <td className="p-4 text-right text-body-sm text-muted-foreground">{formatDate(order.createdAt)}</td>
                    <td className="p-4">
                      <span className={cn(
                        'inline-flex items-center gap-1 px-2 py-1 rounded text-caption font-medium',
                        order.payments[0]?.status === 'CAPTURED' ? 'bg-emerald-50 text-emerald-700' :
                        order.payments[0]?.status === 'PENDING' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                      )}>
                        {order.payments[0]?.method || 'N/A'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openDetail(order)}
                          className="p-2 rounded-lg hover:bg-accent transition-colors"
                          aria-label="View details"
                        >
                          <Eye className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                        </button>
                        <button
                          onClick={() => onEdit?.(order)}
                          className="p-2 rounded-lg hover:bg-accent transition-colors"
                          aria-label="Edit"
                        >
                          <Edit className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                        </button>
                        <button
                          onClick={() => onDelete?.(order.id)}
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
              Showing {(currentPage - 1) * 10 + 1} to {Math.min(currentPage * 10, mockOrders.length)} of {mockOrders.length} orders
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

export default AdminOrders;