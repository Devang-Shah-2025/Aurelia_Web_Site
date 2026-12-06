'use client';

import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Bell, Search, Sun, Moon, User, LogOut, ChevronDown, Command } from 'lucide-react';

export function AdminHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDark, setIsDark] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const notifications = [
    { id: '1', type: 'order', title: 'New Order Received', message: 'Order AUR-A1B2C3 for ₹85,000', time: '2 min ago', unread: true },
    { id: '2', type: 'payment', title: 'Payment Received', message: 'Payment of ₹45,000 received for order AUR-D4E5F6', time: '15 min ago', unread: true },
    { id: '3', type: 'review', title: 'New Review', message: '5-star review for Celestial Solitaire Ring', time: '1 hour ago', unread: false },
    { id: '3', type: 'low_stock', title: 'Low Stock Alert', message: 'Diamond Tennis Bracelet is running low (2 left)', time: '3 hours ago', unread: true },
  ];

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <header className="sticky top-0 z-50 h-16 lg:h-20 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="container-custom h-full flex items-center justify-between gap-4">
        {/* Mobile Menu Button */}
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('toggle-mobile-menu'))}
          className="lg:hidden p-2 rounded-lg hover:bg-accent transition-colors"
          aria-label="Open menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>

        {/* Search */}
        <div className="relative flex-1 max-w-md hidden sm:block">
          <div className="relative">
            <Command className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchRef}
              type="search"
              placeholder="Search products, orders, customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-2 rounded-lg bg-muted/50 border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Search (⌘K)"
            />
            <kbd className="hidden md:flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground bg-muted rounded ml-2">
              <kbd className="px-1.5 py-0.5 bg-background rounded border border-border">⌘</kbd>
              <kbd className="px-1.5 py-0.5 bg-background rounded border border-border">K</kbd>
            </kbd>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <div className="relative">
            <button
              ref={notificationRef}
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg hover:bg-accent transition-colors"
              aria-label="Notifications"
            >
              <svg className="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.381C7.673 5.08 2.273 7.54 2 11.293V14a6.002 6.002 0 006 5.657v2.77A2.032 2.032 0 0015 17z" /></svg>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-96 bg-background border border-border rounded-xl shadow-elevation-4 z-50 animate-slide-down">
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <h3 className="font-heading text-heading-sm">Notifications</h3>
                  <button onClick={() => setShowNotifications(false)} className="p-1 text-muted-foreground hover:text-foreground">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
                  </button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.map((notification) => (
                    <div key={notification.id} className={`p-4 border-b border-border hover:bg-accent/50 transition-colors ${notification.unread ? 'bg-primary/5' : ''}`}>
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          notification.type === 'order' ? 'bg-primary/10 text-primary' :
                          notification.type === 'payment' ? 'bg-emerald-100 text-emerald-600' :
                          notification.type === 'review' ? 'bg-amber-100 text-amber-600' :
                          'bg-rose-100 text-rose-600'
                        }`}>
                          {notification.type === 'order' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v7m12 0h2m-2 0l2 2m-2-2l-2 2"/></svg>}
                          {notification.type === 'payment' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>}
                          {notification.type === 'review' && <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>}
                          {notification.type === 'low_stock' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0z"/></svg>}
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-body-sm text-foreground">{notification.title}</p>
                        <p className="text-body-sm text-muted-foreground">{notification.message}</p>
                        <p className="text-caption text-muted-foreground mt-1">{notification.time}</p>
                      </div>
                    </div>
                  ))}
                  <div className="p-4 border-t border-border">
                    <button className="w-full text-center text-body-sm text-primary hover:text-primary-hover">View All Notifications</button>
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-lg hover:bg-accent transition-colors"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? (
                <svg className="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M12 18a6 6 0 110-12 6 6 0 010 12z"/></svg>
              ) : (
                <svg className="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
              )}
            </button>

            {/* User Menu */}
            <div className="relative">
              <button
                ref={userMenuRef}
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-accent transition-colors"
                aria-label="User menu"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-primary-400 flex items-center justify-center">
                  <span className="text-ivory-100 font-medium text-sm">AD</span>
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-background border border-border rounded-xl shadow-elevation-4 z-50 animate-scale-in">
                  <div className="p-3 border-b border-border">
                    <p className="font-medium text-foreground">Admin User</p>
                    <p className="text-caption text-muted-foreground">admin@aurelia.com</p>
                    <p className="badge badge-primary mt-1">SUPER_ADMIN</p>
                  </div>
                  <nav className="py-2">
                    <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-2 text-body text-muted-foreground hover:bg-accent hover:text-foreground">
                      <User className="w-4 h-4" />
                      Profile
                    </Link>
                    <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-2 text-body text-muted-foreground hover:bg-accent hover:text-foreground">
                      <Settings className="w-4 h-4" />
                      Settings
                    </Link>
                    <hr className="my-2 border-border" />
                    <button
                      onClick={() => { /* signOut({ callbackUrl: '/' }) */ }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-body text-rose-500 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </nav>
                </div>
              )}
            </div>

            {/* Command Palette Trigger */}
            <button
              className="p-2 rounded-lg hover:bg-accent transition-colors"
              onClick={() => {
                if (window.dispatchEvent) {
                  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
                }
              }}
              aria-label="Open command palette"
            >
              <Command className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}