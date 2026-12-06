'use client';

import { ReactNode, useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Package, Users, ShoppingBag, Tag, Ticket, 
  DollarSign, BarChart2, Settings, LogOut, Menu, X, ChevronLeft, 
  ChevronRight, Bell, Search, Sun, Moon, User, Crown, Truck, 
  RotateCcw, MessageSquare, FileText, Palette, GitBranch
} from 'lucide-react';
import { useAuthStore } from '@/store';
import { signOut } from 'next-auth/react';
import { cn } from '@/lib/utils';
import { magneticButton, staggerIn } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Analytics', href: '/admin/analytics', icon: BarChart2 },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
  { name: 'Customers', href: '/admin/customers', icon: Users },
  { name: 'Categories', href: '/admin/categories', icon: Tag },
  { name: 'Coupons', href: '/admin/coupons', icon: Ticket },
  { name: 'Banners', href: '/admin/banners', icon: FileText },
  { name: 'Gold Rates', href: '/admin/gold-rates', icon: DollarSign },
  { name: 'Appointments', href: '/admin/appointments', icon: Calendar },
  { name: 'Reviews', href: '/admin/reviews', icon: MessageSquare },
  { name: 'Floor Plan', href: '/admin/floor-plan', icon: Palette },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { user } = useAuthStore();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const { animate } = useAnimeScope();

  useEffect(() => {
    const sections = document.querySelectorAll('[data-admin-section]');
    staggerIn(Array.from(sections), {
      startDelay: 0.1,
      staggerDelay: 0.08,
      translateY: 20,
      duration: 500,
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
      <AdminSidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />
      <AdminHeader onMenuClick={() => setMobileMenuOpen(true)} />

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen flex flex-col">
        <div className="flex-1 p-4 lg:p-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-border py-6 lg:ml-64">
          <div className="container-custom text-center text-caption text-muted-foreground">
            © {new Date().getFullYear()} AURELIA JEWELS Admin. All rights reserved.
          </div>
        </footer>
      </main>
    </div>
  );
}