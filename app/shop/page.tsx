'use client';

import { useEffect, useState, useRef } from 'react';
import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { ChevronLeft, ChevronRight, Grid, List, Filter, X, Loader2 } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { staggerIn, magneticButton } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';
import { useFilterStore } from '@/store';
import { ProductGrid, ProductCard } from '@/components/shop/ProductCard';
import { ProductFilters } from '@/components/shop/ProductFilters';
import { Pagination } from '@/components/ui/pagination';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Layout } from '@/components/layout/MainLayout';

// Mock data - in real app, fetch from API
const mockCategories = [
  { id: '1', name: 'Bridal Jewellery', slug: 'bridal', count: 45 },
  { id: '2', name: 'Diamond Jewellery', slug: 'diamond', count: 38 },
  { id: '3', name: 'Gold Jewellery', slug: 'gold', count: 52 },
  { id: '4', name: 'Silver Jewellery', slug: 'silver', count: 31 },
  { id: '5', name: 'Gemstone Jewellery', slug: 'gemstone', count: 27 },
  { id: '6', name: "Men's Jewellery", slug: 'mens', count: 18 },
  { id: '7', name: 'Kids Jewellery', slug: 'kids', count: 15 },
  { id: '8', name: 'Gifting', slug: 'gifting', count: 22 },
];

const mockCollections = [
  { id: '1', name: 'Royal Heritage', slug: 'royal-heritage', count: 24 },
  { id: '2', name: 'Modern Minimalist', slug: 'modern-minimalist', count: 18 },
  { id: '3', name: 'Bridal Splendor', slug: 'bridal-splendor', count: 32 },
  { id: '4', name: 'Celestial Diamonds', slug: 'celestial-diamonds', count: 15 },
  { id: '5', name: 'Temple Traditions', slug: 'temple-traditions', count: 20 },
];

const mockMetals = [
  { value: 'YELLOW_GOLD', label: 'Yellow Gold', count: 85 },
  { value: 'WHITE_GOLD', label: 'White Gold', count: 42 },
  { value: 'ROSE_GOLD', label: 'Rose Gold', count: 28 },
  { value: 'PLATINUM', label: 'Platinum', count: 15 },
  { value: 'SILVER', label: 'Silver', count: 31 },
];

const mockPurities = [
  { value: '24K', label: '24K (999)', count: 12 },
  { value: '22K', label: '22K (916)', count: 45 },
  { value: '18K', label: '18K (750)', count: 68 },
  { value: '14K', label: '14K (585)', count: 22 },
  { value: '925', label: '925 Sterling', count: 31 },
  { value: '950', label: '950 Platinum', count: 15 },
];

const mockGemstones = [
  { value: 'DIAMOND', label: 'Diamond', count: 89 },
  { value: 'RUBY', label: 'Ruby', count: 23 },
  { value: 'EMERALD', label: 'Emerald', count: 18 },
  { value: 'SAPPHIRE', label: 'Sapphire', count: 22 },
  { value: 'PEARL', label: 'Pearl', count: 15 },
  { value: 'OPAL', label: 'Opal', count: 8 },
  { value: 'TOPAZ', label: 'Topaz', count: 7 },
  { value: 'AMETHYST', label: 'Amethyst', count: 6 },
];

