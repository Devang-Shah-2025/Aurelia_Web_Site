'use client';

import { useRef, useEffect, useState } from 'react';
import { X, ChevronDown, ChevronUp, Filter, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFilterStore } from '@/store';
import { magneticButton, staggerIn } from '@/animations/anime-toolkit';
import { useAnimeScope, useMagnetic } from '@/animations/anime-toolkit';

interface ProductFiltersProps {
  categories: Array<{ id: string; name: string; slug: string; count: number }>;
  collections: Array<{ id: string; name: string; slug: string; count: number }>;
  metals: Array<{ value: string; label: string; count: number }>;
  purities: Array<{ value: string; label: string; count: number }>;
  gemstones: Array<{ value: string; label: string; count: number }>;
  priceRange: [number, number];
  onPriceRangeChange: (range: [number, number]) => void;
  className?: string;
}

export function ProductFilters({
  categories,
  collections,
  metals,
  purities,
  gemstones,
  priceRange,
  onPriceRangeChange,
  className,
}: ProductFiltersProps) {
  const filtersRef = useRef<HTMLDivElement>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    category: true,
    collection: true,
    metal: true,
    purity: true,
    gemstone: true,
    price: true,
    occasion: true,
    gender: true,
  });
  const { animate } = useAnimeScope();
  const { 
    category, 
    collection, 
    metals: selectedMetals, 
    purities: selectedPurities,
    gemstones: selectedGemstones,
    priceRange: selectedPriceRange,
    occasions,
    genders,
    inStockOnly,
    onSaleOnly,
    setCategory,
    setCollection,
    toggleMetal,
    togglePurity,
    toggleGemstone,
    setPriceRange,
    toggleOccasion,
    toggleGender,
    toggleInStock,
    toggleOnSale,
    clearFilters,
    hasActiveFilters,
    getActiveFilterCount,
  } = useFilterStore();

  const activeCount = getActiveFilterCount();

  // Stagger animation on mount
  useEffect(() => {
    const sections = filtersRef.current?.querySelectorAll('[data-filter-section]');
    if (sections.length > 0) {
      staggerIn(Array.from(sections), {
        startDelay: 0.1,
        staggerDelay: 0.05,
        translateY: 10,
        duration: 400,
      });
    }
  }, []);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleClearAll = () => {
    clearFilters();
  };

  const filterOptions = [
    {
      key: 'category',
      label: 'Category',
      count: categories.length,
      render: () => (
        <div className="space-y-2">
          {categories.map(cat => (
            <label key={cat.id} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="radio"
                name="category"
                value={cat.slug}
                checked={category === cat.slug}
                onChange={() => setCategory(category === cat.slug ? null : cat.slug)}
                className="w-4 h-4 text-primary border-border focus:ring-primary focus:ring-2"
              />
              <span className="text-body-sm text-foreground group-hover:text-primary transition-colors">
                {cat.name}
              </span>
              <span className="ml-auto text-caption text-muted-foreground">({cat.count})</span>
            </label>
          ))}
        </div>
      ),
    },
    {
      key: 'collection',
      label: 'Collection',
      count: collections.length,
      render: () => (
        <div className="space-y-2">
          {collections.map(col => (
            <label key={col.id} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="radio"
                name="collection"
                value={col.slug}
                checked={collection === col.slug}
                onChange={() => setCollection(collection === col.slug ? null : col.slug)}
                className="w-4 h-4 text-primary border-border focus:ring-primary focus:ring-2"
              />
              <span className="text-body-sm text-foreground group-hover:text-primary transition-colors">
                {col.name}
              </span>
              <span className="ml-auto text-caption text-muted-foreground">({col.count})</span>
            </label>
          ))}
        </div>
      ),
    },
    {
      key: 'metal',
      label: 'Metal',
      count: metals.length,
      render: () => (
        <div className="space-y-2">
          {metals.map(m => (
            <label key={m.value} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedMetals.includes(m.value)}
                onChange={() => toggleMetal(m.value)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-2"
              />
              <span className="text-body-sm text-foreground group-hover:text-primary transition-colors">
                {m.label}
              </span>
              <span className="ml-auto text-caption text-muted-foreground">({m.count})</span>
            </label>
          ))}
        </div>
      ),
    },
    {
      key: 'purity',
      label: 'Purity',
      count: purities.length,
      render: () => (
        <div className="space-y-2">
          {purities.map(p => (
            <label key={p.value} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedPurities.includes(p.value)}
                onChange={() => togglePurity(p.value)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-2"
              />
              <span className="text-body-sm text-foreground group-hover:text-primary transition-colors">
                {p.label}
              </span>
              <span className="ml-auto text-caption text-muted-foreground">({p.count})</span>
            </label>
          ))}
        </div>
      ),
    },
    {
      key: 'gemstone',
      label: 'Gemstone',
      count: gemstones.length,
      render: () => (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
          {gemstones.map(g => (
            <label key={g.value} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedGemstones.includes(g.value)}
                onChange={() => toggleGemstone(g.value)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-2"
              />
              <span className="text-body-sm text-foreground group-hover:text-primary transition-colors">
                {g.label}
              </span>
              <span className="ml-auto text-caption text-muted-foreground">({g.count})</span>
            </label>
          ))}
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Price Range',
      render: () => (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-body-sm">
            <span className="text-foreground">{formatPrice(priceRange[0])}</span>
            <span className="text-foreground">{formatPrice(priceRange[1])}</span>
          </div>
          <div className="flex gap-2">
            <input
              type="range"
              min={0}
              max={1000000}
              value={priceRange[0]}
              onChange={(e) => onPriceRangeChange([parseInt(e.target.value), priceRange[1]])}
              className="flex-1 h-2 bg-muted appearance-none rounded-lg [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
            />
            <input
              type="range"
              min={0}
              max={1000000}
              value={priceRange[1]}
              onChange={(e) => onPriceRangeChange([priceRange[0], parseInt(e.target.value)])}
              className="flex-1 h-2 bg-muted appearance-none rounded-lg [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              value={priceRange[0]}
              onChange={(e) => onPriceRangeChange([parseInt(e.target.value) || 0, priceRange[1]])}
              className="flex-1 input-base text-center"
              placeholder="Min"
              min="0"
            />
            <input
              type="number"
              value={priceRange[1]}
              onChange={(e) => onPriceRangeChange([priceRange[0], parseInt(e.target.value) || 1000000])}
              className="flex-1 input-base text-center"
              placeholder="Max"
              min="0"
            />
          </div>
        </div>
      ),
    },
    {
      key: 'occasion',
      label: 'Occasion',
      count: 8,
      render: () => (
        <div className="space-y-2">
          {['Engagement', 'Wedding', 'Anniversary', 'Birthday', 'Festival', 'Daily Wear', 'Gift', 'Party'].map(occ => (
            <label key={occ} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={occasions.includes(occ)}
                onChange={() => toggleOccasion(occ)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-2"
              />
              <span className="text-body-sm text-foreground group-hover:text-primary transition-colors">{occ}</span>
            </label>
          ))}
        </div>
      ),
    },
    {
      key: 'gender',
      label: 'Gender',
      count: 3,
      render: () => (
        <div className="space-y-2">
          {['Women', 'Men', 'Unisex'].map(g => (
            <label key={g} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={genders.includes(g)}
                onChange={() => toggleGender(g)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-2"
              />
              <span className="text-body-sm text-foreground group-hover:text-primary transition-colors">{g}</span>
            </label>
          ))}
        </div>
      ),
    },
  ];

  const renderFilterSection = (filter: typeof filterOptions[0]) => {
    const isExpanded = expandedSections[filter.key];
    
    return (
      <div 
        key={filter.key} 
        className="border-b border-border last:border-0"
        data-filter-section
      >
        <button
          onClick={() => toggleSection(filter.key)}
          className="w-full flex items-center justify-between px-4 py-3 bg-transparent hover:bg-accent/50 rounded-lg transition-colors"
          aria-expanded={isExpanded}
        >
          <div className="flex items-center gap-3">
            <ChevronDown className={cn('w-5 h-5 text-muted-foreground transition-transform', isExpanded && 'rotate-180')} />
            <span className="font-medium text-body text-foreground">{filter.label}</span>
            {activeCount > 0 && filter.key !== 'price' && (
              <span className="ml-auto badge badge-primary text-xs">{getActiveCountForFilter(filter.key)}</span>
            )}
          </div>
        </button>
        <div 
          className="overflow-hidden transition-all duration-300 ease-in-out"
          style={{ 
            maxHeight: isExpanded ? '500px' : '0',
            opacity: isExpanded ? 1 : 0,
          }}
        >
          <div className="px-4 pb-4">
            {filter.render()}
          </div>
        </div>
      );
    };

  const getActiveCountForFilter = (key: string) => {
    switch (key) {
      case 'category': return category ? 1 : 0;
      case 'collection': return collection ? 1 : 0;
      case 'metal': return selectedMetals.length;
      case 'purity': return selectedPurities.length;
      case 'gemstone': return selectedGemstones.length;
      case 'occasion': return occasions.length;
      case 'gender': return genders.length;
      default: return 0;
    }
  };

  // Mobile drawer
  if (typeof window !== 'undefined' && window.innerWidth < 1024) {
    return (
      <>
        <button
          onClick={() => setIsMobileOpen(true)}
          className="btn-outline lg:hidden w-full sm:w-auto"
        >
          <Filter className="w-4 h-4 mr-2" />
          Filters
          {activeCount > 0 && (
            <span className="ml-2 badge badge-primary">{activeCount}</span>
          )}
        </button>

        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-onyx-900/80 backdrop-blur-sm" onClick={() => setIsMobileOpen(false)} />
            <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-background border-l border-border overflow-y-auto animate-slide-left">
              <div className="sticky top-0 flex items-center justify-between p-4 border-b border-border bg-background">
                <h3 className="font-heading text-heading-md">Filters</h3>
                <div className="flex items-center gap-2">
                  {activeCount > 0 && (
                    <button
                      onClick={handleClearAll}
                      className="text-body-sm text-primary hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                  <button
                    onClick={() => setIsMobileOpen(false)}
                    className="p-2 rounded-lg hover:bg-accent transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-4 space-y-1">
                {filterOptions.map(renderFilterSection)}
              </div>
              {activeCount > 0 && (
                <div className="sticky bottom-0 p-4 border-t border-border bg-background">
                  <button
                    onClick={handleClearAll}
                    className="btn-outline w-full"
                  >
                    Clear All Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )
    }

  // Desktop sidebar
  return (
    <aside 
      ref={filtersRef}
      className={cn('hidden lg:block w-full max-w-xs lg:max-w-sm flex-shrink-0', className)}
      aria-label="Product filters"
    >
      <div className="sticky top-24 space-y-1">
        {filterOptions.map(renderFilterSection)}
      </div>
      
      {activeCount > 0 && (
        <div className="mt-6 pt-6 border-t border-border">
          <div className="flex items-center justify-between mb-3">
            <span className="font-medium text-body-sm text-foreground">
              {activeCount} filter{activeCount > 1 ? 's' : ''} applied
            </span>
          </div>
          <button
            onClick={handleClearAll}
            className="btn-outline w-full"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Quick Filters */}
      <div className="mt-6 pt-6 border-t border-border space-y-3">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="in-stock"
            checked={inStockOnly}
            onChange={toggleInStock}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-2"
          />
          <label htmlFor="in-stock" className="text-body-sm text-foreground cursor-pointer">
            In Stock Only
          </label>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="on-sale"
            checked={onSaleOnly}
            onChange={toggleOnSale}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-2"
          />
          <label htmlFor="on-sale" className="text-body-sm text-foreground cursor-pointer">
            On Sale Only
          </label>
        </div>
      </div>
    </aside>
  );
}

// Helper function
function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default ProductFilters;