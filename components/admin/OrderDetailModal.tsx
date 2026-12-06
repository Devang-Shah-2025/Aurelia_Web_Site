'use client';

import { useState, useRef, useEffect } from 'react';
import { cn, formatPrice, formatDate } from '@/lib/utils';
import { 
  X, ChevronRight, Shield, Truck, RotateCcw, Crown, 
  Package, CreditCard, Calendar, MapPin, Phone, Mail, 
  CheckCircle, AlertCircle, Printer, Download, Eye, Edit,
  MoreHorizontal, Star, Heart, MessageSquare, Shield as ShieldIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { magneticButton, staggerIn } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

interface OrderDetailModalProps {
  order: any;
  isOpen: boolean;
  onClose: () => void;
  onPrint: () => void;
  onStatusChange: (status: string) => void;
}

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

export function OrderDetailModal({ 
  order, 
  isOpen, 
  onClose, 
  onPrint, 
  onStatusChange 
}: OrderDetailModalProps) {
  const { animate } = useAnimeScope();
  const [activeTab, setActiveTab] = useState<'details' | 'timeline' | 'payments' | 'items'>('details');

  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-onyx-900/80 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="order-detail-title">
      <div className="bg-background rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-elevation-5 animate-scale-in">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-4 border-b border-border bg-background/95 backdrop-blur-sm z-10">
          <h2 id="order-detail-title" className="font-heading text-heading-md">{order.orderNumber}</h2>
          <div className="flex items-center gap-2">
            <span className={cn('inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium', getStatusColor(order.status))}>
              {order.status}
            </span>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-accent transition-colors" aria-label="Close">
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-border">
          <nav className="flex gap-1 px-4" role="tablist" aria-label="Order details tabs">
            {[
              { id: 'details', label: 'Details', icon: 'FileText' },
              { id: 'items', label: 'Items', icon: 'Package' },
              { id: 'timeline', label: 'Timeline', icon: 'Clock' },
              { id: 'payments', label: 'Payments', icon: 'CreditCard' },
              { id: 'shipping', label: 'Shipping', icon: 'Truck' },
            ].map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`panel-${tab.id}`}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'tabs-gold-trigger px-4 py-2',
                  activeTab === tab.id && 'bg-background text-primary'
                )}
              >
                <tab.icon className="w-4 h-4 mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Panels */}
        <div className="p-6 space-y-6">
          {/* Details Tab */}
          <div role="tabpanel" id="panel-details" aria-labelledby="tab-details" className={cn('animate-fade-in', activeTab !== 'details' && 'hidden')}>
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Order Info */}
              <div className="space-y-4">
                <h3 className="font-heading text-heading-md">Order Information</h3>
                <dl className="space-y-3 text-body-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Order Number</dt>
                    <dd className="font-medium font-mono">{order.orderNumber}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Status</dt>
                    <dd>
                      <span className={cn('inline-flex items-center gap-1 px-3 py-1 rounded-full text-caption font-medium', getStatusColor(order.status))}>
                        {order.status}
                      </span>
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Date</dt>
                    <dd>{formatDate(order.createdAt)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Customer</dt>
                    <dd className="font-medium">{order.customer.name}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Email</dt>
                    <dd>{order.customer.email}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd>{order.customer.phone}</dd>
                  </div>
                </dl>
              </div>

              {/* Shipping Address */}
              <div className="space-y-4">
                <h3 className="font-heading text-heading-sm">Shipping Address</h3>
                <address className="text-body-sm text-muted-foreground not-italic space-y-1">
                  <p>{order.shippingAddress.firstName} {order.shippingAddress.lastName}</p>
                  <p>{order.shippingAddress.addressLine1}</p>
                  {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                  <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
                  <p>{order.shippingAddress.country}</p>
                  <p>Phone: {order.shippingAddress.phone}</p>
                </address>
              </div>
            </div>

            {/* Billing Address */}
            <div className="space-y-4 lg:col-span-2">
              <h3 className="font-heading text-heading-sm mb-3">Billing Address</h3>
              <address className="text-body-sm text-muted-foreground not-italic space-y-1">
                <p>{order.billingAddress.firstName} {order.billingAddress.lastName}</p>
                <p>{order.billingAddress.addressLine1}</p>
                {order.billingAddress.addressLine2 && <p>{order.billingAddress.addressLine2}</p>}
                <p>{order.billingAddress.city}, {order.billingAddress.state} {order.billingAddress.postalCode}</p>
                <p>{order.billingAddress.country}</p>
                <p>Phone: {order.billingAddress.phone}</p>
              </address>

              {/* Shipping Method */}
              <div className="mt-6 pt-4 border-t border-border">
                <h4 className="font-heading text-heading-sm mb-2">Shipping Method</h4>
                <p className="text-body text-muted-foreground">{order.shippingMethod}</p>
              </div>
            </div>
          </div>

          {/* Items Tab */}
          <div role="tabpanel" id="panel-items" aria-labelledby="tab-items" className={cn('animate-fade-in', activeTab !== 'items' && 'hidden')}>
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
                  {order.items.map((item: any) => (
                    <tr key={item.id} className="border-b border-border">
                      <td className="p-3">
                        <Link href={`/product/${item.slug}`} className="flex items-center gap-3">
                          <Image src={item.image} alt={item.name} width={50} height={50} className="w-12 h-12 rounded-lg object-cover" />
                          <div>
                            <p className="font-medium text-foreground">{item.name}</p>
                            <p className="text-caption text-muted-foreground">{item.sku}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="p-3 text-right">{item.quantity}</td>
                      <td className="p-3 text-right">{formatPrice(item.unitPrice)}</td>
                      <td className="p-3 text-right font-medium">{formatPrice(item.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Timeline Tab */}
          <div role="tabpanel" id="panel-timeline" aria-labelledby="tab-timeline" className={cn('animate-fade-in', activeTab !== 'timeline' && 'hidden')}>
            <div className="space-y-4">
              <h3 className="font-heading text-heading-sm mb-4">Status Timeline</h3>
              <div className="space-y-4">
                {order.statusHistory.map((history: any, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="relative flex-shrink-0 w-8">
                      <div className={cn('w-3 h-3 rounded-full border-2', index === order.statusHistory.length - 1 ? 'bg-primary border-primary' : 'bg-muted border-border'))} />
                      {index < order.statusHistory.length - 1 && <div className="absolute top-8 bottom-0 left-3.5 w-0.5 bg-border" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn('px-2 py-0.5 rounded text-caption font-medium', index === order.statusHistory.length - 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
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
          </div>

          {/* Payments Tab */}
          <div role="tabpanel" id="panel-payments" aria-labelledby="tab-payments" className={cn('animate-fade-in', activeTab !== 'payments' && 'hidden')}>
            <div className="space-y-4">
              <h3 className="font-heading text-heading-sm mb-4">Payments</h3>
              <div className="space-y-3">
                {order.payments.map((payment: any, index: number) => (
                  <div key={index} className="p-4 rounded-lg bg-background border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{payment.provider}</span>
                      <span className={cn('px-2 py-1 rounded text-caption font-medium', payment.status === 'CAPTURED' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700')}>
                        {payment.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-body-sm text-muted-foreground">
                      <span>Method: {payment.method || 'N/A'}</span>
                      <span className="font-medium text-foreground">{formatPrice(payment.amount)}</span>
                      <span>{payment.capturedAt ? formatDate(payment.capturedAt) : 'Pending'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Shipping Tab */}
          <div role="tabpanel" id="panel-shipping" aria-labelledby="tab-shipping" className={cn('animate-fade-in', activeTab !== 'shipping' && 'hidden')}>
            <div className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-heading text-heading-sm mb-3">Shipping Address</h3>
                  <address className="text-body-sm text-muted-foreground not-italic space-y-1">
                    <p>{order.shippingAddress.firstName} {order.shippingAddress.lastName}</p>
                    <p>{order.shippingAddress.addressLine1}</p>
                    {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                    <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
                    <p>{order.shippingAddress.country}</p>
                    <p>Phone: {order.shippingAddress.phone}</p>
                  </address>
                </div>
                <div>
                  <h3 className="font-heading text-heading-sm mb-3">Billing Address</h3>
                  <address className="text-body-sm text-muted-foreground not-italic space-y-1">
                    <p>{order.billingAddress.firstName} {order.billingAddress.lastName}</p>
                    <p>{order.billingAddress.addressLine1}</p>
                    {order.billingAddress.addressLine2 && <p>{order.billingAddress.addressLine2}</p>}
                    <p>{order.billingAddress.city}, {order.billingAddress.state} {order.billingAddress.postalCode}</p>
                    <p>{order.billingAddress.country}</p>
                    <p>Phone: {order.billingAddress.phone}</p>
                  </address>
                </div>
              </div>

              <div>
                <h3 className="font-heading text-heading-sm mb-3">Shipping Method</h3>
                <p className="text-body text-muted-foreground">{order.shippingMethod}</p>
              </div>

              {/* Tracking */}
              {order.trackingNumber && (
                <div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-xl">
                  <h4 className="font-heading text-heading-sm mb-2">Tracking Information</h4>
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-caption text-muted-foreground">Tracking Number</p>
                      <p className="font-mono text-body font-medium">{order.trackingNumber}</p>
                    </div>
                    <div>
                      <p className="text-caption text-muted-foreground">Carrier</p>
                      <p className="font-mono text-body">{order.trackingUrl ? 'View Tracking' : 'N/A'}</p>
                    </div>
                    {order.trackingUrl && (
                      <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="btn-primary btn-sm data-magnetic">
                        <Truck className="w-4 h-4 mr-2" />
                        Track Shipment
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-6 border-t border-border">
        <button onClick={onClose} className="btn-outline">Close</button>
        <button onClick={onPrint} className="btn-outline data-magnetic flex items-center gap-2">
          <Printer className="w-4 h-4" />
          Print Invoice
        </button>
        <button className="btn-primary data-magnetic data-gold-shimmer">
          <Download className="w-4 h-4 mr-2" />
          Download PDF
        </button>
      </div>
    </div>
  );
}

export default OrderDetailModal;