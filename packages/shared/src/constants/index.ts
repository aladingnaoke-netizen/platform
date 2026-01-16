export * from './error-codes';
export * from './pagination';

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100
} as const;

export const RATE_LIMITS = {
  LOGIN: { max: 5, windowMs: 15 * 60 * 1000 }, // 15 分钟内 5 次
  REGISTER: { max: 3, windowMs: 60 * 60 * 1000 }, // 1 小时内 3 次
  LISTING_CREATE: { max: 10, windowMs: 60 * 60 * 1000 }, // 1 小时内 10 次
  CHECKOUT: { max: 20, windowMs: 60 * 60 * 1000 }, // 1 小时内 20 次
  SEARCH: { max: 100, windowMs: 60 * 1000 } // 1 分钟内 100 次
} as const;

export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  MAX_IMAGES_PER_LISTING: 10
} as const;

export const CURRENCY = {
  DEFAULT: 'USD',
  SUPPORTED: ['USD', 'EUR', 'GBP', 'CNY', 'JPY']
} as const;

export const WEBHOOK_RETRY = {
  MAX_ATTEMPTS: 5,
  BACKOFF_MS: [1000, 5000, 15000, 60000, 300000] // 指数退避
} as const;
