import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

// Mock next-auth
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    data: null,
    status: 'unauthenticated',
  }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

// Mock next-themes
vi.mock('next-themes', () => ({
  useTheme: () => ({
    theme: 'light',
    setTheme: vi.fn(),
    resolvedTheme: 'light',
  }),
}));

// Mock zustand stores
vi.mock('@/store', () => ({
  useCartStore: () => ({
    items: [],
    isOpen: false,
    addItem: vi.fn(),
    removeItem: vi.fn(),
    updateQuantity: vi.fn(),
    clearCart: vi.fn(),
    toggleCart: vi.fn(),
    getTotalItems: () => 0,
    getSubtotal: () => 0,
  }),
  useWishlistStore: () => ({
    items: [],
    isOpen: false,
    addItem: vi.fn(),
    removeItem: vi.fn(),
    toggleWishlist: vi.fn(),
    isInWishlist: () => false,
  }),
  useUIStore: () => ({
    isLoading: false,
    sidebarOpen: false,
    mobileMenuOpen: false,
    searchOpen: false,
    cartDrawerOpen: false,
    wishlistDrawerOpen: false,
    toastQueue: [],
    modalStack: [],
    reducedMotion: false,
    deviceTier: 'high',
    setLoading: vi.fn(),
    toggleSidebar: vi.fn(),
    toggleMobileMenu: vi.fn(),
    openSearch: vi.fn(),
    closeSearch: vi.fn(),
    toggleCartDrawer: vi.fn(),
    openCartDrawer: vi.fn(),
    closeCartDrawer: vi.fn(),
    toggleWishlistDrawer: vi.fn(),
    openWishlistDrawer: vi.fn(),
    closeWishlistDrawer: vi.fn(),
    addToast: vi.fn(),
    removeToast: vi.fn(),
    pushModal: vi.fn(),
    popModal: vi.fn(),
    setReducedMotion: vi.fn(),
    setDeviceTier: vi.fn(),
  }),
  useAuthStore: () => ({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    setUser: vi.fn(),
    setLoading: vi.fn(),
    logout: vi.fn(),
    updateUser: vi.fn(),
  }),
  useShowroomStore: () => ({
    camera: {
      position: [0, 2.5, 15],
      target: [0, 1.5, 0],
      mode: 'first-person',
      isTransitioning: false,
    },
    floorPlan: {
      currentFloor: 0,
      zoom: 1,
      pan: { x: 0, y: 0 },
      selectedZone: undefined,
      hoveredZone: undefined,
      isDragging: false,
      dragStart: undefined,
    },
    zones: [],
    hotspots: [],
    setCameraPosition: vi.fn(),
    setCameraTarget: vi.fn(),
    setCameraZone: vi.fn(),
    setCameraMode: vi.fn(),
    setTransitioning: vi.fn(),
    flyToZone: vi.fn(),
    syncFromFloorPlan: vi.fn(),
    syncToFloorPlan: vi.fn(),
    setFloor: vi.fn(),
    setFloorPlanZoom: vi.fn(),
    setFloorPlanPan: vi.fn(),
    setSelectedZone: vi.fn(),
    setHoveredZone: vi.fn(),
    setDragging: vi.fn(),
    registerZones: vi.fn(),
    registerHotspots: vi.fn(),
  }),
  useProductViewerStore: () => ({
    currentModel: null,
    currentMaterial: 'yellow',
    currentStone: undefined,
    autoRotate: true,
    showWireframe: false,
    showEnvironment: true,
    cameraPosition: [0, 0, 3],
    setModel: vi.fn(),
    setMaterial: vi.fn(),
    setStone: vi.fn(),
    toggleAutoRotate: vi.fn(),
    toggleWireframe: vi.fn(),
    toggleEnvironment: vi.fn(),
    setCameraPosition: vi.fn(),
    reset: vi.fn(),
  }),
  useNotificationsStore: () => ({
    notifications: [],
    unreadCount: 0,
    setNotifications: vi.fn(),
    addNotification: vi.fn(),
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
    removeNotification: vi.fn(),
    clearAll: vi.fn(),
  }),
  useGoldRateStore: () => ({
    rates: {},
    isLoading: false,
    lastUpdated: null,
    setRates: vi.fn(),
    updateRate: vi.fn(),
    setLoading: vi.fn(),
    getRate: vi.fn(() => null),
    getCurrentGoldPrice: vi.fn(() => 0),
    getCurrentSilverPrice: vi.fn(() => 0),
  }),
  useSearchStore: () => ({
    query: '',
    suggestions: [],
    recentSearches: [],
    isOpen: false,
    setQuery: vi.fn(),
    setSuggestions: vi.fn(),
    addRecentSearch: vi.fn(),
    clearRecentSearches: vi.fn(),
    openSearch: vi.fn(),
    closeSearch: vi.fn(),
    clear: vi.fn(),
  }),
  useCompareStore: () => ({
    productIds: [],
    maxItems: 4,
    addProduct: vi.fn(),
    removeProduct: vi.fn(),
    clearCompare: vi.fn(),
    isInCompare: vi.fn(() => false),
    canAdd: vi.fn(() => true),
  }),
  useAppointmentStore: () => ({
    selectedStore: null,
    selectedDate: null,
    selectedTime: null,
    selectedType: null,
    selectedStaff: null,
    setStore: vi.fn(),
    setDate: vi.fn(),
    setTime: vi.fn(),
    setType: vi.fn(),
    setStaff: vi.fn(),
    reset: vi.fn(),
    getAvailableSlots: vi.fn(() => []),
  }),
  useFilterStore: () => ({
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
    setCategory: vi.fn(),
    setCollection: vi.fn(),
    toggleMetal: vi.fn(),
    togglePurity: vi.fn(),
    toggleGemstone: vi.fn(),
    setPriceRange: vi.fn(),
    setWeightRange: vi.fn(),
    toggleOccasion: vi.fn(),
    toggleGender: vi.fn(),
    setSortBy: vi.fn(),
    toggleInStock: vi.fn(),
    toggleOnSale: vi.fn(),
    clearFilters: vi.fn(),
    hasActiveFilters: vi.fn(() => false),
    getActiveFilterCount: vi.fn(() => 0),
  }),
  useLoyaltyStore: () => ({
    pointsBalance: 0,
    tier: 'BRONZE',
    tierProgress: 0,
    lifetimePoints: 0,
  }),
  useGoldRateStore: () => ({
    rates: {},
    isLoading: false,
    lastUpdated: null,
    setRates: vi.fn(),
    updateRate: vi.fn(),
    setLoading: vi.fn(),
    getRate: vi.fn(() => null),
    getCurrentGoldPrice: vi.fn(() => 0),
    getCurrentSilverPrice: vi.fn(() => 0),
  }),
  useNotificationsStore: () => ({
    notifications: [],
    unreadCount: 0,
    setNotifications: vi.fn(),
    addNotification: vi.fn(),
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
    removeNotification: vi.fn(),
    clearAll: vi.fn(),
  }),
  useShowroomStore: () => ({
    camera: {
      position: [0, 2.5, 15],
      target: [0, 1.5, 0],
      mode: 'first-person',
      isTransitioning: false,
    },
    floorPlan: {
      currentFloor: 0,
      zoom: 1,
      pan: { x: 0, y: 0 },
      selectedZone: undefined,
      hoveredZone: undefined,
      isDragging: false,
      dragStart: undefined,
    },
    zones: [],
    hotspots: [],
    setCameraPosition: vi.fn(),
    setCameraTarget: vi.fn(),
    setCameraZone: vi.fn(),
    setCameraMode: vi.fn(),
    setTransitioning: vi.fn(),
    flyToZone: vi.fn(),
    syncFromFloorPlan: vi.fn(),
    syncToFloorPlan: vi.fn(),
    setFloor: vi.fn(),
    setFloorPlanZoom: vi.fn(),
    setFloorPlanPan: vi.fn(),
    setSelectedZone: vi.fn(),
    setHoveredZone: vi.fn(),
    setDragging: vi.fn(),
    registerZones: vi.fn(),
    registerHotspots: vi.fn(),
  }),
  useProductViewerStore: () => ({
    currentModel: null,
    currentMaterial: 'yellow',
    currentStone: undefined,
    autoRotate: true,
    showWireframe: false,
    showEnvironment: true,
    cameraPosition: [0, 0, 3],
    setModel: vi.fn(),
    setMaterial: vi.fn(),
    setStone: vi.fn(),
    toggleAutoRotate: vi.fn(),
    toggleWireframe: vi.fn(),
    toggleEnvironment: vi.fn(),
    setCameraPosition: vi.fn(),
    reset: vi.fn(),
  }),
}));

