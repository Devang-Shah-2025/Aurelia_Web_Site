/**
 * AURELIA JEWELS - Type Definitions
 * Centralized type definitions for the entire application
 */

// ============================================
// Base Types
// ============================================

export type UUID = string & { readonly __brand: unique symbol };

export type Timestamp = string & { readonly __brand: unique symbol };

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type LanguageCode = 'en' | 'hi' | 'gu';

export type UserRole = 'CUSTOMER' | 'STAFF' | 'ADMIN' | 'SUPER_ADMIN';

export type OrderStatus = 
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export type PaymentStatus = 
  | 'PENDING'
  | 'AUTHORIZED'
  | 'CAPTURED'
  | 'FAILED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED'
  | 'VOIDED';

export type PaymentProvider = 
  | 'RAZORPAY'
  | 'STRIPE'
  | 'COD'
  | 'BANK_TRANSFER'
  | 'EMI'
  | 'GOLD_SAVINGS'
  | 'OLD_GOLD_EXCHANGE';

export type AppointmentStatus = 
  | 'SCHEDULED'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW'
  | 'RESCHEDULED';

export type AppointmentType = 
  | 'CONSULTATION'
  | 'DESIGN'
  | 'REPAIR'
  | 'GOLD_TESTING'
  | 'APPRAISAL'
  | 'VIDEO_CALL';

export type CustomRequestStatus = 
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'QUOTED'
  | 'APPROVED'
  | 'IN_PRODUCTION'
  | 'READY'
  | 'DELIVERED'
  | 'CANCELLED';

export type NotificationType = 
  | 'ORDER_PLACED'
  | 'ORDER_CONFIRMED'
  | 'ORDER_SHIPPED'
  | 'ORDER_DELIVERED'
  | 'ORDER_CANCELLED'
  | 'PAYMENT_SUCCESS'
  | 'PAYMENT_FAILED'
  | 'APPOINTMENT_BOOKED'
  | 'APPOINTMENT_REMINDER'
  | 'APPOINTMENT_CANCELLED'
  | 'CUSTOM_REQUEST_UPDATE'
  | 'REVIEW_REQUEST'
  | 'BACK_IN_STOCK'
  | 'PRICE_DROP'
  | 'GOLD_RATE_ALERT'
  | 'LOYALTY_POINTS'
  | 'PROMOTIONAL'
  | 'SYSTEM';

export type GoldRateSource = 
  | 'MANUAL'
  | 'API_BULLION'
  | 'API_IBJA'
  | 'API_MCX'
  | 'API_LBMA';

// ============================================
// User & Auth
// ============================================

export interface User {
  id: string;
  email: string;
  emailVerified?: Date | string;
  name?: string;
  phone?: string;
  phoneVerified?: Date | string;
  image?: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Session {
  user: User;
  expires: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface Address {
  id: string;
  userId: string;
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
  createdAt: Date | string;
  updatedAt: Date | string;
}

// ============================================
// Product Catalog
// ============================================

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
  parentId?: string;
  level: number;
  sortOrder: number;
  isActive: boolean;
  seoTitle?: string;
  seoDesc?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  children?: Category[];
  parent?: Category;
  _count?: { products: number };
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description?: string;
  shortDesc?: string;
  image?: string;
  bannerImage?: string;
  theme?: Record<string, unknown>;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  startDate?: Date | string;
  endDate?: Date | string;
  seoTitle?: string;
  seoDesc?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  _count?: { products: number };
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDesc?: string;
  description?: string;
  categoryId: string;
  collectionId?: string;
  basePrice: number;
  compareAtPrice?: number;
  costPrice?: number;
  currency: CurrencyCode;
  isActive: boolean;
  isFeatured: boolean;
  isNew: boolean;
  isBestseller: boolean;
  requiresSizing: boolean;
  maxPerOrder: number;
  minOrderQty: number;
  weightGrams?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
    unit: 'mm' | 'cm' | 'inch';
  };
  materials: string[];
  tags: string[];
  seoTitle?: string;
  seoDesc?: string;
  publishedAt?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  // Relations
  category?: Category;
  collection?: Collection;
  variants?: ProductVariant[];
  images?: ProductImage[];
  models3d?: Product3DModel[];
  gemstones?: ProductGemstone[];
  _count?: { reviews: number; wishlists: number };
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  name: string;
  metal: 'YELLOW_GOLD' | 'WHITE_GOLD' | 'ROSE_GOLD' | 'PLATINUM' | 'SILVER';
  purity: string;
  size?: string;
  stoneType?: string;
  stoneQuality?: string;
  stoneCarat?: number;
  weightGrams?: number;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  skuCode?: string;
  barcode?: string;
  stockQty: number;
  reservedQty: number;
  lowStockThreshold: number;
  isActive: boolean;
  isDefault: boolean;
  sortOrder: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  // Relations
  product?: Product;
  images?: ProductImage[];
  _count?: { cartItems: number; wishlistItems: number };
}

