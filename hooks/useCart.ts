import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  price: number;
  metadata?: Record<string, unknown>;
}

interface CartState {
  items: CartItem[];
  sessionId: string;
  isOpen: boolean;
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  getTotalItems: () => number;
  getSubtotal: () => number;
  getItem: (variantId: string) => CartItem | undefined;
  syncFromServer: (items: CartItem[]) => void;
}

export const useCartStore = create<CartState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        items: [],
        sessionId: '',
        isOpen: false,

        addItem: (item) =>
          set((state) => {
            const existing = state.items.find((i) => i.variantId === item.variantId);
            if (existing) {
              existing.quantity += item.quantity;
            } else {
              state.items.push({ ...item, id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` });
            }
          }),

        removeItem: (variantId) =>
          set((state) => {
            state.items = state.items.filter((i) => i.variantId !== variantId);
          }),

        updateQuantity: (variantId, quantity) =>
          set((state) => {
            const item = state.items.find((i) => i.variantId === variantId);
            if (item) {
              if (quantity <= 0) {
                state.items = state.items.filter((i) => i.variantId !== variantId);
              } else {
                item.quantity = quantity;
              }
            }
          }),

        clearCart: () => set({ items: [] }),

        toggleCart: () => set((state) => { state.isOpen = !state.isOpen; }),
        openCart: () => set({ isOpen: true }),
        closeCart: () => set({ isOpen: false }),

        getTotalItems: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
        getSubtotal: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
        getItem: (variantId) => get().items.find((i) => i.variantId === variantId),

        syncFromServer: (items) => set({ items }),
      }),
      {
        name: 'aurelia-cart',
        partialize: (state) => ({ items: state.items, sessionId: state.sessionId }),
      }
    )
  )
);