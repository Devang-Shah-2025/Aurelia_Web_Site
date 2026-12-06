'use client';

import { AdminLayout } from '@/components/admin/AdminLayout';
import { StatsCards } from '@/components/admin/StatsCards';
import { RevenueChart, OrdersChart, TopProductsChart, CustomerAcquisitionChart } from '@/components/admin/Charts';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useState } from 'react';

const stats = [
  { title: 'Total Revenue', value: '₹2.45 Cr', change: '+12.5%', changeType: 'up' as const, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2-1.343-2-3-2zm0-4c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2-1.343-2-3-2z"/></svg>, color: '#C9A24B', subtitle: 'vs last month' },
  { title: 'Total Orders', value: '1,234', change: '+8.2%', changeType: 'up' as const, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v7m12 0h2m-2 0l2 2m-2-2l-2 2"/></svg>, color: '#0F3D2E', subtitle: 'vs last month' },
  { title: 'Total Customers', value: '2,847', change: '+15.3%', changeType: 'up' as const, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>, color: '#B76E79', subtitle: 'vs last month' },
  { title: 'Conversion Rate', value: '3.24%', change: '-0.12%', changeType: 'down' as const, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2V8a2 2 0 012-2h6"/></svg>, color: '#EF4444', subtitle: 'vs last month' },
];

const recentOrders = [
  { id: 'AUR-A1B2C3', customer: 'Priya Sharma', date: '2024-01-15', total: 85000, status: 'DELIVERED' },
  { id: 'AUR-D4E5F6', customer: 'Rajesh Kumar', date: '2024-01-14', total: 425000, status: 'SHIPPED' },
  { id: 'AUR-G7H8I9', customer: 'Anita Desai', date: '2024-01-13', total: 185000, status: 'PROCESSING' },
  { id: 'AUR-J0K1L2', customer: 'Vikram Singh', date: '2024-01-12', total: 95000, status: 'CONFIRMED' },
  { id: 'AUR-M3N4O5', customer: 'Meera Patel', date: '2024-01-11', total: 275000, status: 'PENDING' },
];

const topProducts = [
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

export default function AdminDashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8" data-admin-section>
          <div>
            <h1 className="font-display text-display-sm text-foreground">Dashboard</h1>
            <p className="text-body text-muted-foreground">Overview of your store performance</p>
          </div>
          <div className="flex items-center gap-3">
            <select className="input-base w-auto">
              <option value="30">Last 30 days</option>
              <option value="7">Last 7 days</option>
              <option value="90">Last 90 days</option>
              <option value="365">Last year</option>
            </select>
            <button className="btn-primary data-magnetic data-gold-shimmer">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4-4m0 0L8 8m4-4v12"/></svg>
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <StatsCards stats={stats} />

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
          <TopProductsChart data={topProducts} />
          <CustomerAcquisitionChart data={acquisitionData} />
        </div>

        {/* Recent Orders */}
        <div data-admin-section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading text-heading-lg">Recent Orders</h1>
            <Link href="/admin/orders" className="text-body-sm text-primary hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="card-base overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">Order ID</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Customer</th>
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
                      <Link href={`/admin/orders/${order.id}`} className="font-medium text-foreground hover:text-primary">
                        {order.id}
                      </Link>
                    </td>
                    <td className="p-4 text-body text-muted-foreground">{order.customer}</td>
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
                      <button className="text-body-sm text-primary hover:underline flex items-center gap-1 justify-end">
                        View Details <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminDashboard;