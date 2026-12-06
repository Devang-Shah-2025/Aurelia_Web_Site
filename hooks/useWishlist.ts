import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface WishlistItem {
  id: string;
  productId: string;
  variantId?: string;
  notifyMe: boolean;
}

interface WishlistState {
  items: WishlistItem[];
  isOpen: boolean;
  addItem: (item: Omit<WishlistItem, 'id'>) => void;
  removeItem: (productId: string, variantId?: string) => void;
  toggleNotify: (productId: string, variantId?: string) => void;
  clearWishlist: () => void;
  toggleWishlist: () => void;
  openWishlist: () => void;
  closeWishlist: () => void;
  isInWishlist: (productId: string, variantId?: string) => boolean;
  syncFromServer: (items: WishlistItem[]) => void;
}

export const useWishlistStore = create<WishlistState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        items: [],
        isOpen: false,

        addItem: (item) =>
          set((state) => {
            const exists = state.items.some(
              (i) => i.productId === item.productId && i.variantId === item.variantId
            );
            if (!exists) {
              state.items.push({ ...item, id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` });
            }
          }),

        removeItem: (productId, variantId) =>
          set((state) => {
            state.items = state.items.filter(
              (i) => !(i.productId === productId && i.variantId === variantId)
            );
          }),

        toggleNotify: (productId, variantId) =>
          set((state) => {
            const item = state.items.find(
              (i) => i.productId === productId && i.variantId === variantId
            );
            if (item) item.notifyMe = !item.notifyMe;
          }),

        clearWishlist: () => set({ items: [] }),

        toggleWishlist: () => set((state) => { state.isOpen = !state.isOpen; }),
        openWishlist: () => set({ isOpen: true }),
        closeWishlist: () => set({ isOpen: false }),

        isInWishlist: (productId, variantId) =>
          get().items.some((i) => i.productId === productId && i.variantId === variantId),

        syncFromServer: (items) => set({ items }),
      }),
      {
        name: 'aurelia-wishlist',
        partialize: (state) => ({ items: state.items }),
      }
    )
  )
);