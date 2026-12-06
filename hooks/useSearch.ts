import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface SearchState {
  query: string;
  suggestions: Array<{ id: string; name: string; type: 'product' | 'category' | 'collection' }>;
  recentSearches: string[];
  isOpen: boolean;
  setQuery: (query: string) => void;
  setSuggestions: (suggestions: SearchState['suggestions']) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  clear: () => void;
}

export const useSearchStore = create<SearchState>()(
  subscribeWithSelector(
    immer((set) => ({
      query: '',
      suggestions: [],
      recentSearches: [],
      isOpen: false,

      setQuery: (query) => set({ query }),
      setSuggestions: (suggestions) => set({ suggestions }),
      addRecentSearch: (query) => set((state) => {
        const trimmed = query.trim();
        if (!trimmed) return;
        state.recentSearches = [trimmed, ...state.recentSearches.filter(s => s !== trimmed)].slice(0, 10);
      }),
      clearRecentSearches: () => set({ recentSearches: [] }),
      openSearch: () => set({ isOpen: true }),
      closeSearch: () => set({ isOpen: false, query: '', suggestions: [] }),
      clear: () => set({ query: '', suggestions: [], isOpen: false }),
    }))
  )
);

export default useSearchStore;