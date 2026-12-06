'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState, useEffect } from 'react';
import { 
  LayoutDashboard, Package, Users, ShoppingBag, Tag, 
  Ticket, CreditCard, BarChart2, Settings, LogOut, 
  Sparkles, Crown, Truck, Shield, RotateCcw, HelpCircle,
  Menu, X, ChevronRight, ChevronLeft, Eye, Edit, Trash2,
  Plus, Search, Filter, Download, Upload, Calendar, Bell,
  Lock, Unlock, AlertTriangle, CheckCircle, XCircle,
  LayoutGrid, List, Grid, ArrowUpRight, ArrowDownLeft,
  User, Settings as SettingsIcon, LogOut as SignOutIcon, Search
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { magneticButton, staggerIn } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { signOut } from 'next-auth/react';
import { useAuthStore } from '@/store';

const adminNavigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Analytics', href: '/admin/analytics', icon: BarChart2 },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Categories', href: '/admin/categories', icon: Tag },
  { name: 'Collections', href: '/admin/collections', icon: LayoutGrid },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
  { name: 'Customers', href: '/admin/customers', icon: Users },
  { name: 'Coupons', href: '/admin/coupons', icon: Ticket },
  { name: 'Gold Rates', href: '/admin/gold-rates', icon: CreditCard },
  { name: 'Appointments', href: '/admin/appointments', icon: Calendar },
  { name: 'Reviews', href: '/admin/reviews', icon: AlertTriangle },
  { name: 'Banners', href: '/admin/banners', icon: Sparkles },
  { name: 'Floor Plan', href: '/admin/floor-plan', icon: LayoutGrid },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { user } = useAuthStore();
  const { animate } = useAnimeScope();
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = document.querySelectorAll('[data-admin-section]');
    staggerIn(Array.from(sections), {
      startDelay: 0.1,
      staggerDelay: 0.05,
      translateY: 20,
      duration: 400,
    });
  }, []);

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden btn-ghost btn-icon p-2"
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-onyx-900/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-40 bg-card border-r border-border',
          'transform transition-transform duration-300 ease-out',
          sidebarCollapsed ? 'w-16' : 'w-64',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
        aria-label="Admin navigation"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className={cn(
            'flex items-center justify-between h-16 lg:h-20 px-4 border-b border-border',
            sidebarCollapsed && 'justify-center px-2'
          )}>
            {!sidebarCollapsed && (
              <Link href="/admin" className="flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                <svg className="w-8 h-8 text-primary" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                  <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
                  <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
                  <circle cx="50" cy="50" r="5" fill="currentColor"/>
                </svg>
                <span className="font-display text-heading-sm text-foreground hidden sm:block">AURELIA ADMIN</span>
              </Link>
            )}
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setMobileMenuOpen(false); setSidebarCollapsed(!sidebarCollapsed); }}
                className="p-2 rounded-lg hover:bg-accent transition-colors"
                aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {sidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
              </button>
              <button
                onClick={() => { setMobileMenuOpen(false); setSidebarCollapsed(false); }}
                className="lg:hidden p-2 rounded-lg hover:bg-accent transition-colors"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Admin navigation">
            {adminNavigation.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm font-medium transition-all',
                    sidebarCollapsed ? 'justify-center px-2' : '',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                  title={sidebarCollapsed ? item.name : undefined}
                >
                  <item.icon className={cn('w-5 h-5 flex-shrink-0', sidebarCollapsed && 'mx-auto')} />
                  {!sidebarCollapsed && <span>{item.name}</span>}
                </Link>
              );
            })}

            {/* Divider */}
            <div className="border-t border-border my-4" />

            {/* Quick Actions */}
            <div className="space-y-2">
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm font-medium text-rose-500 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden lg:inline">Sign Out</span>
              </button>
            </div>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="text-caption text-muted-foreground">AURELIA ADMIN</span>
              <span className="text-caption text-muted-foreground">v1.0.0</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-onyx-900/80 backdrop-blur-sm lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Top Bar */}
      <header className={cn(
        'sticky top-0 z-30 h-16 bg-background/95 backdrop-blur-xl border-b border-border',
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
      )}>
        <div className="flex items-center justify-between h-full px-6">
          {/* Search */}
          <div className="flex-1 max-w-xl hidden sm:block">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search products, orders, customers..."
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-muted/50 border border-border text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Notifications */}
            <button className="relative p-2 rounded-lg hover:bg-accent transition-colors">
              <Bell className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-[10px] font-bold rounded-full flex items-center justify-center text-white">3</span>
            </button>

            {/* User Menu */}
            <div className="relative">
              <button className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors">
                <div className="avatar-gold">
                  <div className="avatar-gold-fallback">A</div>
                </div>
                <div className="hidden md:block text-left">
                  <p className="font-medium text-body-sm text-foreground">Admin User</p>
                  <p className="text-caption text-muted-foreground">Super Admin</p>
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </button>
              <div className="absolute right-0 top-full mt-2 w-48 bg-background border border-border rounded-xl shadow-elevation-4 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                <Link href="/admin/profile" className="flex items-center gap-3 px-4 py-2 text-body hover:bg-accent">
                  <User className="w-4 h-4" /> Profile
                </Link>
                <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-2 text-body hover:bg-accent">
                  <SettingsIcon className="w-4 h-4" /> Settings
                </Link>
                <hr className="my-1 border-border" />
                <button onClick={() => signOut({ callbackUrl: '/' })} className="w-full flex items-center gap-3 px-4 py-2 text-body text-rose-500 hover:bg-rose-50">
                  <SignOutIcon className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="fixed top-4 left-4 z-50 lg:hidden btn-ghost btn-icon p-2"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {/* Mobile Overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-30 bg-onyx-900/80 backdrop-blur-sm lg:hidden" onClick={() => setMobileMenuOpen(false)} />
        )}

        {/* Main Content */}
        <main className={cn(
          'flex-1 p-4 lg:p-8',
          sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
        )}>
          {children}
        </main>
      </header>
    </div>
  );
}