const mockProducts = [
  {
    id: '1',
    name: 'Celestial Solitaire Ring',
    slug: 'celestial-solitaire-ring',
    shortDesc: '1.5 carat GIA certified round brilliant diamond in platinum',
    price: 850000,
    compareAtPrice: 925000,
    images: [{ url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800', alt: 'Celestial Solitaire Ring' }],
    category: { name: 'Diamond Rings', slug: 'diamond-rings' },
    metal: 'PLATINUM',
    purity: '950',
    isNew: true,
    isBestseller: true,
    rating: 4.9,
    reviewCount: 24,
    badge: 'Bestseller',
  },
  {
    id: '2',
    name: 'Halo Diamond Pendant',
    slug: 'halo-diamond-pendant',
    shortDesc: '0.75ct center diamond with halo in 18K white gold',
    price: 185000,
    compareAtPrice: 210000,
    images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Halo Diamond Pendant' }],
    category: { name: 'Diamond Pendants', slug: 'diamond-pendants' },
    metal: 'WHITE_GOLD',
    purity: '18K',
    isNew: true,
    rating: 4.8,
    reviewCount: 18,
    badge: 'New Arrival',
  },
  {
    id: '3',
    name: 'Diamond Tennis Bracelet',
    slug: 'diamond-tennis-bracelet',
    shortDesc: '3 carat total weight, 18K white gold, flexible setting',
    price: 425000,
    compareAtPrice: 475000,
    images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Diamond Tennis Bracelet' }],
    category: { name: 'Diamond Bracelets', slug: 'diamond-bracelets' },
    metal: 'WHITE_GOLD',
    purity: '18K',
    isBestseller: true,
    rating: 4.9,
    reviewCount: 32,
    badge: 'Bestseller',
  },
  {
    id: '4',
    name: 'Heritage Temple Necklace',
    slug: 'heritage-temple-necklace',
    shortDesc: '22K gold temple necklace with Lakshmi motifs and pearl drops',
    price: 195000,
    compareAtPrice: 220000,
    images: [{ url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800', alt: 'Heritage Temple Necklace' }],
    category: { name: 'Temple Jewellery', slug: 'temple-jewellery' },
    metal: 'YELLOW_GOLD',
    purity: '22K',
    isNew: true,
    rating: 4.7,
    reviewCount: 15,
    badge: 'New Arrival',
  },
  {
    id: '5',
    name: 'Antique Gold Jhumka Earrings',
    slug: 'antique-gold-jhumka-earrings',
    shortDesc: 'Handcrafted 22K antique finish jhumkas with ruby and pearl',
    price: 48500,
    compareAtPrice: 55000,
    images: [{ url: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800', alt: 'Antique Gold Jhumka Earrings' }],
    category: { name: 'Earrings & Jhumkas', slug: 'earrings-jhumkas' },
    metal: 'YELLOW_GOLD',
    purity: '22K',
    isBestseller: true,
    rating: 4.9,
    reviewCount: 45,
    badge: 'Bestseller',
  },
  {
    id: '6',
    name: 'Daily Wear Gold Chain',
    slug: 'daily-wear-gold-chain',
    shortDesc: '18K yellow gold cable chain - 20 inches, 5.5g',
    price: 38500,
    compareAtPrice: 42000,
    images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Daily Wear Gold Chain' }],
    category: { name: 'Gold Chains', slug: 'gold-chains' },
    metal: 'YELLOW_GOLD',
    purity: '18K',
    rating: 4.8,
    reviewCount: 28,
  },
  {
    id: '7',
    name: 'Burmese Ruby Ring',
    slug: 'burmese-ruby-ring',
    shortDesc: '2.5 carat pigeon blood ruby with diamond halo in 18K gold',
    price: 675000,
    compareAtPrice: 750000,
    images: [{ url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800', alt: 'Burmese Ruby Ring' }],
    category: { name: 'Ruby Jewellery', slug: 'ruby' },
    metal: 'YELLOW_GOLD',
    purity: '18K',
    isNew: true,
    rating: 4.9,
    reviewCount: 12,
    badge: 'New Arrival',
  },
  {
    id: '8',
    name: 'Anniversary Diamond Band',
    slug: 'anniversary-diamond-band',
    shortDesc: '18K rose gold eternity band with 1.00cttw diamonds',
    price: 145000,
    compareAtPrice: 165000,
    images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Anniversary Diamond Band' }],
    category: { name: 'Anniversary Gifts', slug: 'anniversary-gifts' },
    metal: 'ROSE_GOLD',
    purity: '18K',
    rating: 4.8,
    reviewCount: 22,
  },
  {
    id: '9',
    name: 'Gold Coin - 8 Gram (24K)',
    slug: 'gold-coin-8g-24k',
    shortDesc: 'BIS hallmarked 24K gold coin - 8 grams, 999 purity',
    price: 52000,
    images: [{ url: 'https://images.unsplash.com/photo-1610375461246-83df859d4ae9?w=800', alt: 'Gold Coin 8g 24K' }],
    category: { name: 'Gold Coins', slug: 'gold-coins' },
    metal: 'YELLOW_GOLD',
    purity: '24K',
    rating: 4.7,
    reviewCount: 38,
  },
  {
    id: '10',
    name: 'Gold Bangle Set (Pair)',
    slug: 'gold-bangle-set-pair',
    shortDesc: '22K gold plain bangles - 30g pair, smooth finish',
    price: 185000,
    compareAtPrice: 200000,
    images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Gold Bangle Set' }],
    category: { name: 'Gold Bangles', slug: 'gold-bangles' },
    metal: 'YELLOW_GOLD',
    purity: '22K',
    rating: 4.8,
    reviewCount: 31,
  },
  {
    id: '11',
    name: 'Oxidised Silver Statement Necklace',
    slug: 'oxidised-silver-statement-necklace',
    shortDesc: 'Handcrafted oxidised silver with geometric motifs',
    price: 12500,
    compareAtPrice: 15000,
    images: [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800', alt: 'Oxidised Silver Necklace' }],
    category: { name: 'Oxidised Silver', slug: 'oxidised-silver' },
    metal: 'SILVER',
    purity: '925',
    isNew: true,
    rating: 4.6,
    reviewCount: 19,
  },
  {
    id: '12',
    name: 'Silver Anklet with Ghungroo',
    slug: 'silver-anklet-ghungroo',
    shortDesc: '925 silver payal with melodious ghungroo bells',
    price: 3850,
    compareAtPrice: 4500,
    images: [{ url: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800', alt: 'Silver Anklet' }],
    category: { name: 'Silver Anklets', slug: 'silver-anklets' },
    metal: 'SILVER',
    purity: '925',
    rating: 4.7,
    reviewCount: 27,
  },
];

export default function ShopPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const productsPerPage = 12;
  const totalPages = Math.ceil(mockProducts.length / productsPerPage);
  
  const { animate } = useAnimeScope();
  const { sortBy, setSortBy } = useFilterStore();
  const productsRef = useRef<HTMLDivElement>(null);

  const currentProducts = mockProducts.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );

  // Stagger animation on page change
  useEffect(() => {
    const grid = productsRef.current;
    if (grid) {
      const cards = grid.querySelectorAll('[data-product-card]');
      if (cards.length > 0) {
        staggerIn(Array.from(cards), {
          startDelay: 0.1,
          staggerDelay: 0.08,
          translateY: 20,
          duration: 500,
        });
      }
    }
  }, [currentPage]);

  const goToPrev = () => setCurrentPage(prev => Math.max(1, prev - 1));
  const goToNext = () => setCurrentPage(prev => Math.min(totalPages, prev + 1));

  const handleSortChange = (sort: typeof sortBy) => {
    setSortBy(sort);
    setCurrentPage(1);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Page Header */}
        <section className="pt-32 pb-12 lg:pt-40 lg:pb-16 bg-gradient-to-b from-primary/5 via-background to-background">
          <div className="container-custom">
            <Breadcrumb 
              items={[
                { label: 'Home', href: '/' },
                { label: 'Shop', href: '/shop' },
                { label: 'All Jewellery', current: true },
              ]} 
            />
            <div className="mt-8 max-w-3xl">
              <h1 className="font-display text-display-md lg:text-display-lg text-foreground mb-4">
                All <span className="text-gold-gradient">Jewellery</span>
              </h1>
              <p className="text-body-lg text-muted-foreground">
                Explore our complete collection of handcrafted diamond, gold, silver, and gemstone jewellery. 
                Every piece tells a story of timeless elegance and masterful craftsmanship.
              </p>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="section lg:section-sm">
          <div className="container-custom">
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
              {/* Sidebar Filters */}
              <aside className="lg:w-64 flex-shrink-0">
                <ProductFilters
                  categories={mockCategories}
                  collections={mockCollections}
                  metals={mockMetals}
                  purities={mockPurities}
                  gemstones={mockGemstones}
                  priceRange={[0, 1000000]}
                  onPriceRangeChange={(range) => console.log('Price range:', range)}
                />
              </aside>

              {/* Main Content */}
              <main className="flex-1 min-w-0">
                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-border">
                  <div className="flex items-center gap-4">
                    <p className="text-body text-muted-foreground">
                      Showing <span className="font-medium text-foreground">
                        {(currentPage - 1) * 12 + 1}–{Math.min(currentPage * 12, mockProducts.length)}
                      </span> of <span className="font-medium text-foreground">{mockProducts.length}</span> products
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Sort */}
                    <div className="relative">
                      <select
                        value={useFilterStore.getState().sortBy}
                        onChange={(e) => useFilterStore.getState().setSortBy(e.target.value as any)}
                        className="appearance-none input-base pr-10 bg-background border-border text-foreground cursor-pointer"
                      >
                        <option value="newest">Newest Arrivals</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="popular">Most Popular</option>
                        <option value="name-asc">Name: A to Z</option>
                        <option value="name-desc">Name: Z to A</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </select>

                    {/* View Toggle */}
                    <div className="flex bg-muted rounded-lg p-1">
                      <button
                        onClick={() => setViewMode('grid')}
                        className={cn(
                          'p-2 rounded transition-colors',
                          viewMode === 'grid' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
                        )}
                        aria-label="Grid view"
                      >
                        <Grid className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                        className={cn(
                          'p-2 rounded transition-colors',
                          viewMode === 'list' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
                        )}
                        aria-label="List view"
                      >
                        <List className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Results Count */}
                <div className="mb-6 flex items-center justify-between">
                  <p className="text-body text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {(currentPage - 1) * 12 + 1}–{Math.min(currentPage * 12, mockProducts.length)}
                    </span>{' '}
                    of{' '}
                    <span className="font-medium text-foreground">{mockProducts.length}</span>{' '}
                    products
                  </p>
                </div>

                {/* Product Grid */}
                <ProductGrid
                  ref={productsRef}
                  products={mockProducts}
                  loading={false}
                  columns={{ base: 1, sm: 2, lg: 3, xl: 4 }}
                />

                {/* Pagination */}
                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    showFirstLast
                    maxVisiblePages={5}
                    className="mt-12"
                  )}
                }
              </main>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

export default ShopPage;