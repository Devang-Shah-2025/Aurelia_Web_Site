'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  User, Package, Heart, Calendar, CreditCard, Settings, LogOut, 
  Sparkles, Crown, Truck, Shield, RotateCcw, HelpCircle,
  ChevronRight, Menu, X, LayoutDashboard, MapPin, CheckCircle
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { useAuthStore } from '@/store';
import { signOut } from 'next-auth/react';

const navigation = [
  { name: 'Dashboard', href: '/account', icon: LayoutDashboard },
  { name: 'Orders', href: '/account/orders', icon: Package },
  { name: 'Wishlist', href: '/account/wishlist', icon: Heart },
  { name: 'Appointments', href: '/account/appointments', icon: Calendar },
  { name: 'Addresses', href: '/account/addresses', icon: MapPin },
  { name: 'Payment Methods', href: '/account/payment-methods', icon: CreditCard },
  { name: 'Loyalty', href: '/account/loyalty', icon: Crown },
  { name: 'Settings', href: '/account/settings', icon: Settings },
];

export default function AccountLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user } = useAuthStore();
  const { animate } = useAnimeScope();
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = document.querySelectorAll('[data-account-section]');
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
      <aside
        ref={sidebarRef}
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-40 w-64 bg-card border-r border-border',
          'transform transition-transform duration-300 ease-out',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
        aria-label="Account navigation"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between h-16 lg:h-20 px-4 border-b border-border">
            <Link href="/account" className="flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
              <svg className="w-8 h-8 text-primary" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
                <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
                <circle cx="50" cy="50" r="5" fill="currentColor"/>
              </svg>
              <span className="font-display text-heading-sm text-foreground hidden sm:block">AURELIA</span>
            </Link>
            <button
              onClick={() => { setMobileMenuOpen(false); setSidebarOpen(!sidebarOpen); }}
              className="lg:hidden p-2 rounded-lg hover:bg-accent transition-colors"
              aria-label="Toggle sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Info */}
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="avatar-gold">
                {user?.image ? (
                  <img src={user.image} alt="" className="avatar-gold-image" />
                ) : (
                  <div className="avatar-gold-fallback">{user?.name?.[0] || 'U'}</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-body-sm truncate">{user?.name}</p>
                <p className="text-caption text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1" aria-label="Account navigation">
            {navigation.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm font-medium transition-all',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {item.name}
                </Link>
              );
            })}

            {/* Divider */}
            <div className="border-t border-border my-4" />

            {/* Sign Out */}
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm font-medium text-rose-500 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-border">
            <p className="text-caption text-muted-foreground text-center">
              AURELIA JEWELS
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-onyx-900/80 backdrop-blur-sm lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen flex flex-col">
        <div className="flex-1 p-4 lg:p-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-border py-6">
          <div className="container-custom text-center text-caption text-muted-foreground">
            © {new Date().getFullYear()} AURELIA JEWELS. All rights reserved.
          </div>
        </footer>
      </main>
    </div>
  );
}