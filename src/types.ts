export type Language = 'mm' | 'en';

export type ProductCategory = 'all' | 'men' | 'women' | 'accessories';

export type SizeKey = 'S' | 'M' | 'L' | 'XL';

export type PaymentMethod = 'cod' | 'digital';

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'shipped' | 'delivered';

export interface PaymentAccount {
  id: string;
  provider: string; // e.g., KBZPay, WavePay, AYA Pay, CB Pay
  accountName: string;
  accountNumber: string;
  accentColor: string;
  isActive: boolean;
}

export interface GlobalSettings {
  shopNameEn: string;
  shopNameMm: string;
  taglineEn: string;
  taglineMm: string;
  supportPhone: string;
  deliveryFeeMMK: number;
  freeDeliveryThresholdMMK: number;
  paymentAccounts: PaymentAccount[];
}

export interface Product {
  id: string;
  sku: string;
  category: Exclude<ProductCategory, 'all'>;
  nameEn: string;
  nameMm: string;
  descriptionEn: string;
  descriptionMm: string;
  imageUrl: string;
  materialEn: string;
  materialMm: string;
  stockCount: number;
  isFeatured: boolean;
  /** Exact unrestricted MMK integer prices (step="1") per size */
  sizePrices: Record<SizeKey, number>;
  availableSizes: SizeKey[];
}

export interface CartItem {
  key: string; // `${productId}__${size}`
  productId: string;
  size: SizeKey;
  quantity: number;
  unitPriceMMK: number;
  nameEn: string;
  nameMm: string;
  imageUrl: string;
}

export interface OrderItem {
  productId: string;
  nameEn: string;
  nameMm: string;
  size: SizeKey;
  quantity: number;
  unitPriceMMK: number;
  imageUrl: string;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  timestamp: string;
  noteEn: string;
  noteMm: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  username: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: PaymentMethod;
  paymentProvider?: string;
  paymentScreenshotDataUrl?: string;
  items: OrderItem[];
  subtotalMMK: number;
  deliveryFeeMMK: number;
  totalMMK: number;
  status: OrderStatus;
  statusHistory: OrderStatusEvent[];
  createdAt: string;
  updatedAt: string;
}

export type AuthProviderType = 'google' | 'phone' | 'email';

export interface UserProfile {
  uid: string;
  displayName: string;
  username: string; // lowercase unique without '@'
  email?: string;
  phone?: string;
  defaultAddress?: string;
  photoUrl?: string;
  googlePhotoUrl?: string;
  photoColor: string;
  initials: string;
  provider: AuthProviderType;
  bio?: string;
  profileCustomized?: boolean;
  isShopAdmin?: boolean;
  online?: boolean;
  createdAt: string;
}

export interface ChatThread {
  id: string;
  type: 'support' | 'direct' | 'group';
  title: string;
  participantIds: string[];
  avatarColor: string;
  avatarInitials: string;
  lastMessageText: string;
  lastMessageAt: string;
  unreadCount: number;
  peerUsername?: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderUsername: string;
  text: string;
  createdAt: string;
  status: 'sent' | 'read';
  system?: boolean;
}

export interface CallSession {
  active: boolean;
  mode: 'voice' | 'video';
  threadId: string;
  targetName: string;
  targetUsername?: string;
  targetColor: string;
  targetInitials: string;
  status: 'calling' | 'connected' | 'ended';
  startedAt?: number;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'info' | 'success' | 'warning' | 'error';
  copyValue?: string;
}