// Mock @react-three/fiber
vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }) => <div data-testid="canvas">{children}</div>,
  useFrame: vi.fn(),
  useThree: () => ({
    camera: { position: [0, 0, 5] },
    scene: {},
    gl: { setAnimationLoop: vi.fn() },
  }),
  useLoader: vi.fn(),
}));

// Mock @react-three/drei
vi.mock('@react-three/drei', () => ({
  Environment: ({ children }) => <div data-testid="environment">{children}</div>,
  OrbitControls: ({ children }) => <div data-testid="orbit-controls">{children}</div>,
  Html: ({ children }) => <div data-testid="html">{children}</div>,
  useGLTF: () => ({ scene: {}, animations: [] }),
  useTexture: () => ({ current: {} }),
  Stage: ({ children }) => <div data-testid="stage">{children}</div>,
  ContactShadows: () => <div data-testid="contact-shadows" />,
  Effects: ({ children }) => <div data-testid="effects">{children}</div>,
  Bloom: () => <div data-testid="bloom" />,
  Vignette: () => <div data-testid="vignette" />,
  DepthOfField: () => <div data-testid="depth-of-field" />,
}));

// Mock animejs
vi.mock('animejs', () => ({
  animate: vi.fn(() => ({
    finished: Promise.resolve(),
    pause: vi.fn(),
    play: vi.fn(),
    restart: vi.fn(),
    reverse: vi.fn(),
    seek: vi.fn(),
    finish: vi.fn(),
    cancel: vi.fn(),
  })),
  createTimeline: vi.fn(() => ({
    add: vi.fn().mockReturnThis(),
    play: vi.fn(),
    pause: vi.fn(),
    reverse: vi.fn(),
    finished: Promise.resolve(),
  })),
  stagger: vi.fn((value, options) => ({ value, options })),
  utils: {
    random: vi.fn((min, max) => min + Math.random() * (max - min)),
    choose: vi.fn((arr) => arr[Math.floor(Math.random() * arr.length)]),
    clamp: vi.fn((val, min, max) => Math.max(min, Math.min(max, val))),
    map: vi.fn((val, inMin, inMax, outMin, outMax) => 
      ((val - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin
    ),
    wrap: vi.fn((val, min, max) => ((val - min) % (max - min)) + min),
  },
  createScope: vi.fn(() => ({
    revert: vi.fn(),
    animations: [],
    timelines: [],
  })),
}));

// Mock three.js
vi.mock('three', () => ({
  Vector3: vi.fn().mockImplementation((x = 0, y = 0, z = 0) => ({ x, y, z })),
  Euler: vi.fn().mockImplementation((x = 0, y = 0, z = 0) => ({ x, y, z })),
  Color: vi.fn().mockImplementation((color) => ({ r: 1, g: 1, b: 1 })),
  MeshStandardMaterial: vi.fn(),
  MeshPhysicalMaterial: vi.fn(),
  BoxGeometry: vi.fn(),
  SphereGeometry: vi.fn(),
  CylinderGeometry: vi.fn(),
  Group: vi.fn().mockImplementation(() => ({
    add: vi.fn(),
    remove: vi.fn(),
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children: [],
    traverse: vi.fn(),
  })),
  Clock: vi.fn().mockImplementation(() => ({
    getDelta: vi.fn(() => 1/60),
    getElapsedTime: vi.fn(() => Date.now() / 1000),
  })),
  AnimationMixer: vi.fn().mockImplementation(() => ({
    update: vi.fn(),
    clipAction: vi.fn().mockReturnValue({ play: vi.fn(), stop: vi.fn() }),
  }),
  ACESFilmicToneMapping: 'ACESFilmicToneMapping',
  sRGBColorSpace: 'sRGBColorSpace',
  DoubleSide: 'DoubleSide',
  AdditiveBlending: 'AdditiveBlending',
}));

// Mock @react-three/drei
vi.mock('@react-three/drei', () => ({
  Environment: ({ children }) => <div data-testid="environment">{children}</div>,
  OrbitControls: ({ children }) => <div data-testid="orbit-controls">{children}</div>,
  Html: ({ children }) => <div data-testid="html">{children}</div>,
  useGLTF: () => ({ scene: {}, animations: [] }),
  useTexture: () => ({ current: {} }),
  Stage: ({ children }) => <div data-testid="stage">{children}</div>,
  ContactShadows: () => <div data-testid="contact-shadows" />,
  Effects: ({ children }) => <div data-testid="effects">{children}</div>,
  Bloom: () => <div data-testid="bloom" />,
  Vignette: () => <div data-testid="vignette" />,
  DepthOfField: () => <div data-testid="depth-of-field" />,
  Stage: ({ children }) => <div data-testid="stage">{children}</div>,
  PerspectiveCamera: ({ children }) => <div data-testid="perspective-camera">{children}</div>,
}));

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
    span: ({ children, ...props }) => <span {...props}>{children}</span>,
    button: ({ children, ...props }) => <button {...props}>{children}</button>,
  },
  AnimatePresence: ({ children }) => <div data-testid="animate-presence">{children}</div>,
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
  },
}));