export interface ProductImage {
  id: string;
  productId: string;
  variantId?: string;
  url: string;
  alt?: string;
  type: 'MAIN' | 'GALLERY' | 'DETAIL' | 'LIFESTYLE' | 'CERTIFICATE' | 'MODEL_3D';
  sortOrder: number;
  width?: number;
  height?: number;
  isActive: boolean;
  createdAt: Date | string;
}

export interface Product3DModel {
  id: string;
  productId: string;
  variantId?: string;
  url: string;
  dracoUrl?: string;
  thumbnail?: string;
  filesize: number;
  format: 'glb' | 'gltf';
  lodLevel: number;
  isDefault: boolean;
  isActive: boolean;
  metadata?: {
    vertices: number;
    faces: number;
    textures: number;
    animations: string[];
    materials: string[];
  };
  createdAt: Date | string;
}

export interface Gemstone {
  id: string;
  name: string;
  slug: string;
  type: 'DIAMOND' | 'RUBY' | 'SAPPHIRE' | 'EMERALD' | 'PEARL' | 'OPAL' | 'TOPAZ' | 'AMETHYST' | 'AQUAMARINE' | 'GARNET' | 'PERIDOT' | 'CITRINE' | 'TOURMALINE' | 'TANZANITE' | 'OTHER';
  color?: string;
  clarity?: string;
  cut?: string;
  origin?: string;
  certification?: string;
  description?: string;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ProductGemstone {
  id: string;
  productId: string;
  variantId?: string;
  gemstoneId: string;
  caratWeight: number;
  count: number;
  settingType?: string;
  position?: string;
  certificate?: string;
  certificateUrl?: string;
  isPrimary: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  gemstone?: Gemstone;
}

// ============================================
// Commerce
// ============================================

export interface Cart {
  id: string;
  userId?: string;
  sessionId?: string;
  expiresAt: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
  items: CartItem[];
}

export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  variantId: string;
  quantity: number;
  price: number;
  metadata?: Record<string, unknown>;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  product?: Product;
  variant?: ProductVariant;
}

export interface Wishlist {
  id: string;
  userId: string;
  name: string;
  isPublic: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  items: WishlistItem[];
}

export interface WishlistItem {
  id: string;
  wishlistId: string;
  productId: string;
  variantId?: string;
  notifyMe: boolean;
  createdAt: Date | string;
  
  product?: Product;
  variant?: ProductVariant;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  guestEmail?: string;
  guestPhone?: string;
  status: OrderStatus;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  taxAmount: number;
  total: number;
  currency: CurrencyCode;
  exchangeRate?: number;
  notes?: string;
  internalNotes?: string;
  shippingAddress: AddressSnapshot;
  billingAddress: AddressSnapshot;
  shippingMethod?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  estimatedDelivery?: Date | string;
  deliveredAt?: Date | string;
  cancelledAt?: Date | string;
  cancellationReason?: string;
  refundedAmount: number;
  metadata?: Record<string, unknown>;
  idempotencyKey?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  // Relations
  user?: User;
  items: OrderItem[];
  payments: Payment[];
  statusHistory: OrderStatusHistory[];
  invoice?: Invoice;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  variantId: string;
  name: string;
  sku: string;
  metal: string;
  purity: string;
  size?: string;
  stoneType?: string;
  stoneCarat?: number;
  weightGrams?: number;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  makingCharges: number;
  gstAmount: number;
  discountAmount: number;
  metadata?: Record<string, unknown>;
  createdAt: Date | string;
  
  product?: Product;
  variant?: ProductVariant;
}

export interface OrderStatusHistory {
  id: string;
  orderId: string;
  status: OrderStatus;
  note?: string;
  changedBy?: string;
  createdAt: Date | string;
}

export interface Payment {
  id: string;
  orderId: string;
  provider: PaymentProvider;
  providerPaymentId: string;
  amount: number;
  currency: CurrencyCode;
  status: PaymentStatus;
  method?: string;
  providerResponse?: Record<string, unknown>;
  failureReason?: string;
  refundedAmount: number;
  refundedAt?: Date | string;
  capturedAt?: Date | string;
  metadata?: Record<string, unknown>;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  refunds?: Refund[];
}

