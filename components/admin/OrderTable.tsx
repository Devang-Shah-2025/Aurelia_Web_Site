'use client';

import { useState, useRef, useEffect } from 'react';
import { cn, formatPrice, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { 
  ChevronLeft, ChevronRight, Search, Filter, ChevronDown, ChevronUp, 
  MoreVertical, Edit, Trash2, Eye, Check, X, Shield, Truck, 
  RotateCcw, Crown, DollarSign, Package, Clock, AlertCircle,
  MoreHorizontal, Download, Printer, Mail, MapPin, Phone
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Order {
  id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RETURNED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
  items: Array<{
    id: string;
    name: string;
    sku: string;
    quantity: number;
    price: number;
    image: string;
  }>;
  shippingAddress: {
    firstName: string;
    lastName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone: string;
  };
  billingAddress: {
    firstName: string;
    lastName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone: string;
  };
  shippingMethod: string;
  paymentMethod: string;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  taxAmount: number;
  total: number;
  currency: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  statusHistory: Array<{
    status: string;
    note?: string;
    createdAt: string;
    changedBy: string;
  }>;
  payments: Array<{
    provider: string;
    status: string;
    amount: number;
    method?: string;
    capturedAt?: string;
  }>;
  invoice?: {
    id: string;
    invoiceNumber: string;
    pdfUrl?: string;
  };
}

const mockOrders: Order[] = [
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

export function OrderTable({ 
  orders = mockOrders,
  onEdit,
  onView,
  onDelete,
  onStatusChange,
}: {
  orders?: Order[];
  onEdit?: (order: Order) => void;
  onView?: (order: Order) => void;
  onDelete?: (id: string) => void;
  onStatusChange?: (id: string, status: Order['status']) => void;
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Order['status']>('all');
  const [sortBy, setSortBy] = useState<'createdAt' | 'total' | 'status'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const tableRef = useRef<HTMLTableElement>(null);
  const { animate } = useAnimeScope();

  const itemsPerPage = 10;
  const filteredOrders = (orders || mockOrders).filter(order => {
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

  const getStatusColor = (status: Order['status']) => statusColors[status] || 'bg-muted text-muted-foreground';

  const handleSort = (field: 'createdAt' | 'total' | 'status') => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const openDetail = (order: Order) => {
    setSelectedOrder(order);
    setShowDetailModal(true);
  };

  const handleStatusChange = async (orderId: string, newStatus: Order['status']) => {
    if (onStatusChange) {
      await onStatusChange(orderId, newStatus);
    }
  };

  return (
    <div className="space-y-6" data-admin-section>
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6" data-admin-section>
        <div className="flex items-center gap-4">
          <h2 className="font-heading text-heading-lg">Orders</h2>
          <span className="text-body-sm text-muted-foreground">{mockOrders.length} orders total</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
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
                      {order.payments[0]?.provider || 'N/A'}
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
            Showing {(currentPage - 1) * 10 + 1} to {Math.min(currentPage * 10, (orders || mockOrders).length)} of {(orders || mockOrders).length} orders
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

      {/* Order Detail Modal */}
      {showDetailModal && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-onyx-900/80 backdrop-blur-sm" onClick={() => setShowDetailModal(false)}>
          <div className="bg-background rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-elevation-5 animate-scale-in">
            <div className="sticky top-0 flex items-center justify-between p-4 border-b border-border bg-background/95 backdrop-blur-sm z-10">
              <h2 className="font-heading text-heading-md">Order Details</h2>
              <button onClick={() => setShowDetailModal(false)} className="p-2 rounded-lg hover:bg-accent transition-colors">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Order Header */}
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-border">
                <div>
                  <h3 className="font-heading text-heading-lg">{selectedOrder.orderNumber}</h3>
                  <span className={cn('inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium mt-1', getStatusColor(selectedOrder.status))}>
                    {selectedOrder.status}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-heading text-heading-lg text-primary">{formatPrice(selectedOrder.total)}</span>
                  <span className="text-body-sm text-muted-foreground">{formatDate(selectedOrder.createdAt)}</span>
                </div>
              </div>

              {/* Customer Info */}
              <div className="grid lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-heading text-heading-sm mb-3">Customer</h4>
                  <div className="space-y-2 text-body-sm">
                    <p><span className="font-medium">Name:</span> {selectedOrder.customer.name}</p>
                    <p><span className="font-medium">Email:</span> {selectedOrder.customer.email}</p>
                    <p><span className="font-medium">Phone:</span> {selectedOrder.customer.phone}</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-heading text-heading-sm mb-3">Shipping Address</h4>
                  <address className="text-body-sm text-muted-foreground not-italic space-y-1">
                    <p>{selectedOrder.shippingAddress.firstName} {selectedOrder.shippingAddress.lastName}</p>
                    <p>{selectedOrder.shippingAddress.addressLine1}</p>
                    {selectedOrder.shippingAddress.addressLine2 && <p>{selectedOrder.shippingAddress.addressLine2}</p>}
                    <p>{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.postalCode}</p>
                    <p>{selectedOrder.shippingAddress.country}</p>
                    <p>Phone: {selectedOrder.shippingAddress.phone}</p>
                  </address>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h4 className="font-heading text-heading-sm mb-3">Items</h4>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-3 font-medium text-muted-foreground">Product</th>
                        <th className="text-right p-3 font-medium text-muted-foreground">Qty</th>
                        <th className="text-right p-3 font-medium text-muted-foreground">Price</th>
                        <th className="text-right p-3 font-medium text-muted-foreground">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map(item => (
                        <tr key={item.id} className="border-b border-border">
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <Image src={item.image} alt={item.name} width={50} height={50} className="w-12 h-12 rounded-lg object-cover" />
                              <div>
                                <p className="font-medium">{item.name}</p>
                                <p className="text-body-sm text-muted-foreground">{item.sku}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-right">{item.quantity}</td>
                          <td className="p-3 text-right">{formatPrice(item.price)}</td>
                          <td className="p-3 text-right font-medium">{formatPrice(item.price * item.quantity)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="lg:col-span-1">
                <div className="bg-muted/50 rounded-xl p-6">
                  <h4 className="font-heading text-heading-sm mb-4">Price Breakdown</h4>
                  <dl className="space-y-3 text-body-sm">
                    <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatPrice(selectedOrder.subtotal)}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd>{formatPrice(selectedOrder.shippingAmount)}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Tax (3%)</dt><dd>{formatPrice(selectedOrder.taxAmount)}</dd></div>
                    {selectedOrder.discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-600"><dt>Discount</dt><dd>-{formatPrice(selectedOrder.discountAmount)}</dd></div>
                    )}
                    <div className="flex justify-between border-t border-border pt-3 font-heading text-heading-sm text-primary">
                      <dt>Total</dt><dd>{formatPrice(selectedOrder.total)}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Status Timeline */}
              <div>
                <h4 className="font-heading text-heading-sm mb-4">Status Timeline</h4>
                <div className="space-y-4">
                  {selectedOrder.statusHistory.map((history, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="relative flex-shrink-0 w-8">
                        <div className={cn('w-3 h-3 rounded-full border-2', index === selectedOrder.statusHistory.length - 1 ? 'bg-primary border-primary' : 'bg-muted border-border'))} />
                        {index < selectedOrder.statusHistory.length - 1 && <div className="absolute top-8 bottom-0 left-3.5 w-0.5 bg-border" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={cn('px-2 py-0.5 rounded text-caption font-medium', index === selectedOrder.statusHistory.length - 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                            {history.status}
                          </span>
                          <span className="text-caption text-muted-foreground">{formatDate(history.createdAt)}</span>
                        </div>
                        <p className="text-body-sm text-muted-foreground">{history.note}</p>
                        <p className="text-caption text-muted-foreground">By {history.changedBy}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-6 border-t border-border">
                <button onClick={() => setShowDetailModal(false)} className="btn-outline">Close</button>
                <button className="btn-primary data-magnetic">
                  <Printer className="w-4 h-4 mr-2" />
                  Print Invoice
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OrderTable;