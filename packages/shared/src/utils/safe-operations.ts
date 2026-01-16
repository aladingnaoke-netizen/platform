/**
 * 统一工具函数 - CollectHub
 * 用于防御性编程和错误处理
 */

/**
 * 安全解析 JSON，失败时返回默认值
 * @param jsonString JSON 字符串
 * @param defaultValue 默认值
 * @returns 解析结果或默认值
 */
export function safeJson<T = any>(jsonString: string | null | undefined, defaultValue: T): T {
  if (jsonString === null || jsonString === undefined || jsonString === '') {
    return defaultValue;
  }

  try {
    return JSON.parse(jsonString) as T;
  } catch (error) {
    console.warn('[safeJson] Failed to parse JSON:', error);
    return defaultValue;
  }
}

/**
 * 安全分割字符串，确保返回数组
 * @param str 要分割的字符串
 * @param separator 分隔符
 * @param defaultArray 默认数组
 * @returns 分割后的数组或默认数组
 */
export function safeSplit(
  str: string | null | undefined,
  separator: string,
  defaultArray: string[] = []
): string[] {
  if (str === null || str === undefined || str === '') {
    return defaultArray;
  }

  try {
    return str.split(separator);
  } catch (error) {
    console.warn('[safeSplit] Failed to split string:', error);
    return defaultArray;
  }
}

/**
 * 确保返回数组，非数组值包装为数组
 * @param value 任意值
 * @returns 数组
 */
export function defaultArray<T>(value: T | T[] | null | undefined): T[] {
  if (value === null || value === undefined) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

/**
 * 确保返回对象，非对象值返回空对象
 * @param value 任意值
 * @returns 对象
 */
export function defaultObject<T extends object>(value: T | null | undefined): T {
  if (value === null || value === undefined) {
    return {} as T;
  }

  if (typeof value !== 'object' || Array.isArray(value)) {
    console.warn('[defaultObject] Expected object, got:', typeof value);
    return {} as T;
  }

  return value;
}

/**
 * 安全获取嵌套对象属性
 * @param obj 对象
 * @param path 属性路径，如 'user.profile.name'
 * @param defaultValue 默认值
 * @returns 属性值或默认值
 */
export function safeGet<T = any>(
  obj: any,
  path: string,
  defaultValue: T
): T {
  if (!obj || typeof obj !== 'object') {
    return defaultValue;
  }

  const keys = path.split('.');
  let result = obj;

  for (const key of keys) {
    if (result === null || result === undefined) {
      return defaultValue;
    }

    result = result[key];
  }

  return result === undefined ? defaultValue : result;
}

/**
 * 安全的数字解析
 * @param value 字符串或数字
 * @param defaultValue 默认值
 * @returns 解析后的数字或默认值
 */
export function safeNumber(value: string | number | null | undefined, defaultValue: number = 0): number {
  if (value === null || value === undefined) {
    return defaultValue;
  }

  const parsed = Number(value);
  return isNaN(parsed) ? defaultValue : parsed;
}

/**
 * 安全的布尔值解析
 * @param value 字符串或布尔值
 * @param defaultValue 默认值
 * @returns 解析后的布尔值或默认值
 */
export function safeBoolean(
  value: string | boolean | null | undefined,
  defaultValue: boolean = false
): boolean {
  if (value === null || value === undefined) {
    return defaultValue;
  }

  if (typeof value === 'boolean') {
    return value;
  }

  const lower = String(value).toLowerCase();
  return lower === 'true' || lower === '1' || lower === 'yes';
}

/**
 * 安全的整数解析
 * @param value 字符串或数字
 * @param defaultValue 默认值
 * @returns 解析后的整数或默认值
 */
export function safeInt(value: string | number | null | undefined, defaultValue: number = 0): number {
  const num = safeNumber(value, defaultValue);
  return Math.floor(num);
}
