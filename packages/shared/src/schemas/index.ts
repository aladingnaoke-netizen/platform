import { z } from 'zod';
import { Category, GradingCompany, SortOption, UserRole } from '../types';

// ==================== 认证相关 ====================
export const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(8, '密码至少需要 8 个字符')
});

export const registerSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  username: z.string().min(3, '用户名至少需要 3 个字符').max(20, '用户名最多 20 个字符'),
  password: z.string().min(8, '密码至少需要 8 个字符').regex(/[A-Z]/, '密码需包含大写字母'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: '两次密码输入不一致',
  path: ['confirmPassword']
});

// ==================== 商品相关 ====================
export const productSchema = z.object({
  title: z.string().min(5, '标题至少需要 5 个字符').max(200, '标题最多 200 个字符'),
  description: z.string().min(10, '描述至少需要 10 个字符').max(2000, '描述最多 2000 个字符'),
  category: z.nativeEnum(Category),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1).optional(),
  player: z.string().max(100).optional(),
  team: z.string().max(100).optional(),
  variant: z.string().max(50).optional(),
  gradingCompany: z.nativeEnum(GradingCompany).optional(),
  grade: z.number().min(1).max(10).optional()
});

export const listingSchema = z.object({
  productId: z.string().uuid('无效的商品 ID'),
  price: z.number().positive('价格必须大于 0'),
  currency: z.string().default('USD'),
  quantity: z.number().int().min(1, '库存至少为 1').max(1000, '库存最多 1000'),
  expiresAt: z.string().datetime().optional()
});

// ==================== 购物车相关 ====================
export const addToCartSchema = z.object({
  listingId: z.string().uuid('无效的商品列表 ID'),
  quantity: z.number().int().min(1).max(10, '每次最多添加 10 个')
});

// ==================== 订单相关 ====================
export const addressSchema = z.object({
  fullName: z.string().min(1, '请输入收货人姓名'),
  street: z.string().min(5, '请输入详细地址'),
  city: z.string().min(1, '请输入城市'),
  state: z.string().min(1, '请输入省/州'),
  zipCode: z.string().min(3, '请输入邮编'),
  country: z.string().min(1, '请输入国家'),
  phone: z.string().min(10, '请输入有效的电话号码')
});

export const createOrderSchema = z.object({
  cartItemIds: z.array(z.string().uuid()).min(1, '购物车不能为空'),
  shippingAddress: addressSchema,
  paymentMethod: z.enum(['stripe', 'paypal'])
});

// ==================== 搜索相关 ====================
export const searchFiltersSchema = z.object({
  category: z.nativeEnum(Category).optional(),
  year: z.number().int().optional(),
  gradingCompany: z.nativeEnum(GradingCompany).optional(),
  minGrade: z.number().min(1).max(10).optional(),
  maxGrade: z.number().min(1).max(10).optional(),
  player: z.string().optional(),
  team: z.string().optional(),
  variant: z.string().optional(),
  minPrice: z.number().positive().optional(),
  maxPrice: z.number().positive().optional(),
  keyword: z.string().optional()
});

export const searchQuerySchema = z.object({
  filters: searchFiltersSchema,
  sort: z.nativeEnum(SortOption).default(SortOption.NEWEST),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20)
});

// ==================== 通知相关 ====================
export const savedSearchSchema = z.object({
  name: z.string().min(1, '请输入搜索名称'),
  filters: searchFiltersSchema,
  enabled: z.boolean().default(true)
});

// ==================== 分页 ====================
export const paginationSchema = z.object({
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).max(100).optional()
});

// ==================== 类型导出 ====================
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type ListingInput = z.infer<typeof listingSchema>;
export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
export type SearchFiltersInput = z.infer<typeof searchFiltersSchema>;
export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
export type SavedSearchInput = z.infer<typeof savedSearchSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
