import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface FilterState {
  category: string | null;
  collection: string | null;
  metals: string[];
  purities: string[];
  gemstones: string[];
  priceRange: [number, number];
  weightRange: [number, number];
  occasions: string[];
  genders: string[];
  sortBy: 'newest' | 'price-asc' | 'price-desc' | 'popular' | 'name-asc' | 'name-desc';
  inStockOnly: boolean;
  onSaleOnly: boolean;
  setCategory: (category: string | null) => void;
  setCollection: (collection: string | null) => void;
  toggleMetal: (metal: string) => void;
  togglePurity: (purity: string) => void;
  toggleGemstone: (gemstone: string) => void;
  setPriceRange: (range: [number, number]) => void;
  setWeightRange: (range: [number, number]) => void;
  toggleOccasion: (occasion: string) => void;
  toggleGender: (gender: string) => void;
  setSortBy: (sort: FilterState['sortBy']) => void;
  toggleInStock: () => void;
  toggleOnSale: () => void;
  clearFilters: () => void;
  hasActiveFilters: () => boolean;
  getActiveFilterCount: () => number;
}

const defaultFilters = {
  category: null,
  collection: null,
  metals: [],
  purities: [],
  gemstones: [],
  priceRange: [0, 1000000],
  weightRange: [0, 1000],
  occasions: [],
  genders: [],
  sortBy: 'newest' as const,
  inStockOnly: false,
  onSaleOnly: false,
};

export const useFilterStore = create<FilterState>()(
  (set, get) => ({
    ...defaultFilters,

    setCategory: (category) => set({ category, collection: null }),
    setCollection: (collection) => set({ collection, category: null }),

    toggleMetal: (metal) => set((state) => {
      const index = state.metals.indexOf(metal);
      if (index === -1) state.metals.push(metal);
      else state.metals.splice(index, 1);
    }),

    togglePurity: (purity) => set((state) => {
      const index = state.purities.indexOf(purity);
      if (index === -1) state.purities.push(purity);
      else state.purities.splice(index, 1);
    }),

    toggleGemstone: (gemstone) => set((state) => {
      const index = state.gemstones.indexOf(gemstone);
      if (index === -1) state.gemstones.push(gemstone);
      else state.gemstones.splice(index, 1);
    }),

    setPriceRange: (range) => set({ priceRange: range }),
    setWeightRange: (range) => set({ weightRange: range }),

    toggleOccasion: (occasion) => set((state) => {
      const index = state.occasions.indexOf(occasion);
      if (index === -1) state.occasions.push(occasion);
      else state.occasions.splice(index, 1);
    }),

    toggleGender: (gender) => set((state) => {
      const index = state.genders.indexOf(gender);
      if (index === -1) state.genders.push(gender);
      else state.genders.splice(index, 1);
    }),

    setSortBy: (sortBy) => set({ sortBy }),

    toggleInStock: () => set((state) => { state.inStockOnly = !state.inStockOnly; }),
    toggleOnSale: () => set((state) => { state.onSaleOnly = !state.onSaleOnly; }),

    clearFilters: () => set(defaultFilters),

    hasActiveFilters: () => {
      const state = get();
      return !!(
        state.category ||
        state.collection ||
        state.metals.length > 0 ||
        state.purities.length > 0 ||
        state.gemstones.length > 0 ||
        state.occasions.length > 0 ||
        state.genders.length > 0 ||
        state.priceRange[0] > 0 ||
        state.priceRange[1] < 1000000 ||
        state.weightRange[0] > 0 ||
        state.weightRange[1] < 1000 ||
        state.inStockOnly ||
        state.onSaleOnly
      );
    },

    getActiveFilterCount: () => {
      const state = get();
      let count = 0;
      if (state.category) count++;
      if (state.collection) count++;
      count += state.metals.length;
      count += state.purities.length;
      count += state.gemstones.length;
      count += state.occasions.length;
      count += state.genders.length;
      if (state.priceRange[0] > 0 || state.priceRange[1] < 1000000) count++;
      if (state.weightRange[0] > 0 || state.weightRange[1] < 1000) count++;
      if (state.inStockOnly) count++;
      if (state.onSaleOnly) count++;
      return count;
    },
  })))
);