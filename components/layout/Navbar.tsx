'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Menu, X, Search, ShoppingBag, Heart, User, ChevronDown, MapPin, Sun, Moon, Globe, ShoppingCart, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCartStore, useWishlistStore, useUIStore, useAuthStore, useSearchStore } from '@/store';
import { magneticButton, goldShimmer, staggerIn } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic, useGoldShimmer } from '@/animations/anime-toolkit';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/collections', label: 'Collections', hasDropdown: true },
  { href: '/shop', label: 'Shop', hasDropdown: true },
  { href: '/showroom', label: '3D Showroom', badge: 'New' },
  { href: '/floor-plan', label: 'Floor Plan' },
  { href: '/appointments', label: 'Appointments' },
  { href: '/custom-design', label: 'Custom Design' },
  { href: '/journal', label: 'Journal' },
  { href: '/stores', label: 'Stores' },
];

const collections = [
  { href: '/collections/royal-heritage', name: 'Royal Heritage', description: 'Regal designs inspired by Indian royalty' },
  { href: '/collections/modern-minimalist', name: 'Modern Minimalist', description: 'Contemporary designs for everyday elegance' },
  { href: '/collections/bridal-splendor', name: 'Bridal Splendor', description: 'Heirloom bridal sets for your special day' },
  { href: '/collections/celestial-diamonds', name: 'Celestial Diamonds', description: 'Exceptional diamonds with superior brilliance' },
  { href: '/collections/temple-traditions', name: 'Temple Traditions', description: 'Sacred motifs from ancient temple architecture' },
];

const shopCategories = [
  { href: '/shop/bridal', name: 'Bridal Jewellery', icon: '💍' },
  { href: '/shop/diamond', name: 'Diamond Jewellery', icon: '💎' },
  { href: '/shop/gold', name: 'Gold Jewellery', icon: '🥇' },
  { href: '/shop/silver', name: 'Silver Jewellery', icon: '🥈' },
  { href: '/shop/gemstone', name: 'Gemstone Jewellery', icon: '🔮' },
  { href: '/shop/mens', name: "Men's Jewellery", icon: '👔' },
  { href: '/shop/kids', name: 'Kids Jewellery', icon: '👶' },
  { href: '/shop/gifting', name: 'Gifting', icon: '🎁' },
];

