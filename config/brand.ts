/**
 * AURELIA JEWELS - Brand Configuration
 * Single source of truth for all brand-related configuration
 */

export const brandConfig = {
  // Basic brand info
  name: 'AURELIA JEWELS',
  tagline: 'Timeless Elegance, Crafted Forever',
  shortName: 'AURELIA',
  
  // Legal
  legalName: 'Aurelia Jewels Private Limited',
  gstin: '27AAACA1234A1Z5',
  cin: 'U36910MH2020PTC123456',
  
  // Contact
  contact: {
    email: 'hello@aureliajewels.com',
    supportEmail: 'support@aureliajewels.com',
    salesEmail: 'sales@aureliajewels.com',
    phone: '+91 22 6789 0123',
    whatsapp: '+91 98765 43210',
    address: {
      line1: 'Ground Floor, Luxuria Mall',
      line2: 'Bandra Kurla Complex',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400051',
      country: 'India',
    },
  },
  
  // Social
  social: {
    instagram: 'https://instagram.com/aureliajewels',
    facebook: 'https://facebook.com/aureliajewels',
    twitter: 'https://twitter.com/aureliajewels',
    youtube: 'https://youtube.com/@aureliajewels',
    pinterest: 'https://pinterest.com/aureliajewels',
    linkedin: 'https://linkedin.com/company/aureliajewels',
  },
  
  // SEO
  seo: {
    defaultTitle: 'AURELIA JEWELS | Timeless Elegance, Crafted Forever',
    titleTemplate: '%s | AURELIA JEWELS',
    defaultDescription: 'Discover exquisite diamond, gold, and gemstone jewellery. Handcrafted with precision. Free shipping, easy returns, lifetime warranty.',
    keywords: ['jewellery', 'diamond', 'gold', 'bridal', 'engagement rings', 'gemstones', 'luxury', 'handcrafted'],
    ogImage: '/images/og-default.jpg',
    twitterHandle: '@aureliajewels',
  },
  
  // Currency & Localization
  currency: {
    primary: 'INR',
    supported: ['INR', 'USD', 'EUR', 'GBP'],
    symbols: {
      INR: '₹',
      USD: '$',
      EUR: '€',
      GBP: '£',
    },
    exchangeRates: {
      INR: 1,
      USD: 0.012,
      EUR: 0.011,
      GBP: 0.0095,
    },
    formatOptions: {
      INR: { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 },
      USD: { style: 'currency', currency: 'USD', minimumFractionDigits: 2 },
      EUR: { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 },
      GBP: { style: 'currency', currency: 'GBP', minimumFractionDigits: 2 },
    },
  },
  
  languages: {
    default: 'en',
    supported: [
      { code: 'en', name: 'English', nativeName: 'English', rtl: false, flag: '🇬🇧' },
      { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', rtl: false, flag: '🇮🇳' },
      { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', rtl: false, flag: '🇮🇳' },
    ],
  },
  
  // Design System
  design: {
    colors: {
      // Primary - Champagne Gold
      primary: {
        50: '#FFFDF5',
        100: '#FFF8E0',
        200: '#FFF0B8',
        300: '#FFE580',
        400: '#FFD84D',
        500: '#F3E2A9',
        600: '#C9A24B',
        700: '#A07F38',
        800: '#7A5F2B',
        900: '#5C451F',
        950: '#33240F',
      },
      // Secondary - Emerald
      emerald: {
        50: '#F0F9F4',
        100: '#DCEFE0',
        200: '#BADFC2',
        300: '#8CC99A',
        400: '#5AB070',
        500: '#35934F',
        600: '#1E7A3D',
        700: '#0F3D2E',
        800: '#0A2B20',
        900: '#061D15',
        950: '#030F0A',
      },
      // Accent - Rose Gold
      rose: {
        50: '#FFF5F6',
        100: '#FFE0E3',
        200: '#FFC1C8',
        300: '#FF94A1',
        400: '#FF5E72',
        500: '#EB3E55',
        600: '#C92A3E',
        700: '#A01F31',
        800: '#7E1B2A',
        900: '#631924',
        950: '#370A12',
      },
      // Neutral - Onyx
      onyx: {
        50: '#F2F2F3',
        100: '#E5E5E7',
        200: '#CCCCD0',
        300: '#A8A9B3',
        400: '#80818E',
        500: '#5C5D6E',
        600: '#424352',
        700: '#2D2E3D',
        800: '#1A1B28',
        900: '#0B0B0D',
        950: '#060607',
      },
      // Neutral - Ivory
      ivory: {
        50: '#FAF7F2',
        100: '#F5F0E8',
        200: '#EBE2D1',
        300: '#DECEB3',
        400: '#D0B78E',
        500: '#C29E6B',
        600: '#B08454',
        700: '#946944',
        800: '#79553C',
        900: '#634633',
        950: '#342317',
      },
      // Semantic
      semantic: {
        success: '#0F3D2E',
        warning: '#C9A24B',
        error: '#C92A3E',
        info: '#1E7A3D',
      },
    },
    
    typography: {
      fontFamilies: {
        display: 'var(--font-cormorant), Georgia, serif',
        heading: 'var(--font-playfair), Georgia, serif',
        body: 'var(--font-inter), system-ui, sans-serif',
        mono: 'var(--font-jetbrains), monospace',
      },
      fontWeights: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
    },
    
    spacing: {
      base: 8,
      scale: [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160, 192, 224, 256],
    },
    
    borderRadius: {
      none: 0,
      sm: 4,
      md: 8,
      lg: 12,
      xl: 16,
      '2xl': 24,
      full: 9999,
    },
    
    shadows: {
      elevation1: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      elevation2: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
      elevation3: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
      elevation4: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
      elevation5: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
      goldGlow: '0 0 30px -5px hsl(43 74% 55% / 0.4), 0 0 60px -15px hsl(43 74% 55% / 0.2)',
      innerGlow: 'inset 0 0 30px hsl(43 74% 55% / 0.1)',
    },
    
    transitions: {
      fast: '150ms ease-out',
      normal: '300ms ease-out',
      slow: '500ms ease-out',
      spring: 'cubic-bezier(0.16, 1, 0.3, 1)',
      expoOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
      expoIn: 'cubic-bezier(0.7, 0, 0.84, 0)',
      expoInOut: 'cubic-bezier(0.87, 0, 0.13, 1)',
    },
    
    breakpoints: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      '2xl': 1536,
      '3xl': 1920,
      '4xl': 2560,
    },
  },
  
  // Business Configuration
  business: {
    // Gold & Pricing
    gold: {
      defaultPurity: '22K',
      supportedPurities: ['24K', '22K', '18K', '14K'] as const,
      makingChargesPerGram: 500, // INR
      wastagePercentage: 0, // Included in making charges
      gstRate: 3, // Percentage
      hallmarkRequired: true,
      bisLicenseNumber: 'BIS/JWL/12345',
    },
    
    // Silver
    silver: {
      defaultPurity: '925',
      supportedPurities: ['999', '925', '900'] as const,
      makingChargesPerGram: 150,
      gstRate: 3,
    },
    
    // Diamond
    diamond: {
      certificationBodies: ['GIA', 'IGI', 'HRD', 'AGS'] as const,
      defaultCertification: 'GIA',
      cutGrades: ['EXCELLENT', 'VERY_GOOD', 'GOOD', 'FAIR', 'POOR'] as const,
      colorGrades: ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'] as const,
      clarityGrades: ['FL', 'IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1', 'SI2', 'I1', 'I2', 'I3'] as const,
    },
    
    // Shipping
    shipping: {
      freeThreshold: 50000, // INR
      baseRate: 500, // INR
      expressRate: 1500,
      internationalBaseRate: 5000,
      codFee: 200,
      estimatedDays: {
        standard: { min: 3, max: 7 },
        express: { min: 1, max: 3 },
        international: { min: 7, max: 21 },
      },
      restrictedPincodes: [] as string[],
    },
    
    // Returns & Exchange
    returns: {
      windowDays: 30,
      exchangeWindowDays: 15,
      conditions: [
        'Original packaging and certificates must be included',
        'Jewellery must be unworn and in original condition',
        'Customised/engraved items cannot be returned',
        'Gold coins and bullion are non-returnable',
      ],
      refundMethods: ['ORIGINAL_PAYMENT', 'STORE_CREDIT', 'EXCHANGE'],
      restockingFee: 0,
    },
    
    // Warranty
    warranty: {
      lifetime: true,
      covers: [
        'Manufacturing defects',
        'Stone tightening (first time free)',
        'Polishing and cleaning (annual free)',
        'Rhodium plating for white gold (first time free)',
      ],
      excludes: [
        'Accidental damage',
        'Loss of stones due to wear',
        'Resizing beyond ±2 sizes',
        'Damage from chemicals or improper care',
      ],
    },
    
    // Loyalty
    loyalty: {
      pointsPerRupee: 1,
      redemptionRate: 100, // 100 points = ₹1
      tiers: [
        { name: 'BRONZE', minPoints: 0, benefits: ['Birthday bonus 500 pts', 'Early access to sales'] },
        { name: 'SILVER', minPoints: 1000, benefits: ['Free express shipping', 'Birthday bonus 1000 pts', 'Dedicated support'] },
        { name: 'GOLD', minPoints: 5000, benefits: ['Free international shipping', 'Birthday bonus 2500 pts', 'Exclusive previews', 'Annual jewellery check-up'] },
        { name: 'PLATINUM', minPoints: 20000, benefits: ['Personal stylist', 'Birthday bonus 5000 pts', 'VIP event invites', 'Free customization'] },
        { name: 'DIAMOND', minPoints: 50000, benefits: ['Concierge service', 'Birthday bonus 10000 pts', 'Private viewing room', 'Heirloom redesign consultation'] },
      ],
      expiryMonths: 24,
    },
    
    // Appointments
    appointments: {
      slotDuration: 60, // minutes
      advanceBookingDays: 60,
      cancellationWindowHours: 24,
      reminderHoursBefore: [24, 2],
      types: [
        { id: 'CONSULTATION', name: 'Jewellery Consultation', duration: 60, requiresDeposit: false },
        { id: 'DESIGN', name: 'Custom Design Session', duration: 90, requiresDeposit: true, depositAmount: 5000 },
        { id: 'REPAIR', name: 'Repair Assessment', duration: 30, requiresDeposit: false },
        { id: 'GOLD_TESTING', name: 'Gold Purity Testing', duration: 30, requiresDeposit: false },
        { id: 'APPRAISAL', name: 'Jewellery Appraisal', duration: 60, requiresDeposit: true, depositAmount: 2000 },
        { id: 'VIDEO_CALL', name: 'Video Consultation', duration: 45, requiresDeposit: false },
      ],
    },
    
    // Payment
    payment: {
      codLimit: 50000, // Max COD amount
      emiMinAmount: 10000,
      emiTenures: [3, 6, 9, 12, 18, 24],
      goldSavingsMinMonthly: 2000,
      oldGoldExchangeMinPurity: '18K',
    },
    
    // Inventory
    inventory: {
      lowStockThreshold: 5,
      reservedStockTTLMinutes: 30,
      backorderEnabled: false,
      showStockCount: true,
      showStockCountThreshold: 10,
    },
  },
  
  // Features
  features: {
    enable3DShowroom: true,
    enableFloorPlan: true,
    enableARTryOn: true,
    enableVideoConsultation: true,
    enableGoldSavings: true,
    enableOldGoldExchange: true,
    enableLoyaltyProgram: true,
    enableWishlist: true,
    enableCompare: true,
    enableGiftWrap: true,
    enableEngraving: true,
    enableSizeGuide: true,
    enableRingSizer: true,
    enablePincodeCheck: true,
    enableBlog: true,
    enableReviews: true,
    enableQA: true,
    enablePWA: true,
    enableAnalytics: true,
    enableChat: false,
    enableWhatsApp: true,
  },
  
  // Assets
  assets: {
    logo: {
      light: '/images/logo-light.svg',
      dark: '/images/logo-dark.svg',
      icon: '/images/logo-icon.svg',
      favicon: '/favicon.ico',
    },
    ogImage: '/images/og-default.jpg',
    placeholder: {
      product: '/images/placeholder-product.jpg',
      category: '/images/placeholder-category.jpg',
      collection: '/images/placeholder-collection.jpg',
      avatar: '/images/placeholder-avatar.jpg',
    },
    hdri: {
      studio: '/hdris/studio.hdr',
      outdoor: '/hdris/outdoor.hdr',
      showroom: '/hdris/showroom.hdr',
    },
  },
  
  // API
  api: {
    version: 'v1',
    prefix: '/api',
    timeout: 30000,
    rateLimit: {
      windowMs: 60000,
      maxRequests: 100,
    },
  },
} as const;

// Type exports
export type BrandConfig = typeof brandConfig;
export type SupportedCurrency = typeof brandConfig.currency.supported[number];
export type SupportedLanguage = typeof brandConfig.languages.supported[number]['code'];
export type GoldPurity = typeof brandConfig.business.gold.supportedPurities[number];
export type SilverPurity = typeof brandConfig.business.silver.supportedPurities[number];
export type AppointmentType = typeof brandConfig.business.appointments.types[number]['id'];

// Helper functions
export function formatPrice(amount: number, currency: SupportedCurrency = 'INR'): string {
  const options = brandConfig.currency.formatOptions[currency] || brandConfig.currency.formatOptions.INR;
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', options).format(amount);
}

export function getCurrencySymbol(currency: SupportedCurrency): string {
  return brandConfig.currency.symbols[currency] || '₹';
}

export function convertCurrency(amount: number, from: SupportedCurrency, to: SupportedCurrency): number {
  const fromRate = brandConfig.currency.exchangeRates[from];
  const toRate = brandConfig.currency.exchangeRates[to];
  return (amount / fromRate) * toRate;
}

export function getLoyaltyTier(points: number): typeof brandConfig.business.loyalty.tiers[number] {
  const tiers = [...brandConfig.business.loyalty.tiers].reverse();
  return tiers.find(tier => points >= tier.minPoints) || brandConfig.business.loyalty.tiers[0];
}

export function calculateGoldPrice(weightGrams: number, purity: GoldPurity, ratePerGram: number, makingChargesPerGram: number = brandConfig.business.gold.makingChargesPerGram): {
  goldValue: number;
  makingCharges: number;
  gst: number;
  total: number;
} {
  const purityMultiplier = { '24K': 1, '22K': 0.916, '18K': 0.75, '14K': 0.585 }[purity];
  const goldValue = weightGrams * purityMultiplier * ratePerGram;
  const makingCharges = weightGrams * makingChargesPerGram;
  const subtotal = goldValue + makingCharges;
  const gst = subtotal * (brandConfig.business.gold.gstRate / 100);
  const total = subtotal + gst;
  
  return {
    goldValue: Math.round(goldValue * 100) / 100,
    makingCharges: Math.round(makingCharges * 100) / 100,
    gst: Math.round(gst * 100) / 100,
    total: Math.round(total * 100) / 100,
  };
}

export default brandConfig;