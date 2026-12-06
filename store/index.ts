import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

// ============================================
// Types
// ============================================

export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  price: number;
  metadata?: Record<string, unknown>;
}

export interface WishlistItem {
  id: string;
  productId: string;
  variantId?: string;
  notifyMe: boolean;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  role: 'CUSTOMER' | 'STAFF' | 'ADMIN' | 'SUPER_ADMIN';
  image?: string;
  loyaltyTier?: string;
  loyaltyPoints?: number;
}

export interface Address {
  id: string;
  type: 'HOME' | 'WORK' | 'OTHER';
  isDefault: boolean;
  firstName: string;
  lastName: string;
  company?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  actionUrl?: string;
  isRead: boolean;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  createdAt: string;
}

export interface GoldRate {
  metal: string;
  purity: string;
  buyPrice: number;
  sellPrice: number;
  change24h: number;
  changePercent: number;
  updatedAt: string;
}

export interface ShowroomCameraState {
  position: [number, number, number];
  target: [number, number, number];
  zone?: string;
  mode: 'first-person' | 'orbit' | 'guided' | 'dollhouse';
  isTransitioning: boolean;
}

export interface FloorPlanState {
  currentFloor: 0 | 1;
  zoom: number;
  pan: { x: number; y: number };
  selectedZone?: string;
  hoveredZone?: string;
  isDragging: boolean;
  dragStart?: { x: number; y: number };
}

export interface UIState {
  isLoading: boolean;
  loadingMessage?: string;
  sidebarOpen: boolean;
  mobileMenuOpen: boolean;
  searchOpen: boolean;
  cartDrawerOpen: boolean;
  wishlistDrawerOpen: boolean;
  toastQueue: Array<{
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    duration?: number;
  }>;
  modalStack: string[];
  reducedMotion: boolean;
  deviceTier: 'low' | 'medium' | 'high';
}

// ============================================
// Cart Store
// ============================================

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
    immer(
      persist(
        (set, get) => ({
          items: [],
          sessionId: '',
          isOpen: false,

          addItem: (item) =>
            set((state) => {
              const existing = state.items.find(i => i.variantId === item.variantId);
              if (existing) {
                existing.quantity += item.quantity;
              } else {
                state.items.push({ ...item, id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` });
              }
            }),

          removeItem: (variantId) =>
            set((state) => {
              state.items = state.items.filter(i => i.variantId !== variantId);
            }),

          updateQuantity: (variantId, quantity) =>
            set((state) => {
              const item = state.items.find(i => i.variantId === variantId);
              if (item) {
                if (quantity <= 0) {
                  state.items = state.items.filter(i => i.variantId !== variantId);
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
          getItem: (variantId) => get().items.find(i => i.variantId === variantId),

          syncFromServer: (items) => set({ items }),
        }),
        {
          name: 'aurelia-cart',
          partialize: (state) => ({ items: state.items, sessionId: state.sessionId }),
        }
      )
    )
  )
);

// ============================================
// Wishlist Store
// ============================================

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
    immer(
      persist(
        (set, get) => ({
          items: [],
          isOpen: false,

          addItem: (item) =>
            set((state) => {
              const exists = state.items.some(
                i => i.productId === item.productId && i.variantId === item.variantId
              );
              if (!exists) {
                state.items.push({ ...item, id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` });
              }
            }),

          removeItem: (productId, variantId) =>
            set((state) => {
              state.items = state.items.filter(
                i => !(i.productId === productId && i.variantId === variantId)
              );
            }),

          toggleNotify: (productId, variantId) =>
            set((state) => {
              const item = state.items.find(
                i => i.productId === productId && i.variantId === variantId
              );
              if (item) item.notifyMe = !item.notifyMe;
            }),

          clearWishlist: () => set({ items: [] }),

          toggleWishlist: () => set((state) => { state.isOpen = !state.isOpen; }),
          openWishlist: () => set({ isOpen: true }),
          closeWishlist: () => set({ isOpen: false }),

          isInWishlist: (productId, variantId) =>
            get().items.some(i => i.productId === productId && i.variantId === variantId),

          syncFromServer: (items) => set({ items }),
        }),
        {
          name: 'aurelia-wishlist',
          partialize: (state) => ({ items: state.items }),
        }
      )
    )
  )
);

// ============================================
// Auth Store
// ============================================

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  subscribeWithSelector(
    immer((set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,

      setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
      setLoading: (isLoading) => set({ isLoading }),
      logout: () => set({ user: null, isAuthenticated: false }),
      updateUser: (data) => set((state) => {
        if (state.user) Object.assign(state.user, data);
      }),
    }))
  )
);

// ============================================
// UI Store
// ============================================

