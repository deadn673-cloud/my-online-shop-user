import {
  CartItem,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductCategory,
  SizeKey,
  UserProfile,
} from '../types';

/** Exact integer MMK formatting without rounding decimals away unexpectedly. */
export function formatMMK(amount: number): string {
  const safeInt = Math.round(Number.isFinite(amount) ? amount : 0);
  return `${safeInt.toLocaleString('en-US')} MMK`;
}

export function getProductPriceForSize(product: Product, size: SizeKey): number {
  const exact = product.sizePrices[size];
  if (typeof exact === 'number' && Number.isFinite(exact) && exact >= 0) {
    return Math.trunc(exact);
  }
  return Math.trunc(product.sizePrices.M ?? Object.values(product.sizePrices)[0] ?? 0);
}

export function getProductMinMaxPrice(product: Product): { min: number; max: number } {
  const values = product.availableSizes.map((s) => getProductPriceForSize(product, s));
  return {
    min: Math.min(...values),
    max: Math.max(...values),
  };
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + Math.trunc(item.unitPriceMMK) * Math.max(0, item.quantity), 0);
}

export function calculateDeliveryFee(
  subtotalMMK: number,
  deliveryFeeMMK: number,
  freeThresholdMMK: number
): number {
  if (subtotalMMK <= 0) return 0;
  return subtotalMMK >= freeThresholdMMK ? 0 : Math.trunc(deliveryFeeMMK);
}

export function calculateCartItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
}

export function upsertCartItem(
  existing: CartItem[],
  product: Product,
  size: SizeKey,
  quantityDelta = 1
): CartItem[] {
  const key = `${product.id}__${size}`;
  const unitPriceMMK = getProductPriceForSize(product, size);
  const idx = existing.findIndex((item) => item.key === key);
  if (idx >= 0) {
    const nextQty = existing[idx].quantity + quantityDelta;
    if (nextQty <= 0) {
      return existing.filter((item) => item.key !== key);
    }
    return existing.map((item, i) =>
      i === idx ? { ...item, quantity: nextQty, unitPriceMMK } : item
    );
  }
  if (quantityDelta <= 0) return existing;
  return [
    ...existing,
    {
      key,
      productId: product.id,
      size,
      quantity: quantityDelta,
      unitPriceMMK,
      nameEn: product.nameEn,
      nameMm: product.nameMm,
      imageUrl: product.imageUrl,
    },
  ];
}

export function updateCartItemQty(existing: CartItem[], key: string, nextQty: number): CartItem[] {
  if (nextQty <= 0) {
    return existing.filter((item) => item.key !== key);
  }
  return existing.map((item) => (item.key === key ? { ...item, quantity: Math.trunc(nextQty) } : item));
}

export function filterProducts(
  products: Product[],
  query: string,
  category: ProductCategory
): Product[] {
  const q = query.trim().toLowerCase();
  return products.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (!q) return true;
    return (
      p.nameEn.toLowerCase().includes(q) ||
      p.nameMm.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.materialEn.toLowerCase().includes(q) ||
      p.materialMm.toLowerCase().includes(q) ||
      p.descriptionEn.toLowerCase().includes(q) ||
      p.descriptionMm.toLowerCase().includes(q)
    );
  });
}

export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@+/, '').toLowerCase();
}

export function validateUsername(
  raw: string,
  existingUsernames: string[],
  currentUsername?: string
): { valid: boolean; normalized: string; errorKey?: 'usernameInvalid' | 'usernameTaken' } {
  const normalized = normalizeUsername(raw);
  const pattern = /^[a-z0-9_]{3,20}$/;
  if (!pattern.test(normalized)) {
    return { valid: false, normalized, errorKey: 'usernameInvalid' };
  }
  const currentNorm = currentUsername ? normalizeUsername(currentUsername) : undefined;
  const taken = existingUsernames
    .map((u) => normalizeUsername(u))
    .some((u) => u === normalized && u !== currentNorm);
  if (taken) {
    return { valid: false, normalized, errorKey: 'usernameTaken' };
  }
  return { valid: true, normalized };
}

export function isEmailIdentifier(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

export function normalizeMyanmarPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  if (/^\+959\d{7,10}$/.test(cleaned)) {
    return cleaned;
  }
  if (/^959\d{7,10}$/.test(cleaned)) {
    return `+${cleaned}`;
  }
  if (/^09\d{7,10}$/.test(cleaned)) {
    return `+959${cleaned.slice(2)}`;
  }
  return null;
}

export function validateAuthIdentifier(raw: string): {
  valid: boolean;
  type?: 'email' | 'phone';
  normalized?: string;
} {
  const trimmed = raw.trim();
  if (isEmailIdentifier(trimmed)) {
    return { valid: true, type: 'email', normalized: trimmed.toLowerCase() };
  }
  const phone = normalizeMyanmarPhone(trimmed);
  if (phone) {
    return { valid: true, type: 'phone', normalized: phone };
  }
  return { valid: false };
}

export function generateOtpCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return String(num);
}

export function verifyOtpCode(expected: string, input: string): boolean {
  return /^\d{6}$/.test(input.trim()) && input.trim() === expected.trim();
}

export interface CheckoutFormInput {
  customerName: string;
  phone: string;
  address: string;
}

export type CheckoutErrorKey =
  | 'requiredName'
  | 'invalidPhone'
  | 'requiredAddress'
  | 'receiptMissing';

export function validateCheckoutForm(
  form: CheckoutFormInput,
  paymentMethod: PaymentMethod,
  receiptDataUrl?: string
): { valid: boolean; errors: Partial<Record<keyof CheckoutFormInput | 'receipt', CheckoutErrorKey>> } {
  const errors: Partial<Record<keyof CheckoutFormInput | 'receipt', CheckoutErrorKey>> = {};
  if (!form.customerName.trim()) {
    errors.customerName = 'requiredName';
  }
  if (!normalizeMyanmarPhone(form.phone)) {
    errors.phone = 'invalidPhone';
  }
  if (!form.address.trim()) {
    errors.address = 'requiredAddress';
  }
  if (paymentMethod === 'digital' && !receiptDataUrl) {
    errors.receipt = 'receiptMissing';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function searchUsersByUsername(
  users: UserProfile[],
  query: string,
  excludeUid?: string
): UserProfile[] {
  const q = normalizeUsername(query);
  return users.filter((u) => {
    if (excludeUid && u.uid === excludeUid) return false;
    if (!q) return true;
    return (
      u.username.toLowerCase().includes(q) ||
      u.displayName.toLowerCase().includes(q)
    );
  });
}

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'shipped',
  'delivered',
];

export function getOrderStatusIndex(status: OrderStatus): number {
  return ORDER_STATUS_SEQUENCE.indexOf(status);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatCallDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const BIO_MAX_LENGTH = 150;

export function clampBioText(raw: string): string {
  return raw.slice(0, BIO_MAX_LENGTH);
}