// Mock next-auth/react
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    data: null,
    status: 'unauthenticated',
  }),
  signIn: vi.fn(),
  signOut: vi.fn(),
  getSession: vi.fn(),
}));

// Mock next-themes
vi.mock('next-themes', () => ({
  useTheme: () => ({
    theme: 'light',
    setTheme: vi.fn(),
    resolvedTheme: 'light',
  }),
  ThemeProvider: ({ children }) => <div data-testid="theme-provider">{children}</div>,
}));

// Mock zustand
vi.mock('zustand', () => ({
  create: vi.fn((fn) => {
    let state = fn((fn) => {}, () => {});
    return {
      getState: () => state,
      setState: vi.fn((fn) => { state = typeof fn === 'function' ? fn(state) : fn; }),
      subscribe: vi.fn(),
      destroy: vi.fn(),
    };
  }),
}));

// Mock react-hook-form
vi.mock('react-hook-form', () => ({
  useForm: () => ({
    register: vi.fn(),
    handleSubmit: vi.fn((fn) => vi.fn(async (e) => { e.preventDefault(); await fn({}); })),
    watch: vi.fn(() => ({})),
    setValue: vi.fn(),
    reset: vi.fn(),
    formState: { errors: {}, isSubmitting: false },
    control: {},
    watch: vi.fn(() => undefined),
    setError: vi.fn(),
    clearErrors: vi.fn(),
    trigger: vi.fn(),
    setFocus: vi.fn(),
  }),
  useFormContext: () => ({
    register: vi.fn(),
    watch: vi.fn(() => ({})),
    setValue: vi.fn(),
  }),
  useFieldArray: () => ({
    fields: [],
    append: vi.fn(),
    remove: vi.fn(),
    move: vi.fn(),
    swap: vi.fn(),
    prepend: vi.fn(),
  }),
}));

