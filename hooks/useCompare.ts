import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface CompareState {
  productIds: string[];
  maxItems: number;
  addProduct: (productId: string) => void;
  removeProduct: (productId: string) => void;
  clearCompare: () => void;
  isInCompare: (productId: string) => boolean;
  canAdd: () => boolean;
}

export const useCompareStore = create<CompareState>()(
  subscribeWithSelector(
    immer((set, get) => ({
      productIds: [],
      maxItems: 4,

      addProduct: (productId) => set((state) => {
        if (state.productIds.includes(productId)) return;
        if (state.productIds.length >= state.maxItems) return;
        state.productIds.push(productId);
      }),

      removeProduct: (productId) => set((state) => {
        state.productIds = state.productIds.filter(id => id !== productId);
      }),

      clearCompare: () => set({ productIds: [] }),

      isInCompare: (productId) => get().productIds.includes(productId),
      canAdd: () => get().productIds.length < get().maxItems,
    }))
  )
);

export default useCompareStore;