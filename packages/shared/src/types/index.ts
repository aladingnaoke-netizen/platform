// ==================== 用户相关 ====================
export enum UserRole {
  ANONYMOUS = 'ANONYMOUS',
  BUYER = 'BUYER',
  SELLER = 'SELLER',
  ADMIN = 'ADMIN',
  MODERATOR = 'MODERATOR',
  SUPER_ADMIN = 'SUPER_ADMIN'
}

export interface JWTPayload {
  sub: string;
  email: string;
  username: string;
  role: UserRole;
}

export interface User {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Profile {
  id: string;
  userId: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  location?: string;
  sellerRating: number;
  sellerReviewCount: number;
  isVerified: boolean;
  banned: boolean;
  banReason?: string;
}

// ==================== 商品相关 ====================
export enum Category {
  SPORTS_CARDS = 'SPORTS_CARDS',
  JERSEYS = 'JERSEYS',
  POKEMON_CARDS = 'POKEMON_CARDS',
  MEMORABILIA = 'MEMORABILIA',
  OTHER = 'OTHER'
}

export enum GradingCompany {
  PSA = 'PSA',
  BGS = 'BGS',
  SGC = 'SGC',
  CGC = 'CGC',
  RAW = 'RAW'
}

export enum ListingStatus {
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  ACTIVE = 'ACTIVE',
  SOLD = 'SOLD',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED'
}

export interface Product {
  id: string;
  title: string;
  description: string;
  category: Category;
  year?: number;
  player?: string;
  team?: string;
  variant?: string;
  gradingCompany?: GradingCompany;
  grade?: number;
  images: ImageAsset[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Listing {
  id: string;
  productId: string;
  sellerId: string;
  price: number;
  currency: string;
  quantity: number;
  status: ListingStatus;
  views: number;
  soldCount: number;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ImageAsset {
  id: string;
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  size: number;
  mimeType: string;
  order: number;
}

// ==================== 购物车与订单 ====================
export interface CartItem {
  id: string;
  userId: string;
  listingId: string;
  quantity: number;
  createdAt: Date;
  updatedAt: Date;
}

export enum OrderStatus {
  CREATED = 'CREATED',
  PAID = 'PAID',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED'
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  currency: string;
  status: OrderStatus;
  paymentId?: string;
  paymentProvider: 'stripe' | 'paypal';
  shippingAddress: Address;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  listingId: string;
  listingSnapshot: ListingSnapshot;
  quantity: number;
  price: number;
}

export interface ListingSnapshot {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  sellerUsername: string;
}

export interface Address {
  fullName: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

// ==================== 支付 ====================
export interface Payment {
  id: string;
  orderId: string;
  provider: 'stripe' | 'paypal';
  providerPaymentId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface Refund {
  id: string;
  paymentId: string;
  amount: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

// ==================== 搜索与筛选 ====================
export interface SearchFilters {
  category?: Category;
  year?: number;
  gradingCompany?: GradingCompany;
  minGrade?: number;
  maxGrade?: number;
  player?: string;
  team?: string;
  variant?: string;
  minPrice?: number;
  maxPrice?: number;
  keyword?: string;
}

export enum SortOption {
  NEWEST = 'NEWEST',
  PRICE_LOW = 'PRICE_LOW',
  PRICE_HIGH = 'PRICE_HIGH',
  POPULARITY = 'POPULARITY'
}

export interface SearchQuery {
  filters: SearchFilters;
  sort: SortOption;
  page: number;
  limit: number;
}

export interface SearchResult {
  listings: ListingWithProduct[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ListingWithProduct extends Listing {
  product: Product;
  seller: Profile;
}

// ==================== 通知 ====================
export enum NotificationType {
  ORDER_CREATED = 'ORDER_CREATED',
  ORDER_PAID = 'ORDER_PAID',
  ORDER_SHIPPED = 'ORDER_SHIPPED',
  ORDER_DELIVERED = 'ORDER_DELIVERED',
  ORDER_CANCELLED = 'ORDER_CANCELLED',
  LISTING_APPROVED = 'LISTING_APPROVED',
  LISTING_REJECTED = 'LISTING_REJECTED',
  LISTING_SOLD = 'LISTING_SOLD',
  SAVED_SEARCH_MATCH = 'SAVED_SEARCH_MATCH',
  SYSTEM_ANNOUNCEMENT = 'SYSTEM_ANNOUNCEMENT'
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: Date;
}

export interface SavedSearch {
  id: string;
  userId: string;
  name: string;
  filters: SearchFilters;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== 管理后台 ====================
export interface AdminAction {
  id: string;
  adminId: string;
  actionType: string;
  targetType: string;
  targetId: string;
  reason?: string;
  createdAt: Date;
}

export interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  resource: string;
  resourceId: string;
  ipAddress: string;
  userAgent: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

// ==================== API 响应 ====================
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ==================== 认证 ====================
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface JWTPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}
