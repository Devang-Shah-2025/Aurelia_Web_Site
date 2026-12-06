'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Plus, ChevronLeft, ChevronRight, Edit, Trash2, CreditCard, BankBuilding, Smartphone, Shield, Check, X, Loader2, AlertCircle, Trash2 as Trash2Icon } from 'lucide-react';
import { cn, formatPrice, formatDate } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { Layout } from '@/components/layout/AccountLayout';

const mockPaymentMethods = [
  { id: '1', type: 'CREDIT_CARD', brand: 'Visa', last4: '4242', expiryMonth: 12, expiryYear: 2025, isDefault: true, cardholderName: 'Priya Sharma' },
  { id: '2', type: 'DEBIT_CARD', brand: 'Mastercard', last4: '8888', expiryMonth: 6, expiryYear: 2026, isDefault: false, cardholderName: 'Priya Sharma' },
  { id: '3', type: 'UPI', vpa: 'priya.sharma@oksbi', isDefault: false, upiHandle: 'priya.sharma@oksbi' },
  { id: '4', type: 'NET_BANKING', bank: 'HDFC Bank', accountLast4: '4242', isDefault: false },
];

const cardTypes = [
  { id: 'CREDIT_CARD', label: 'Credit Card', icon: CreditCard, color: 'bg-blue-50 text-blue-700' },
  { id: 'DEBIT_CARD', label: 'Debit Card', icon: CreditCard, color: 'bg-green-50 text-green-700' },
  { id: 'UPI', label: 'UPI', icon: Smartphone, color: 'bg-purple-50 text-purple-700' },
  { id: 'NET_BANKING', label: 'Net Banking', icon: BankBuilding, color: 'bg-amber-50 text-amber-700' },
  { id: 'WALLET', label: 'Wallet', icon: Shield, color: 'bg-rose-50 text-rose-700' },
];

export default function PaymentMethodsPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingMethod, setEditingMethod] = useState<typeof mockPaymentMethods[0] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { animate } = useAnimeScope();

  const handleAddPaymentMethod = () => {
    setEditingMethod(null);
    setShowForm(true);
  };

  const handleEdit = (method: typeof mockPaymentMethods[0]) => {
    setEditingMethod(method);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to remove this payment method?')) {
      // removeItem(id);
    }
  };

  const handleSetDefault = (id: string) => {
    // setDefault(id);
  };

  const handleAddPaymentMethodSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setShowForm(false);
      setEditingMethod(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container-custom py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8 lg:mb-12" data-reveal-section>
          <div>
            <h1 className="font-display text-display-sm lg:text-display-md text-foreground mb-2">Payment Methods</h1>
            <p className="text-body text-muted-foreground">Manage your saved payment methods for faster checkout</p>
          </div>
          <button onClick={handleAddPaymentMethod} className="btn-gold data-magnetic data-gold-shimmer">
            <Plus className="w-5 h-5 mr-2" />
            Add Payment Method
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8 lg:mb-12" data-reveal-section>
          <StatCard title="Saved Methods" value={mockPaymentMethods.length} change="+1" changeType="up" icon={<CreditCard className="w-6 h-6" />} color="#C9A24B" />
          <StatCard title="Default Method" value={mockPaymentMethods.filter(m => m.isDefault).length} change="0" changeType="up" icon={<CheckCircle className="w-6 h-6" />} color="#0F3D2E" />
          <StatCard title="Card Types" value={new Set(mockPaymentMethods.map(m => m.type)).size} change="0" changeType="up" icon={<CreditCard className="w-6 h-6" />} color="#B76E79" />
          <StatCard title="Security Score", value="95%", change="+2%" changeType="up" icon={<Shield className="w-6 h-6" />} color="#0F3D2E" />
        </div>

        {/* Payment Methods Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-reveal-section>
          {mockPaymentMethods.map((method, index) => (
            <PaymentMethodCard
              key={method.id}
              method={method}
              index={index}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onSetDefault={handleSetDefault}
            />
          )}

          {/* Add New Card */}
          <div className="group relative">
            <button
              onClick={() => { setEditingMethod(null); setShowForm(true); }}
              className="relative aspect-square rounded-2xl border-2 border-dashed border-border bg-muted/50 hover:border-primary/50 hover:bg-primary/5 transition-colors flex items-center justify-center cursor-pointer"
            >
              <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
                <Plus className="w-8 h-8 text-primary" />
              </div>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="bg-onyx-900/90 backdrop-blur-sm rounded-xl p-4 text-center">
                  <Plus className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="font-medium text-foreground">Add Payment Method</p>
                  <p className="text-body-sm text-muted-foreground mt-1">Click to add a new payment method</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Security Section */}
        <div className="mt-16 pt-8 border-t border-border" data-reveal-section>
          <h2 className="font-heading text-heading-lg mb-6">Security Settings</h1>
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card-base p-6">
              <h3 className="font-heading text-heading-md mb-4 flex items-center gap-3">
                <Shield className="w-5 h-5 text-primary" />
                Two-Factor Authentication
              </h3>
              <p className="text-body text-muted-foreground mb-4">Add an extra layer of security to your account</p>
              <div className="space-y-4">
                <Label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                  <div>
                    <p className="font-medium text-foreground">Require 2FA for payments</p>
                    <p className="text-body-sm text-muted-foreground">Require 2FA for all payment transactions</p>
                  </div>
                </Label>
                <Label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" className="w-5 h-5 rounded border-border text-primary focus:ring-primary" />
                  <div>
                    <p className="font-medium text-foreground">Require 2FA for login</p>
                    <p className="text-body-sm text-muted-foreground">Require 2FA for all logins</p>
                  </div>
                </Label>
              </div>
            </div>

            <div className="card-base p-6">
              <h3 className="font-heading text-heading-md mb-4">Saved Devices</h3>
              <p className="text-body text-muted-foreground mb-4">Manage devices that can access your account</p>
              <div className="space-y-3">
                {[
                  { name: 'iPhone 15 Pro', browser: 'Safari on iOS', location: 'Mumbai, India', lastActive: '2 hours ago', current: true },
                  { name: 'MacBook Pro', browser: 'Chrome on macOS', location: 'Mumbai, India', lastActive: '1 day ago', current: false },
                  { name: 'Windows PC', browser: 'Chrome on Windows', location: 'Delhi, India', lastActive: '5 days ago', current: false },
                ].map((device, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/50">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Laptop className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{device.name}</p>
                        <p className="text-body-sm text-muted-foreground">{device.browser} • {device.location}</p>
                        <p className="text-caption text-muted-foreground">Last active: {device.lastActive}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {device.current && (
                        <span className="badge badge-primary text-xs">Current Device</span>
                      )}
                      <button className="btn-ghost btn-sm text-rose-500 hover:bg-rose-50">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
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
          <span className="text-muted-foreground">vs last month</span>
        </div>
      </div>
    </div>
  );
}

export default PaymentMethodsPage;