interface UIState {
  isLoading: boolean;
  loadingMessage?: string;
  sidebarOpen: boolean;
  mobileMenuOpen: boolean;
  searchOpen: boolean;
  cartDrawerOpen: boolean;
  wishlistDrawerOpen: boolean;
  toastQueue: Array<{
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    duration?: number;
  }>;
  modalStack: string[];
  reducedMotion: boolean;
  deviceTier: 'low' | 'medium' | 'high';
  setLoading: (loading: boolean, message?: string) => void;
  toggleSidebar: () => void;
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleMobileMenu: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  toggleCartDrawer: () => void;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  toggleWishlistDrawer: () => void;
  openWishlistDrawer: () => void;
  closeWishlistDrawer: () => void;
  addToast: (toast: Omit<UIState['toastQueue'][0], 'id'>) => void;
  removeToast: (id: string) => void;
  pushModal: (id: string) => void;
  popModal: () => void;
  setReducedMotion: (value: boolean) => void;
  setDeviceTier: (tier: 'low' | 'medium' | 'high') => void;
}

export const useUIStore = create<UIState>()(
  immer((set) => ({
    isLoading: false,
    loadingMessage: undefined,
    sidebarOpen: false,
    mobileMenuOpen: false,
    searchOpen: false,
    cartDrawerOpen: false,
    wishlistDrawerOpen: false,
    toastQueue: [],
    modalStack: [],
    reducedMotion: false,
    deviceTier: 'high',

    setLoading: (loading, message) => set({ isLoading: loading, loadingMessage: message }),
    toggleSidebar: () => set((state) => { state.sidebarOpen = !state.sidebarOpen; }),
    openSidebar: () => set({ sidebarOpen: true }),
    closeSidebar: () => set({ sidebarOpen: false }),
    toggleMobileMenu: () => set((state) => { state.mobileMenuOpen = !state.mobileMenuOpen; }),
    openSearch: () => set({ searchOpen: true }),
    closeSearch: () => set({ searchOpen: false }),
    toggleCartDrawer: () => set((state) => { state.cartDrawerOpen = !state.cartDrawerOpen; }),
    openCartDrawer: () => set({ cartDrawerOpen: true }),
    closeCartDrawer: () => set({ cartDrawerOpen: false }),
    toggleWishlistDrawer: () => set((state) => { state.wishlistDrawerOpen = !state.wishlistDrawerOpen; }),
    openWishlistDrawer: () => set({ wishlistDrawerOpen: true }),
    closeWishlistDrawer: () => set({ wishlistDrawerOpen: false }),

    addToast: (toast) => set((state) => {
      state.toastQueue.push({ ...toast, id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` });
    }),
    removeToast: (id) => set((state) => {
      state.toastQueue = state.toastQueue.filter(t => t.id !== id);
    }),
    pushModal: (id) => set((state) => { state.modalStack.push(id); }),
    popModal: () => set((state) => { state.modalStack.pop(); }),
    setReducedMotion: (value) => set({ reducedMotion: value }),
    setDeviceTier: (tier) => set({ deviceTier: tier }),
  }))
);

// ============================================
// Showroom Camera Store
// ============================================

interface ShowroomStore {
  camera: ShowroomCameraState;
  floorPlan: FloorPlanState;
  zones: Array<{
    id: string;
    name: string;
    slug: string;
    floor: number;
    position: [number, number, number];
    planPosition: { x: number; y: number };
    color: string;
    isActive: boolean;
  }>;
  hotspots: Array<{
    id: string;
    zoneId: string;
    name: string;
    position3d: [number, number, number];
    position2d: { x: number; y: number };
    type: string;
    productIds: string[];
  }>;
  setCameraPosition: (position: [number, number, number]) => void;
  setCameraTarget: (target: [number, number, number]) => void;
  setCameraZone: (zone: string | undefined) => void;
  setCameraMode: (mode: ShowroomCameraState['mode']) => void;
  setTransitioning: (value: boolean) => void;
  flyToZone: (zoneSlug: string) => void;
  syncFromFloorPlan: (position: { x: number; y: number }, zone?: string) => void;
  syncToFloorPlan: () => { x: number; y: number; zone?: string };
  setFloor: (floor: 0 | 1) => void;
  setFloorPlanZoom: (zoom: number) => void;
  setFloorPlanPan: (pan: { x: number; y: number }) => void;
  setSelectedZone: (zone: string | undefined) => void;
  setHoveredZone: (zone: string | undefined) => void;
  setDragging: (value: boolean, start?: { x: number; y: number }) => void;
  registerZones: (zones: ShowroomStore['zones']) => void;
  registerHotspots: (hotspots: ShowroomStore['hotspots']) => void;
}

const defaultCamera: ShowroomCameraState = {
  position: [0, 2.5, 15],
  target: [0, 1.5, 0],
  mode: 'first-person',
  isTransitioning: false,
};

const defaultFloorPlan: FloorPlanState = {
  currentFloor: 0,
  zoom: 1,
  pan: { x: 0, y: 0 },
  isDragging: false,
};

export const useShowroomStore = create<ShowroomStore>()(
  subscribeWithSelector(
    immer((set, get) => ({
      camera: defaultCamera,
      floorPlan: defaultFloorPlan,
      zones: [],
      hotspots: [],

      setCameraPosition: (position) => set((state) => { state.camera.position = position; }),
      setCameraTarget: (target) => set((state) => { state.camera.target = target; }),
      setCameraZone: (zone) => set((state) => { state.camera.zone = zone; }),
      setCameraMode: (mode) => set((state) => { state.camera.mode = mode; }),
      setTransitioning: (value) => set((state) => { state.camera.isTransitioning = value; }),

      flyToZone: (zoneSlug) => {
        const zone = get().zones.find(z => z.slug === zoneSlug);
        if (!zone) return;
        
        set((state) => {
          state.camera.isTransitioning = true;
          state.camera.zone = zoneSlug;
          state.floorPlan.selectedZone = zoneSlug;
          state.floorPlan.currentFloor = zone.floor as 0 | 1;
        });
        
        // The actual animation is handled by the component using anime.js
        // This just updates the state
      },

      syncFromFloorPlan: (position, zone) => set((state) => {
        state.floorPlan.pan = position;
        if (zone) {
          state.floorPlan.selectedZone = zone;
          state.camera.zone = zone;
        }
      }),

      syncToFloorPlan: () => {
        const { camera, zones } = get();
        const zone = zones.find(z => z.slug === camera.zone);
        return {
          x: zone?.planPosition.x || 50,
          y: zone?.planPosition.y || 50,
          zone: camera.zone,
        };
      },

      setFloor: (floor) => set((state) => {
        state.floorPlan.currentFloor = floor;
      }),

      setFloorPlanZoom: (zoom) => set((state) => {
        state.floorPlan.zoom = Math.max(0.5, Math.min(5, zoom));
      }),

      setFloorPlanPan: (pan) => set((state) => {
        state.floorPlan.pan = pan;
      }),

      setSelectedZone: (zone) => set((state) => {
        state.floorPlan.selectedZone = zone;
      }),

      setHoveredZone: (zone) => set((state) => {
        state.floorPlan.hoveredZone = zone;
      }),

      setDragging: (value, start) => set((state) => {
        state.floorPlan.isDragging = value;
        if (start) state.floorPlan.dragStart = start;
      }),

      registerZones: (zones) => set({ zones }),
      registerHotspots: (hotspots) => set({ hotspots }),
    }))
  )
);

// ============================================
// Product Viewer Store
// ============================================

interface ProductViewerState {
  currentModel: string | null;
  currentMaterial: 'yellow' | 'white' | 'rose' | 'platinum';
  currentStone?: string;
  autoRotate: boolean;
  showWireframe: boolean;
  showEnvironment: boolean;
  cameraPosition: [number, number, number];
  setModel: (model: string | null) => void;
  setMaterial: (material: ProductViewerState['currentMaterial']) => void;
  setStone: (stone?: string) => void;
  toggleAutoRotate: () => void;
  toggleWireframe: () => void;
  toggleEnvironment: () => void;
  setCameraPosition: (position: [number, number, number]) => void;
  reset: () => void;
}

const defaultViewerState: ProductViewerState = {
  currentModel: null,
  currentMaterial: 'yellow',
  currentStone: undefined,
  autoRotate: true,
  showWireframe: false,
  showEnvironment: true,
  cameraPosition: [0, 0, 3],
};

export const useProductViewerStore = create<ProductViewerState>()(
  immer((set) => ({
    ...defaultViewerState,

    setModel: (model) => set({ currentModel: model }),
    setMaterial: (material) => set({ currentMaterial: material }),
    setStone: (stone) => set({ currentStone: stone }),
    toggleAutoRotate: () => set((state) => { state.autoRotate = !state.autoRotate; }),
    toggleWireframe: () => set((state) => { state.showWireframe = !state.showWireframe; }),
    toggleEnvironment: () => set((state) => { state.showEnvironment = !state.showEnvironment; }),
    setCameraPosition: (position) => set({ cameraPosition: position }),
    reset: () => set(defaultViewerState),
  }))
);

// ============================================
// Notifications Store
// ============================================

interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  setNotifications: (notifications: Notification[]) => void;
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationsStore = create<NotificationsState>()(
  immer((set, get) => ({
    notifications: [],
    unreadCount: 0,

    setNotifications: (notifications) => set({
      notifications,
      unreadCount: notifications.filter(n => !n.isRead).length,
    }),

    addNotification: (notification) => set((state) => {
      state.notifications.unshift(notification);
      if (!notification.isRead) state.unreadCount++;
    }),

    markAsRead: (id) => set((state) => {
      const notif = state.notifications.find(n => n.id === id);
      if (notif && !notif.isRead) {
        notif.isRead = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    }),

    markAllAsRead: () => set((state) => {
      state.notifications.forEach(n => { n.isRead = true; });
      state.unreadCount = 0;
    }),

    removeNotification: (id) => set((state) => {
      const index = state.notifications.findIndex(n => n.id === id);
      if (index !== -1) {
        const notif = state.notifications[index];
        if (!notif.isRead) state.unreadCount = Math.max(0, state.unreadCount - 1);
        state.notifications.splice(index, 1);
      }
    }),

    clearAll: () => set({ notifications: [], unreadCount: 0 }),
  }))
);

// ============================================
// Gold Rate Store
// ============================================

interface GoldRateState {
  rates: Record<string, GoldRate>;
  isLoading: boolean;
  lastUpdated: string | null;
  setRates: (rates: Record<string, GoldRate>) => void;
  updateRate: (key: string, rate: GoldRate) => void;
  setLoading: (loading: boolean) => void;
  getRate: (metal: string, purity: string) => GoldRate | null;
  getCurrentGoldPrice: (purity: string) => number;
  getCurrentSilverPrice: () => number;
}

export const useGoldRateStore = create<GoldRateState>()(
  immer((set, get) => ({
    rates: {},
    isLoading: false,
    lastUpdated: null,

    setRates: (rates) => set({
      rates,
      lastUpdated: new Date().toISOString(),
      isLoading: false,
    }),

    updateRate: (key, rate) => set((state) => {
      state.rates[key] = rate;
      state.lastUpdated = new Date().toISOString();
    }),

    setLoading: (loading) => set({ isLoading: loading }),

    getRate: (metal, purity) => {
      const key = `${metal}_${purity}`;
      return get().rates[key] || null;
    },

    getCurrentGoldPrice: (purity) => {
      const rate = get().getRate('GOLD', purity);
      return rate?.sellPrice || 0;
    },

    getCurrentSilverPrice: () => {
      const rate = get().getRate('SILVER', '999');
      return rate?.sellPrice || 0;
    },
  }))
);

// ============================================
// Search Store
// ============================================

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
);

// ============================================
// Compare Store
// ============================================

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
);

// ============================================
// Appointment Store
// ============================================

interface AppointmentState {
  selectedStore: string | null;
  selectedDate: Date | null;
  selectedTime: string | null;
  selectedType: string | null;
  selectedStaff: string | null;
  setStore: (storeId: string | null) => void;
  setDate: (date: Date | null) => void;
  setTime: (time: string | null) => void;
  setType: (type: string | null) => void;
  setStaff: (staffId: string | null) => void;
  reset: () => void;
  getAvailableSlots: (storeId: string, date: Date, type: string) => string[];
}

export const useAppointmentStore = create<AppointmentState>()(
  immer((set) => ({
    selectedStore: null,
    selectedDate: null,
    selectedTime: null,
    selectedType: null,
    selectedStaff: null,

    setStore: (storeId) => set({ selectedStore: storeId, selectedStaff: null }),
    setDate: (date) => set({ selectedDate: date, selectedTime: null }),
    setTime: (time) => set({ selectedTime: time }),
    setType: (type) => set({ selectedType: type }),
    setStaff: (staffId) => set({ selectedStaff: staffId }),

    reset: () => set({
      selectedStore: null,
      selectedDate: null,
      selectedTime: null,
      selectedType: null,
      selectedStaff: null,
    }),

    getAvailableSlots: () => [], // Implemented in component with API call
  }))
);

// ============================================
// Filter Store (for product listing)
// ============================================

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

const defaultFilters: Omit<FilterState, 'setCategory' | 'setCollection' | 'toggleMetal' | 'togglePurity' | 'toggleGemstone' | 'setPriceRange' | 'setWeightRange' | 'toggleOccasion' | 'toggleGender' | 'setSortBy' | 'toggleInStock' | 'toggleOnSale' | 'clearFilters' | 'hasActiveFilters' | 'getActiveFilterCount'> = {
  category: null,
  collection: null,
  metals: [],
  purities: [],
  gemstones: [],
  priceRange: [0, 1000000],
  weightRange: [0, 1000],
  occasions: [],
  genders: [],
  sortBy: 'newest',
  inStockOnly: false,
  onSaleOnly: false,
};

export const useFilterStore = create<FilterState>()(
  immer((set, get) => ({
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
  }))
);