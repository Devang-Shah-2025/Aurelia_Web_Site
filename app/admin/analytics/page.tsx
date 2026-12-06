'use client';

import { AdminLayout } from '@/components/admin/AdminLayout';
import { StatsCards } from '@/components/admin/StatsCards';
import { 
  RevenueChart, 
  OrdersChart, 
  ConversionFunnel, 
  TopProductsChart, 
  CustomerAcquisitionChart,
  CategoryDistributionChart 
} from '@/components/admin/Charts';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useState } from 'react';
import { Calendar, Download, Printer, Filter, ChevronRight } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';

const analyticsStats = [
  { title: 'Total Revenue', value: '₹2.45 Cr', change: '+12.5%', changeType: 'up' as const, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2-1.343-2-3-2zm0-4c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2-1.343-2-3-2z"/></svg>, color: '#C9A24B', subtitle: 'vs last period' },
  { title: 'Total Orders', value: '1,234', change: '+8.2%', changeType: 'up' as const, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v7m12 0h2m-2 0l2 2m-2-2l-2 2"/></svg>, color: '#0F3D2E', subtitle: 'vs last period' },
  { title: 'Avg Order Value', value: '₹19,854', change: '+3.1%', changeType: 'up' as const, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2V8a2 2 0 012-2h6a2 2 0 012-2H8"/></svg>, color: '#B76E79', subtitle: 'vs last period' },
  { title: 'Conversion Rate', value: '3.24%', change: '-0.12%', changeType: 'down' as const, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2V8a2 2 0 012-2h6a2 2 0 012-2H8"/></svg>, color: '#EF4444', subtitle: 'vs last period' },
];

const revenueData = [
  { date: '2024-01-01', revenue: 450000, orders: 12 },
  { date: '2024-01-02', revenue: 520000, orders: 15 },
  { date: '2024-01-03', revenue: 480000, orders: 11 },
  { date: '2024-01-04', revenue: 610000, orders: 18 },
  { date: '2024-01-05', revenue: 550000, orders: 14 },
  { date: '2024-01-06', revenue: 720000, orders: 22 },
  { date: '2024-01-07', revenue: 890000, orders: 28 },
  { date: '2024-01-08', revenue: 650000, orders: 19 },
  { date: '2024-01-08', revenue: 780000, orders: 24 },
  { date: '2024-01-10', revenue: 920000, orders: 31 },
];

const ordersData = [
  { date: 'Jan', orders: 120, returns: 3 },
  { date: 'Feb', orders: 135, returns: 4 },
  { date: 'Mar', orders: 128, returns: 2 },
  { date: 'Apr', orders: 142, returns: 5 },
  { date: 'May', orders: 138, returns: 3 },
  { date: 'Jun', orders: 152, returns: 4 },
];

const funnelData = [
  { stage: 'Visitors', count: 45230, rate: 100 },
  { stage: 'Product Views', count: 12450, rate: 27.5 },
  { stage: 'Add to Cart', count: 3420, rate: 27.5 },
  { stage: 'Checkout', count: 1280, rate: 37.4 },
  { stage: 'Purchase', count: 425, rate: 33.2 },
];

const topProductsData = [
  { name: 'Celestial Solitaire Ring', revenue: 1250000, quantity: 3 },
  { name: 'Diamond Tennis Bracelet', revenue: 850000, quantity: 2 },
  { name: 'Halo Diamond Pendant', revenue: 555000, quantity: 3 },
  { name: 'Antique Gold Jhumkas', revenue: 485000, quantity: 9 },
  { name: 'Heritage Temple Necklace', revenue: 390000, quantity: 2 },
];

const acquisitionData = [
  { month: 'Jan', new: 45, returning: 120 },
  { month: 'Feb', new: 52, returning: 135 },
  { month: 'Mar', new: 48, returning: 128 },
  { month: 'Apr', new: 61, returning: 142 },
  { month: 'May', new: 55, returning: 138 },
  { month: 'Jun', new: 67, returning: 152 },
];

const categoryData = [
  { name: 'Diamond', value: 8500000, color: '#E8E8F0' },
  { name: 'Gold', value: 6200000, color: '#C9A24B' },
  { name: 'Gemstone', value: 3200000, color: '#B76E79' },
  { name: 'Silver', value: 850000, color: '#C0C0C0' },
  { name: 'Platinum', value: 1200000, color: '#E5E4E2' },
];

export default function AdminAnalytics() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dateRange, setDateRange] = useState({ start: '2024-01-01', end: '2024-06-30' });

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8" data-admin-section>
          <div>
            <h1 className="font-display text-display-sm text-foreground">Analytics</h1>
            <p className="text-body text-muted-foreground">Track your store performance with detailed analytics</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                type="date"
                className="input-base pr-10"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">to</span>
              <input
                type="date"
                className="input-base pl-8"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              />
            </div>
            <div className="flex items-center gap-2">
              <button className="btn-outline data-magnetic flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4-4m0 0L8 8m4-4v12"/></svg>
                <span>Export CSV</span>
              </button>
              <button className="btn-outline data-magnetic flex items-center gap-2">
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <StatsCards stats={[
          { title: 'Total Revenue', value: '₹2.45 Cr', change: '+12.5%', changeType: 'up' as const, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2-1.343-2-3-2zm0-4c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2-1.343-2-3-2z"/></svg>, color: '#C9A24B', subtitle: 'vs last period' },
          { title: 'Total Orders', value: '1,234', change: '+8.2%', changeType: 'up' as const, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v7m12 0h2m-2 0l2 2m-2-2l-2 2"/></svg>, color: '#0F3D2E', subtitle: 'vs last period' },
          { title: 'Avg Order Value', value: '₹19,854', change: '+3.1%', changeType: 'up' as const, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2V8a2 2 0 012-2h6a2 2 0 012-2H8"/></svg>, color: '#B76E79', subtitle: 'vs last period' },
          { title: 'Conversion Rate', value: '3.24%', change: '-0.12%', changeType: 'down' as const, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2V8a2 2 0 012-2h6a2 2 0 012-2H8"/></svg>, color: '#EF4444', subtitle: 'vs last period' },
        ]} />

        {/* Charts Grid */}
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8" data-admin-section>
          <RevenueChart data={[
            { date: '2024-01-01', revenue: 450000, orders: 12 },
            { date: '2024-01-02', revenue: 520000, orders: 15 },
            { date: '2024-01-03', revenue: 480000, orders: 11 },
            { date: '2024-01-04', revenue: 610000, orders: 18 },
            { date: '2024-01-05', revenue: 550000, orders: 14 },
            { date: '2024-01-06', revenue: 720000, orders: 22 },
            { date: '2024-01-07', revenue: 890000, orders: 28 },
          ]} />
          
          <OrdersChart data={[
            { date: 'Jan', orders: 120, returns: 3 },
            { date: 'Feb', orders: 135, returns: 4 },
            { date: 'Mar', orders: 128, returns: 2 },
            { date: 'Apr', orders: 142, returns: 5 },
            { date: 'May', orders: 138, returns: 3 },
            { date: 'Jun', orders: 152, returns: 4 },
          ]} />
        </div>

        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8" data-admin-section>
          <TopProductsChart data={[
            { name: 'Celestial Solitaire Ring', revenue: 1250000, quantity: 3 },
            { name: 'Diamond Tennis Bracelet', revenue: 850000, quantity: 2 },
            { name: 'Halo Diamond Pendant', revenue: 555000, quantity: 3 },
            { name: 'Antique Gold Jhumkas', revenue: 485000, quantity: 9 },
            { name: 'Heritage Temple Necklace', revenue: 390000, quantity: 2 },
          ]} />
          <CustomerAcquisitionChart data={[
            { month: 'Jan', new: 45, returning: 120 },
            { month: 'Feb', new: 52, returning: 135 },
            { month: 'Mar', new: 48, returning: 128 },
            { month: 'Apr', new: 61, returning: 142 },
            { month: 'May', new: 55, returning: 138 },
            { month: 'Jun', new: 67, returning: 152 },
          ]} />
        </div>

        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8" data-admin-section>
          <ConversionFunnel data={[
            { stage: 'Visitors', count: 45230, rate: 100 },
            { stage: 'Product Views', count: 12450, rate: 27.5 },
            { stage: 'Add to Cart', count: 3420, rate: 27.5 },
            { stage: 'Checkout', count: 1280, rate: 37.4 },
            { stage: 'Purchase', count: 425, rate: 33.2 },
          ]} />
          <CategoryDistributionChart data={[
            { name: 'Diamond', value: 8500000, color: '#E8E8F0' },
            { name: 'Gold', value: 6200000, color: '#C9A24B' },
            { name: 'Gemstone', value: 3200000, color: '#B76E79' },
            { name: 'Silver', value: 850000, color: '#C0C0C0' },
            { name: 'Platinum', value: 1200000, color: '#E5E4E2' },
          ]} />
        </div>

        {/* Export Controls */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border" data-admin-section>
          <button className="btn-outline data-magnetic flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4-4m0 0L8 8m4-4v12"/></svg>
            <span>Export CSV</span>
          </button>
          <button className="btn-outline data-magnetic flex items-center gap-2">
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminAnalytics;