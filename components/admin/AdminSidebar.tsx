'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: 'LayoutDashboard' },
  { name: 'Analytics', href: '/admin/analytics', icon: 'BarChart2' },
  { name: 'Products', href: '/admin/products', icon: 'Package' },
  { name: 'Orders', href: '/admin/orders', icon: 'ShoppingBag' },
  { name: 'Customers', href: '/admin/customers', icon: 'Users' },
  { name: 'Categories', href: '/admin/categories', icon: 'Tag' },
  { name: 'Coupons', href: '/admin/coupons', icon: 'Ticket' },
  { name: 'Banners', href: '/admin/banners', icon: 'FileText' },
  { name: 'Gold Rates', href: '/admin/gold-rates', icon: 'DollarSign' },
  { name: 'Appointments', href: '/admin/appointments', icon: 'Calendar' },
  { name: 'Reviews', href: '/admin/reviews', icon: 'MessageSquare' },
  { name: 'Floor Plan', href: '/admin/floor-plan', icon: 'Palette' },
  { name: 'Settings', href: '/admin/settings', icon: 'Settings' },
];

export function AdminSidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        'fixed lg:static inset-y-0 left-0 z-40 bg-card border-r border-border',
        'transform transition-transform duration-300 ease-out',
        collapsed ? 'w-16' : 'w-64'
      )}
      aria-label="Admin navigation"
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between h-16 lg:h-20 px-4 border-b border-border">
          <Link href="/admin" className="flex items-center gap-2" onClick={() => {}}>
            <svg className="w-8 h-8 text-primary" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
              <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="50" cy="50" r="5" fill="currentColor"/>
            </svg>
            {!collapsed && <span className="font-display text-heading-sm text-foreground">AURELIA ADMIN</span>}
          </Link>
          <button
            onClick={onToggle}
            className="lg:hidden p-2 rounded-lg hover:bg-accent transition-colors"
            aria-label="Toggle sidebar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Admin navigation">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm font-medium transition-all',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className={cn('w-5 h-5 flex-shrink-0', isActive && 'text-primary')}>
                  {/* Icons would be imported from lucide-react */}
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    {Icon}
                  </svg>
                </span>
                {!collapsed && <span className="flex-1 truncate">{item.name}</span>}
                {collapsed && (
                  <span className="absolute left-full ml-2 px-2 py-1 bg-background border border-border rounded-lg shadow-lg text-body-sm text-foreground whitespace-nowrap z-10">
                    {item.name}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3">
            <div className="avatar-gold flex-shrink-0">
              <div className="avatar-gold-fallback">A</div>
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="font-medium text-body-sm truncate">Admin User</p>
                <p className="text-caption text-muted-foreground truncate">admin@aurelia.com</p>
              </div>
            )}
          </div>
          <button
            onClick={() => { /* signOut({ callbackUrl: '/' }) */ }}
            className={cn(
              'mt-4 w-full flex items-center gap-3 px-3 py-2 rounded-lg text-body-sm font-medium text-rose-500 hover:bg-rose-50 transition-colors',
              collapsed && 'justify-center px-2'
            )}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H7a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}