// Mock @hookform/resolvers/zod
vi.mock('@hookform/resolvers/zod', () => ({
  zodResolver: vi.fn(() => (values) => ({ values, errors: {} })),
}));

// Mock zod
vi.mock('zod', () => ({
  z: {
    object: vi.fn(() => ({
      shape: {},
      parse: vi.fn((data) => data),
      safeParse: vi.fn((data) => ({ success: true, data })),
      shape: {},
      required: vi.fn(),
      optional: vi.fn(),
      string: vi.fn(() => ({
        min: vi.fn().mockReturnThis(),
        max: vi.fn().mockReturnThis(),
        email: vi.fn().mockReturnThis(),
        regex: vi.fn().mockReturnThis(),
        url: vi.fn().mockReturnThis(),
        min: vi.fn().mockReturnThis(),
        max: vi.fn().mockReturnThis(),
        optional: vi.fn().mockReturnThis(),
        nullable: vi.fn().mockReturnThis(),
        transform: vi.fn().mockReturnThis(),
        parse: vi.fn((v) => v),
        safeParse: vi.fn((v) => ({ success: true, data: v })),
      }),
      string: vi.fn(() => ({
        min: vi.fn().mockReturnThis(),
        max: vi.fn().mockReturnThis(),
        email: vi.fn().mockReturnThis(),
        regex: vi.fn().mockReturnThis(),
        url: vi.fn().mockReturnThis(),
        min: vi.fn().mockReturnThis(),
        max: vi.fn().mockReturnThis(),
        optional: vi.fn().mockReturnThis(),
        nullable: vi.fn().mockReturnThis(),
        transform: vi.fn().mockReturnThis(),
        parse: vi.fn((v) => v),
        safeParse: vi.fn((v) => ({ success: true, data: v })),
      }),
      number: vi.fn(() => ({
        min: vi.fn().mockReturnThis(),
        max: vi.fn().mockReturnThis(),
        positive: vi.fn().mockReturnThis(),
        int: vi.fn().mockReturnThis(),
        optional: vi.fn().mockReturnThis(),
      }),
      boolean: vi.fn(() => ({
        optional: vi.fn().mockReturnThis(),
      }),
      array: vi.fn(() => ({
        min: vi.fn().mockReturnThis(),
        max: vi.fn().mockReturnThis(),
        optional: vi.fn().mockReturnThis(),
      }),
      enum: vi.fn(() => ({
        optional: vi.fn().mockReturnThis(),
      }),
      enum: vi.fn(() => ({
        optional: vi.fn().mockReturnThis(),
      }),
      union: vi.fn(() => ({
        optional: vi.fn().mockReturnThis(),
      }),
      object: vi.fn(() => ({
        shape: {},
        parse: vi.fn((data) => data),
        safeParse: vi.fn((data) => ({ success: true, data })),
      }),
      coerce: {
        number: vi.fn(() => ({
          min: vi.fn().mockReturnThis(),
          max: vi.fn().mockReturnThis(),
          int: vi.fn().mockReturnThis(),
          positive: vi.fn().mockReturnThis(),
        }),
        string: vi.fn(() => ({
          optional: vi.fn().mockReturnThis(),
        }),
        boolean: vi.fn(() => ({
          optional: vi.fn().mockReturnThis(),
        }),
      }),
      object: vi.fn(() => ({
        shape: {},
        parse: vi.fn((data) => data),
        safeParse: vi.fn((data) => ({ success: true, data })),
      }),
    },
  };
});

// Global test utilities
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

window.matchMedia = vi.fn().mockImplementation((query) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
}));

// Suppress console.error in tests
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is no longer supported')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});

// Cleanup after each test
afterEach(() => {
  vi.clearAllMocks();
});