export function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const navbarRef = useRef<HTMLNavElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { isOpen: cartOpen, toggleCart } = useCartStore();
  const { isOpen: wishlistOpen, toggleWishlist } = useWishlistStore();
  const { toggleSearch, openSearch, closeSearch } = useUIStore();
  const { user, isAuthenticated } = useAuthStore();
  const { query, setQuery, suggestions, openSearch: openSearchStore, closeSearch: closeSearchStore } = useSearchStore();
  const { animate } = useAnimeScope();

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Magnetic buttons
  useMagnetic(navbarRef, { strength: 0.15, range: 100 });

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(null);
        setMobileMenuOpen(false);
        closeSearch();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openSearch, closeSearch]);

  // Stagger animation on mount
  useEffect(() => {
    if (!navbarRef.current) return;
    const links = navbarRef.current.querySelectorAll('.nav-link');
    if (links.length > 0) {
      staggerIn(Array.from(links), {
        startDelay: 0.1,
        staggerDelay: 0.05,
        translateY: -10,
        duration: 500,
      });
    }
  }, []);

  const handleSearchChange = (value: string) => {
    setQuery(value);
    if (value.length >= 2) {
      openSearchStore();
    } else {
      closeSearchStore();
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(query.trim())}`;
      closeSearch();
    }
  };

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <>
      <nav
        ref={navbarRef}
        className={cn(
          'fixed top-0 left-0 right-0 z-navbar transition-all duration-300',
          scrolled 
            ? 'bg-background/95 backdrop-blur-xl border-b border-border shadow-elevation-1' 
            : 'bg-transparent'
        )}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="container-custom">
          <div className="flex items-center justify-between h-20 lg:h-24">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 shrink-0"
              aria-label="AURELIA JEWELS Home"
            >
              <svg 
                className="w-8 h-8 text-primary" 
                viewBox="0 0 100 100" 
                fill="none" 
                aria-hidden="true"
              >
                <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
                <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
                <circle cx="50" cy="50" r="5" fill="currentColor"/>
              </svg>
              <span className="font-display text-heading-lg text-foreground hidden sm:block">
                AURELIA JEWELS
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
                <NavItem
                  key={item.href}
                  item={item}
                  isActive={isActive(item.href)}
                  pathname={pathname}
                  onDropdownToggle={setDropdownOpen}
                  dropdownOpen={dropdownOpen}
                  collections={collections}
                  shopCategories={shopCategories}
                />
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 lg:gap-4">
              {/* Search */}
              <button
                onClick={openSearch}
                className="btn-ghost btn-icon lg:hidden p-2"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Wishlist */}
              <button
                onClick={toggleWishlist}
                className="btn-ghost btn-icon relative p-2"
                aria-label={`Wishlist ${useWishlistStore.getState().items.length > 0 ? `(${useWishlistStore.getState().items.length})` : ''}`}
              >
                <Heart className="w-5 h-5" />
                {useWishlistStore.getState().items.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-medium text-white">
                    {useWishlistStore.getState().items.length > 99 ? '99+' : useWishlistStore.getState().items.length}
                  </span>
                )}
              </button>

              {/* Cart */}
              <button
                onClick={toggleCart}
                className="btn-ghost btn-icon relative p-2"
                aria-label={`Shopping cart ${useCartStore.getState().getTotalItems() > 0 ? `(${useCartStore.getState().getTotalItems()})` : ''}`}
              >
                <ShoppingBag className="w-5 h-5" />
                {useCartStore.getState().getTotalItems() > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                    {useCartStore.getState().getTotalItems() > 99 ? '99+' : useCartStore.getState().getTotalItems()}
                  </span>
                )}
              </button>

              {/* User Menu */}
              <UserMenu user={user} isAuthenticated={isAuthenticated} />

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="btn-ghost btn-icon lg:hidden p-2"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Dropdown Menus */}
          {dropdownOpen && (
            <DropdownMenu
              ref={dropdownRef}
              type={dropdownOpen}
              collections={collections}
              shopCategories={shopCategories}
              onClose={() => setDropdownOpen(null)}
            />
          )}
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <MobileMenu
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          navItems={navItems}
          collections={collections}
          shopCategories={shopCategories}
        />
      )}

      {/* Search Modal */}
      <SearchModal
        isOpen={searchOpen}
        onClose={closeSearch}
        query={query}
        onQueryChange={handleSearchChange}
        onSubmit={handleSearchSubmit}
        suggestions={suggestions}
      />
    </>
  );
}

// ============================================
// Sub Components
// ============================================

function NavItem({
  item,
  isActive,
  pathname,
  onDropdownToggle,
  dropdownOpen,
  collections,
  shopCategories,
}: {
  item: typeof navItems[0];
  isActive: boolean;
  pathname: string;
  onDropdownToggle: (value: string | null) => void;
  dropdownOpen: string | null;
  collections: typeof collections;
  shopCategories: typeof shopCategories;
}) {
  const isDropdownOpen = dropdownOpen === item.href;
  
  if (!item.hasDropdown) {
    return (
      <Link
        href={item.href}
        className={cn(
          'nav-link relative px-3 py-2',
          isActive && 'text-primary'
        )}
        aria-current={isActive ? 'page' : undefined}
      >
        {item.label}
        {item.badge && (
          <span className="ml-1.5 badge-xs badge-primary">{item.badge}</span>
        )}
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => onDropdownToggle(isDropdownOpen ? null : item.href)}
        className={cn(
          'nav-link relative px-3 py-2 flex items-center gap-1.5',
          isActive && 'text-primary'
        )}
        aria-haspopup="true"
        aria-expanded={isDropdownOpen}
        aria-label={`${item.label} menu`}
      >
        {item.label}
        <ChevronDown 
          className={cn('w-4 h-4 transition-transform', isDropdownOpen && 'rotate-180')} 
        />
        {item.badge && (
          <span className="ml-1.5 badge-xs badge-primary">{item.badge}</span>
        )}
      </button>

      {isDropdownOpen && (
        <DropdownContent
          type={item.href === '/collections' ? 'collections' : 'shop'}
          collections={collections}
          shopCategories={shopCategories}
        />
      )}
    </div>
  );
}

function DropdownMenu({
  ref,
  type,
  collections,
  shopCategories,
  onClose,
}: {
  ref: React.RefObject<HTMLDivElement>;
  type: string;
  collections: typeof collections;
  shopCategories: typeof shopCategories;
  onClose: () => void;
}) {
  const isCollections = type === '/collections';

  return (
    <div
      ref={ref}
      className="absolute left-0 right-0 top-full z-dropdown bg-background border-b border-border shadow-elevation-4"
      role="menu"
    >
      <div className="container-custom py-6 lg:py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {isCollections ? (
            collections.map((collection) => (
              <Link
                key={collection.href}
                href={collection.href}
                className="group flex flex-col gap-2 p-4 rounded-xl hover:bg-accent transition-colors"
                onClick={onClose}
                role="menuitem"
              >
                <span className="font-heading text-heading-sm group-hover:text-primary transition-colors">
                  {collection.name}
                </span>
                <span className="text-body-sm text-muted-foreground">
                  {collection.description}
                </span>
              </Link>
            ))
          ) : (
            shopCategories.map((category) => (
              <Link
                key={category.href}
                href={category.href}
                className="group flex items-center gap-3 p-4 rounded-xl hover:bg-accent transition-colors"
                onClick={onClose}
                role="menuitem"
              >
                <span className="text-2xl" aria-hidden="true">{category.icon}</span>
                <span className="font-medium group-hover:text-primary transition-colors">
                  {category.name}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function DropdownContent({
  type,
  collections,
  shopCategories,
}: {
  type: 'collections' | 'shop';
  collections: typeof collections;
  shopCategories: typeof shopCategories;
}) {
  return (
    <div className="absolute left-0 w-full lg:w-96 top-full z-dropdown bg-background border border-border rounded-xl shadow-elevation-4 p-4 animate-slide-down">
      <div className="grid gap-2">
        {type === 'collections' ? (
          collections.map((collection) => (
            <Link
              key={collection.href}
              href={collection.href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-accent transition-colors"
            >
              <span className="font-medium">{collection.name}</span>
              <span className="text-body-sm text-muted-foreground ml-auto">{collection.description}</span>
            </Link>
          ))
        ) : (
          shopCategories.map((category) => (
            <Link
              key={category.href}
              href={category.href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-accent transition-colors"
            >
              <span className="text-lg" aria-hidden="true">{category.icon}</span>
              <span className="font-medium">{category.name}</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

function UserMenu({ user, isAuthenticated }: { user: User | null; isAuthenticated: boolean }) {
  return (
    <div className="relative hidden lg:block">
      {isAuthenticated && user ? (
        <div className="relative">
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-accent transition-colors">
            <div className="avatar-gold">
              {user.image ? (
                <img src={user.image} alt="" className="avatar-gold-image" />
              ) : (
                <div className="avatar-gold-fallback">{user.name?.[0] || 'U'}</div>
              )}
            </div>
            <span className="font-medium text-body-sm max-w-[120px] truncate">{user.name}</span>
            <ChevronDown className="w-4 h-4" />
          </button>
          <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-background shadow-elevation-4 py-2 animate-slide-down">
            <Link href="/account" className="flex items-center gap-2 px-4 py-2 text-body hover:bg-accent transition-colors">
              <User className="w-4 h-4" />
              My Account
            </Link>
            <Link href="/account/orders" className="flex items-center gap-2 px-4 py-2 text-body hover:bg-accent transition-colors">
              <ShoppingBag className="w-4 h-4" />
              Orders
            </Link>
            <Link href="/account/wishlist" className="flex items-center gap-2 px-4 py-2 text-body hover:bg-accent transition-colors">
              <Heart className="w-4 h-4" />
              Wishlist
            </Link>
            <Link href="/account/appointments" className="flex items-center gap-2 px-4 py-2 text-body hover:bg-accent transition-colors">
              <Sparkles className="w-4 h-4" />
              Appointments
            </Link>
            <hr className="my-2 border-border" />
            <button className="flex items-center gap-2 w-full px-4 py-2 text-body text-destructive hover:bg-accent transition-colors">
              Log out
            </button>
          </div>
        </div>
      ) : (
        <Link 
          href="/login" 
          className="btn-primary px-6"
        >
          Sign In
        </Link>
      )}
    </div>
  );
}

function MobileMenu({
  isOpen,
  onClose,
  navItems,
  collections,
  shopCategories,
}: {
  isOpen: boolean;
  onClose: () => void;
  navItems: typeof navItems;
  collections: typeof collections;
  shopCategories: typeof shopCategories;
}) {
  return (
    <div
      className={cn(
        'fixed inset-0 z-40 bg-background flex flex-col',
        isOpen ? 'animate-slide-left' : 'animate-slide-right'
      )}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile menu"
    >
      <div className="mobile-nav-header flex items-center justify-between p-4 border-b border-border">
        <Link href="/" className="flex items-center gap-2" onClick={onClose}>
          <svg className="w-8 h-8 text-primary" viewBox="0 0 100 100" fill="none" aria-hidden="true">
            <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2"/>
            <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="1.5"/>
            <circle cx="50" cy="50" r="5" fill="currentColor"/>
          </svg>
        </Link>
        <button onClick={onClose} className="btn-ghost btn-icon p-2" aria-label="Close menu">
          <X className="w-6 h-6" />
        </button>
      </div>

      <nav className="mobile-nav-links flex-1 overflow-y-auto p-4 space-y-2">
        {navItems.map((item) => (
          <MobileNavItem
            key={item.href}
            item={item}
            collections={collections}
            shopCategories={shopCategories}
            onClose={onClose}
          />
        ))}
      </nav>

      <div className="p-4 border-t border-border space-y-3">
        <Link href="/login" className="btn-primary w-full" onClick={onClose}>
          Sign In
        </Link>
        <Link href="/register" className="btn-outline w-full" onClick={onClose}>
          Create Account
        </Link>
      </div>
    </div>
  );
}

function MobileNavItem({
  item,
  collections,
  shopCategories,
  onClose,
}: {
  item: typeof navItems[0];
  collections: typeof collections;
  shopCategories: typeof shopCategories;
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  if (!item.hasDropdown) {
    return (
      <Link
        href={item.href}
        className="mobile-nav-link"
        onClick={onClose}
      >
        {item.label}
      </Link>
    );
  }

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="mobile-nav-link justify-between"
      >
        {item.label}
        <ChevronDown className={cn('w-5 h-5 transition-transform', expanded && 'rotate-180')} />
      </button>
      {expanded && (
        <div className="mt-2 ml-4 space-y-2 border-l-2 border-border pl-4 animate-slide-down">
          {item.href === '/collections' ? (
            collections.map((c) => (
              <Link key={c.href} href={c.href} className="mobile-nav-link text-body-sm" onClick={onClose}>
                {c.name}
              </Link>
            ))
          ) : (
            shopCategories.map((c) => (
              <Link key={c.href} href={c.href} className="mobile-nav-link text-body-sm flex items-center gap-2" onClick={onClose}>
                <span>{c.icon}</span>
                {c.name}
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function SearchModal({
  isOpen,
  onClose,
  query,
  onQueryChange,
  onSubmit,
  suggestions,
}: {
  isOpen: boolean;
  onClose: () => void;
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  suggestions: typeof suggestions;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="search-dialog" role="dialog" aria-modal="true" aria-label="Search">
      <div className="search-dialog-overlay" onClick={onClose} aria-hidden="true" />
      <div className="search-dialog-content">
        <form onSubmit={onSubmit} className="p-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search for products, collections, stores..."
              className="search-input pl-12 pr-16"
              autoComplete="off"
              aria-label="Search"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Clear search"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {suggestions.length > 0 && query.length >= 2 && (
            <div className="mt-4 max-h-60 overflow-y-auto">
              <div className="px-2 py-1 text-caption text-muted-foreground uppercase tracking-wider">Suggestions</div>
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion.id}
                  type="button"
                  onClick={() => {
                    onQueryChange(suggestion.name);
                    onSubmit(new Event('submit'));
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left rounded-lg hover:bg-accent transition-colors"
                >
                  <span className="text-muted-foreground">{suggestion.type === 'product' ? '💍' : suggestion.type === 'category' ? '📂' : '🎨'}</span>
                  <span>{suggestion.name}</span>
                  <span className="badge badge-outline ml-auto">{suggestion.type}</span>
                </button>
              ))}
            </div>
          )}

          {query.length < 2 && (
            <div className="mt-4">
              <div className="px-2 py-1 text-caption text-muted-foreground uppercase tracking-wider">Recent Searches</div>
              <div className="flex flex-wrap gap-2">
                {['diamond rings', 'gold necklace', 'bridal set', 'silver earrings'].map((recent) => (
                  <button
                    key={recent}
                    type="button"
                    onClick={() => {
                      onQueryChange(recent);
                      onSubmit(new Event('submit'));
                    }}
                    className="badge badge-outline"
                  >
                    {recent}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}