export interface Refund {
  id: string;
  paymentId: string;
  amount: number;
  reason: string;
  status: 'PENDING' | 'PROCESSED' | 'FAILED';
  providerRefundId?: string;
  providerResponse?: Record<string, unknown>;
  processedAt?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Invoice {
  id: string;
  orderId: string;
  invoiceNumber: string;
  pdfUrl?: string;
  htmlContent?: string;
  generatedAt: Date | string;
  sentAt?: Date | string;
  downloadCount: number;
}

export interface Coupon {
  id: string;
  code: string;
  name: string;
  description?: string;
  type: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_SHIPPING' | 'GIFT';
  value: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usageCount: number;
  userUsageLimit: number;
  applicableProducts: string[];
  applicableCategories: string[];
  excludedProducts: string[];
  excludedCategories: string[];
  startsAt?: Date | string;
  endsAt?: Date | string;
  isActive: boolean;
  isStackable: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface AddressSnapshot {
  firstName: string;
  lastName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
  landmark?: string;
}

// ============================================
// Reviews
// ============================================

export interface Review {
  id: string;
  productId: string;
  userId: string;
  orderId?: string;
  variantId?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title?: string;
  content?: string;
  pros?: string;
  cons?: string;
  images: string[];
  videoUrl?: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  isFeatured: boolean;
  helpfulCount: number;
  unhelpfulCount: number;
  response?: string;
  respondedAt?: Date | string;
  respondedBy?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  user?: User;
  product?: Product;
  variant?: ProductVariant;
  helpfulVotes?: ReviewVote[];
}

export interface ReviewVote {
  id: string;
  reviewId: string;
  userId: string;
  isHelpful: boolean;
  createdAt: Date | string;
}

// ============================================
// Appointments
// ============================================

export interface Appointment {
  id: string;
  userId: string;
  storeId: string;
  type: AppointmentType;
  status: AppointmentStatus;
  scheduledAt: Date | string;
  durationMinutes: number;
  confirmedAt?: Date | string;
  startedAt?: Date | string;
  completedAt?: Date | string;
  cancelledAt?: Date | string;
  cancellationReason?: string;
  notes?: string;
  internalNotes?: string;
  assignedStaffId?: string;
  products: string[];
  reminderSent: boolean;
  metadata?: Record<string, unknown>;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  user?: User;
  store?: Store;
  assignedStaff?: User;
}

export interface Store {
  id: string;
  name: string;
  code: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  latitude: number;
  longitude: number;
  openingHours: Record<string, { open: string; close: string; closed: boolean }>;
  amenities: string[];
  images: string[];
  isActive: boolean;
  isFlagship: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface StaffSchedule {
  id: string;
  userId: string;
  storeId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// ============================================
// Custom Requests
// ============================================

export interface CustomRequest {
  id: string;
  requestNumber: string;
  userId: string;
  status: CustomRequestStatus;
  category: 'RING' | 'NECKLACE' | 'EARRINGS' | 'BRACELET' | 'PENDANT' | 'BROOCH' | 'ANKLET' | 'OTHER';
  description: string;
  inspirationImages: string[];
  budgetMin?: number;
  budgetMax?: number;
  preferredMetal?: string;
  preferredPurity?: string;
  preferredStones?: string[];
  occasion?: string;
  requiredBy?: Date | string;
  quotedAmount?: number;
  quotedAt?: Date | string;
  approvedAt?: Date | string;
  productionStartedAt?: Date | string;
  completedAt?: Date | string;
  deliveredAt?: Date | string;
  assignedDesignerId?: string;
  notes?: string;
  internalNotes?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  user?: User;
  assignedDesigner?: User;
  messages?: CustomRequestMessage[];
  savedDesigns?: SavedDesign[];
}

export interface CustomRequestMessage {
  id: string;
  requestId: string;
  userId: string;
  message: string;
  attachments: string[];
  isInternal: boolean;
  createdAt: Date | string;
  
  user?: User;
}

export interface SavedDesign {
  id: string;
  userId: string;
  productId?: string;
  customRequestId?: string;
  name: string;
  description?: string;
  configuration: Record<string, unknown>;
  thumbnail?: string;
  isPublic: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  user?: User;
  product?: Product;
  customRequest?: CustomRequest;
}

// ============================================
// Gold Rates
// ============================================

export interface GoldRate {
  id: string;
  date: Date | string;
  metal: 'GOLD_24K' | 'GOLD_22K' | 'GOLD_18K' | 'GOLD_14K' | 'SILVER' | 'PLATINUM';
  purity: string;
  buyPrice: number;
  sellPrice: number;
  source: GoldRateSource;
  sourceRef?: string;
  change24h?: number;
  changePercent?: number;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface SilverRate {
  id: string;
  date: Date | string;
  purity: string;
  buyPrice: number;
  sellPrice: number;
  source: GoldRateSource;
  change24h?: number;
  changePercent?: number;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// ============================================
// Loyalty
// ============================================

export interface LoyaltyAccount {
  id: string;
  userId: string;
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND';
  pointsBalance: number;
  lifetimePoints: number;
  tierProgress: number;
  lastActivityAt?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  transactions?: LoyaltyTransaction[];
}

export interface LoyaltyTransaction {
  id: string;
  accountId: string;
  type: 'EARN' | 'REDEEM' | 'EXPIRE' | 'ADJUST' | 'BONUS';
  points: number;
  balanceAfter: number;
  description: string;
  referenceType?: string;
  referenceId?: string;
  expiresAt?: Date | string;
  createdAt: Date | string;
}

// ============================================
// Content
// ============================================

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  featuredImage?: string;
  authorId: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  publishedAt?: Date | string;
  seoTitle?: string;
  seoDesc?: string;
  tags: string[];
  readingTime?: number;
  viewCount: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  author?: User;
  products?: BlogPostProduct[];
}

export interface BlogPostProduct {
  id: string;
  postId: string;
  productId: string;
  sortOrder: number;
  
  post?: BlogPost;
  product?: Product;
}

export interface HomepageBanner {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  mobileImage?: string;
  link?: string;
  linkText?: string;
  position: number;
  isActive: boolean;
  startDate?: Date | string;
  endDate?: Date | string;
  metadata?: Record<string, unknown>;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// ============================================
// Showroom
// ============================================

export interface ShowroomZone {
  id: string;
  name: string;
  slug: string;
  description?: string;
  floor: number;
  categoryIds: string[];
  position: [number, number, number];
  planPosition: { x: number; y: number };
  planPolygon?: Record<string, unknown>;
  color: string;
  icon?: string;
  image?: string;
  isActive: boolean;
  sortOrder: number;
  metadata?: Record<string, unknown>;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  floorPlanItems?: FloorPlanItem[];
  hotspots?: ShowroomHotspot[];
}

export interface ShowroomHotspot {
  id: string;
  zoneId: string;
  name: string;
  description?: string;
  productIds: string[];
  position3d: [number, number, number];
  position2d: { x: number; y: number };
  type: 'PRODUCT' | 'INFO' | 'VIDEO' | 'AR_TRYON';
  isActive: boolean;
  metadata?: Record<string, unknown>;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  zone?: ShowroomZone;
}

export interface FloorPlan {
  id: string;
  name: string;
  floor: number;
  version: number;
  svgContent: string;
  width: number;
  height: number;
  scale: { pixelsPerMeter: number; unit: 'm' | 'ft' };
  rooms: FloorPlanRoom[];
  doors: FloorPlanDoor[];
  windows: FloorPlanWindow[];
  furniture: FloorPlanFurniture[];
  dimensions: FloorPlanDimension[];
  legend: FloorPlanLegend[];
  compass: FloorPlanCompass;
  isPublished: boolean;
  publishedAt?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  items?: FloorPlanItem[];
}

export interface FloorPlanItem {
  id: string;
  floorPlanId: string;
  zoneId?: string;
  type: 'WALL' | 'DOOR' | 'WINDOW' | 'ROOM' | 'FURNITURE' | 'DIMENSION' | 'TEXT' | 'STAIRS' | 'ZONE';
  layer: number;
  geometry: Record<string, unknown>;
  style: Record<string, unknown>;
  label?: string;
  labelPosition?: { x: number; y: number };
  metadata?: Record<string, unknown>;
  sortOrder: number;
  isVisible: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  
  floorPlan?: FloorPlan;
  zone?: ShowroomZone;
}

export interface FloorPlanRoom {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'showroom' | 'lounge' | 'studio' | 'service' | 'staff' | 'circulation' | 'restroom';
}

export interface FloorPlanDoor {
  id: string;
  x: number;
  y: number;
  width: number;
  swing: 'in' | 'out' | 'sliding';
  connects: [string, string];
}

export interface FloorPlanWindow {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'glass-facade' | 'regular' | 'skylight';
}

export interface FloorPlanFurniture {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  type: 'desk' | 'sofa' | 'chair' | 'table' | 'display-case' | 'counter' | 'safe' | 'other';
}

export interface FloorPlanDimension {
  id: string;
  start: { x: number; y: number };
  end: { x: number; y: number };
  label: string;
  orientation: 'horizontal' | 'vertical';
}

export interface FloorPlanLegend {
  label: string;
  color: string;
  icon: string;
}

export interface FloorPlanCompass {
  x: number;
  y: number;
  size: number;
}

// ============================================
// Notifications
// ============================================

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  actionUrl?: string;
  isRead: boolean;
  readAt?: Date | string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  expiresAt?: Date | string;
  createdAt: Date | string;
}

// ============================================
// Audit
// ============================================

export interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  entityType: string;
  entityId: string;
  oldData?: Record<string, unknown>;
  newData?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date | string;
}

// ============================================
// System Config
// ============================================

export interface SystemConfig {
  key: string;
  value: Record<string, unknown>;
  description?: string;
  isPublic: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// ============================================
// API Types
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta?: {
    pagination?: PaginationMeta;
    timestamp: string;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiError {
  code: string;
  message: string;
  statusCode: number;
  details?: Record<string, unknown>;
}

// ============================================
// Form Types
// ============================================

export interface ContactForm {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export interface NewsletterForm {
  email: string;
  preferences?: string[];
}

export interface ReviewForm {
  rating: number;
  title: string;
  content: string;
  pros?: string;
  cons?: string;
  images?: File[];
}

export interface AppointmentForm {
  storeId: string;
  type: AppointmentType;
  scheduledAt: Date;
  durationMinutes: number;
  notes?: string;
  products?: string[];
}

export interface CustomRequestForm {
  category: CustomRequest['category'];
  description: string;
  inspirationImages: File[];
  budgetMin?: number;
  budgetMax?: number;
  preferredMetal?: string;
  preferredPurity?: string;
  preferredStones?: string[];
  occasion?: string;
  requiredBy?: Date;
}

export interface CheckoutForm {
  shippingAddress: AddressSnapshot;
  billingAddress: AddressSnapshot;
  shippingMethod: string;
  paymentMethod: PaymentProvider;
  couponCode?: string;
  giftWrap?: boolean;
  giftMessage?: string;
  engraving?: {
    text: string;
    font: string;
    position: string;
  };
  saveInfo: boolean;
  termsAccepted: boolean;
}

// ============================================
// 3D Types
// ============================================

export interface ModelViewerConfig {
  src: string;
  poster?: string;
  alt: string;
  ar: boolean;
  autoRotate: boolean;
  cameraControls: boolean;
  shadowIntensity: number;
  environmentImage?: string;
  exposure: number;
  toneMapping: 'aces' | 'agx' | 'cineon' | 'linear' | 'reinhard';
}

export interface ShowroomConfig {
  quality: 'low' | 'medium' | 'high';
  mode: 'first-person' | 'orbit' | 'guided' | 'dollhouse';
  showHotspots: boolean;
  showMinimap: boolean;
  showCompass: boolean;
  ambientMusic: boolean;
  dayNightCycle: boolean;
  collision: boolean;
}

export interface ProductViewerConfig {
  modelUrl: string;
  dracoUrl?: string;
  hdriUrl?: string;
  materials: Record<string, { name: string; color: number; roughness: number; metalness: number }>;
  stones: Record<string, { name: string; color: number; ior: number }>;
  defaultMaterial: string;
  defaultStone?: string;
  autoRotate: boolean;
  enableAr: boolean;
  arScale: number;
}

// ============================================
// Animation Types
// ============================================

export interface AnimationConfig {
  duration: number;
  easing: string;
  delay: number;
  stagger?: number | { each: number; from: 'start' | 'center' | 'end' };
}

export interface ScrollAnimationConfig {
  trigger: string;
  start: string;
  end: string;
  scrub: boolean | number;
  markers: boolean;
}

// ============================================
// Utility Types
// ============================================

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type NonEmptyArray<T> = [T, ...T[]];

export type ValueOf<T> = T[keyof T];

export type KeysOfType<T, V> = {
  [K in keyof T]: T[K] extends V ? K : never;
}[keyof T];

// ============================================
// Event Types
// ============================================

export interface AnalyticsEvent {
  event: string;
  properties?: Record<string, unknown>;
  userId?: string;
  timestamp: string;
}

export interface WebhookEvent {
  id: string;
  type: string;
  data: Record<string, unknown>;
  createdAt: string;
  signature: string;
}