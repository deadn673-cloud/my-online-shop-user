import type { User as FirebaseUser } from 'firebase/auth';
import {
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  SEEDED_COMMUNITY_USERS,
  SHOP_SUPPORT_USER,
} from '../data/seedData';
import {
  ChatMessage,
  ChatThread,
  GlobalSettings,
  Language,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  UserProfile,
} from '../types';
import {
  calculateDeliveryFee,
  clampBioText,
  getInitials,
  normalizeUsername,
  validateUsername,
} from '../utils/appLogic';

const STORAGE_KEY = 'mandalay_atelier_store_v2';

interface AppLocalState {
  settings: GlobalSettings;
  products: Product[];
  users: UserProfile[];
  orders: Order[];
  threads: ChatThread[];
  messages: Record<string, ChatMessage[]>;
  currentUserId: string | null;
}

type Listener = () => void;

const AVATAR_COLORS = [
  '#0F5C4D',
  '#1D4ED8',
  '#7C2D12',
  '#4C1D95',
  '#0E7490',
  '#9D174D',
  '#374151',
];

function buildInitialState(): AppLocalState {
  return {
    settings: INITIAL_SETTINGS,
    products: INITIAL_PRODUCTS,
    users: [...SEEDED_COMMUNITY_USERS],
    orders: [],
    threads: [],
    messages: {},
    currentUserId: null,
  };
}

function loadState(): AppLocalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as Partial<AppLocalState>;
    return {
      settings: parsed.settings ?? INITIAL_SETTINGS,
      products: parsed.products?.length ? parsed.products : INITIAL_PRODUCTS,
      users: parsed.users?.length ? parsed.users : [...SEEDED_COMMUNITY_USERS],
      orders: parsed.orders ?? [],
      threads: parsed.threads ?? [],
      messages: parsed.messages ?? {},
      currentUserId: null, // Always derived from live Firebase Auth session
    };
  } catch {
    return buildInitialState();
  }
}

class StoreDataService {
  private state: AppLocalState;
  private listeners: Set<Listener> = new Set();
  private statusTimers: Set<number> = new Set();

  constructor() {
    this.state = loadState();
  }

  private persistAndNotify() {
    try {
      const toPersist: AppLocalState = {
        ...this.state,
        currentUserId: null,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
    } catch {
      // Ignore quota errors in constrained browsers
    }
    this.listeners.forEach((fn) => fn());
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSettings(): GlobalSettings {
    return this.state.settings;
  }

  getProducts(): Product[] {
    return this.state.products;
  }

  getUsers(): UserProfile[] {
    return this.state.users;
  }

  getAllUsernames(): string[] {
    return this.state.users.map((u) => u.username).filter(Boolean);
  }

  getCurrentUser(): UserProfile | null {
    if (!this.state.currentUserId) return null;
    return this.state.users.find((u) => u.uid === this.state.currentUserId) ?? null;
  }

  getOrdersForCurrentUser(): Order[] {
    const user = this.getCurrentUser();
    if (!user) return [];
    return this.state.orders
      .filter((o) => o.userId === user.uid)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getThreadsForCurrentUser(): ChatThread[] {
    const user = this.getCurrentUser();
    if (!user) return [];
    return this.state.threads
      .filter((t) => t.participantIds.includes(user.uid))
      .sort((a, b) => {
        if (a.type === 'support' && b.type !== 'support') return -1;
        if (b.type === 'support' && a.type !== 'support') return 1;
        return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime();
      });
  }

  getMessagesForThread(threadId: string): ChatMessage[] {
    return this.state.messages[threadId] ?? [];
  }

  private ensureStarterUserWorkspace(user: UserProfile, lang: Language = 'mm') {
    const supportThreadId = `support_${user.uid}`;
    if (!this.state.threads.some((t) => t.id === supportThreadId)) {
      const now = new Date().toISOString();
      const welcomeText =
        lang === 'mm'
          ? `မင်္ဂလာပါ @${user.username || 'customer'}! Mandalay Atelier မှ ကြိုဆိုပါတယ်။ ဆိုဒ်၊ ပစ္စည်းလက်ကျန် သို့မဟုတ် အော်ဒါနှင့် ပတ်သက်၍ လွတ်လပ်စွာ မေးမြန်းနိုင်ပါသည်။`
          : `Welcome @${user.username || 'customer'} to Mandalay Atelier! Feel free to ask us about sizing, stock, delivery, or payment verification.`;

      this.state.threads.push({
        id: supportThreadId,
        type: 'support',
        title: SHOP_SUPPORT_USER.displayName,
        participantIds: [user.uid, SHOP_SUPPORT_USER.uid],
        avatarColor: SHOP_SUPPORT_USER.photoColor,
        avatarInitials: SHOP_SUPPORT_USER.initials,
        lastMessageText: welcomeText,
        lastMessageAt: now,
        unreadCount: 0,
        peerUsername: SHOP_SUPPORT_USER.username,
      });

      this.state.messages[supportThreadId] = [
        {
          id: `msg_${Date.now()}_welcome`,
          threadId: supportThreadId,
          senderId: SHOP_SUPPORT_USER.uid,
          senderName: SHOP_SUPPORT_USER.displayName,
          senderUsername: SHOP_SUPPORT_USER.username,
          text: welcomeText,
          createdAt: now,
          status: 'read',
        },
      ];
    }
  }

  /** Sync local user profile, orders, and chat threads with the real Firebase Auth user */
  syncAuthenticatedFirebaseUser(
    fbUser: FirebaseUser,
    overrideDisplayName?: string,
    lang: Language = 'mm'
  ): { user: UserProfile; needsUsername: boolean } {
    const providerId = fbUser.providerData[0]?.providerId;
    const provider: 'google' | 'email' | 'phone' =
      providerId === 'google.com'
        ? 'google'
        : providerId === 'phone'
          ? 'phone'
          : 'email';

    const resolvedName =
      overrideDisplayName?.trim() ||
      fbUser.displayName?.trim() ||
      fbUser.email?.split('@')[0] ||
      'Customer';
    const googlePhoto = fbUser.photoURL ?? undefined;

    let existing = this.state.users.find((u) => u.uid === fbUser.uid);
    if (existing) {
      if (googlePhoto) {
        const hadGoogleOrNone =
          !existing.photoUrl || existing.photoUrl === existing.googlePhotoUrl;
        existing.googlePhotoUrl = googlePhoto;
        if (hadGoogleOrNone) {
          existing.photoUrl = googlePhoto;
        }
      }
      if (overrideDisplayName?.trim()) {
        existing.displayName = overrideDisplayName.trim();
      } else if (!existing.profileCustomized && !existing.displayName) {
        existing.displayName = resolvedName;
      }
      existing.email = fbUser.email ?? existing.email;
      if (!existing.phone && fbUser.phoneNumber) {
        existing.phone = fbUser.phoneNumber;
      }
      existing.initials = getInitials(existing.displayName || resolvedName);
      existing.provider = provider;
      existing.online = true;
    } else {
      const color = AVATAR_COLORS[this.state.users.length % AVATAR_COLORS.length];
      existing = {
        uid: fbUser.uid,
        displayName: resolvedName,
        username: '',
        email: fbUser.email ?? undefined,
        phone: fbUser.phoneNumber ?? undefined,
        photoUrl: googlePhoto,
        googlePhotoUrl: googlePhoto,
        photoColor: color,
        initials: getInitials(resolvedName),
        provider,
        online: true,
        createdAt: new Date().toISOString(),
      };
      this.state.users.push(existing);
    }

    this.state.currentUserId = existing.uid;
    this.persistAndNotify();
    return { user: existing, needsUsername: !existing.username };
  }

  clearAuthenticatedUser() {
    this.state.currentUserId = null;
    this.persistAndNotify();
  }

  claimUniqueUsername(
    rawUsername: string,
    lang: Language = 'mm'
  ): { ok: boolean; errorKey?: 'usernameInvalid' | 'usernameTaken'; user?: UserProfile } {
    const user = this.getCurrentUser();
    if (!user) return { ok: false, errorKey: 'usernameInvalid' };

    const check = validateUsername(rawUsername, this.getAllUsernames(), user.username);
    if (!check.valid) {
      return { ok: false, errorKey: check.errorKey };
    }

    user.username = check.normalized;
    this.state.orders = this.state.orders.map((o) =>
      o.userId === user.uid ? { ...o, username: user.username } : o
    );
    this.persistAndNotify();
    return { ok: true, user };
  }

  updateUserProfile(updates: {
    displayName: string;
    username: string;
    bio: string;
    phone: string;
    defaultAddress: string;
    photoUrl?: string;
  }): {
    ok: boolean;
    errorKey?: 'requiredName' | 'usernameInvalid' | 'usernameTaken' | 'invalidPhone';
    user?: UserProfile;
  } {
    const user = this.getCurrentUser();
    if (!user) return { ok: false, errorKey: 'requiredName' };

    const cleanName = updates.displayName.trim();
    if (!cleanName) {
      return { ok: false, errorKey: 'requiredName' };
    }

    const check = validateUsername(updates.username, this.getAllUsernames(), user.username);
    if (!check.valid) {
      return { ok: false, errorKey: check.errorKey };
    }

    const cleanPhone = updates.phone.trim();
    const cleanAddress = updates.defaultAddress.trim();
    const cleanBio = clampBioText(updates.bio.trim());

    user.displayName = cleanName;
    user.username = check.normalized;
    user.initials = getInitials(cleanName);
    user.bio = cleanBio;
    user.phone = cleanPhone || undefined;
    user.defaultAddress = cleanAddress || undefined;
    user.photoUrl = updates.photoUrl || undefined;
    user.profileCustomized = true;

    // Keep orders and chat sender metadata synced with updated @username and name
    this.state.orders = this.state.orders.map((o) =>
      o.userId === user.uid ? { ...o, username: user.username } : o
    );
    Object.keys(this.state.messages).forEach((tid) => {
      this.state.messages[tid] = this.state.messages[tid].map((m) =>
        m.senderId === user.uid
          ? { ...m, senderName: user.displayName, senderUsername: user.username }
          : m
      );
    });

    this.persistAndNotify();
    return { ok: true, user: { ...user } };
  }

  placeOrder(params: {
    customerName: string;
    phone: string;
    address: string;
    paymentMethod: PaymentMethod;
    paymentProvider?: string;
    paymentScreenshotDataUrl?: string;
    items: OrderItem[];
    subtotalMMK: number;
  }): Order {
    const user = this.getCurrentUser();
    const deliveryFeeMMK = calculateDeliveryFee(
      params.subtotalMMK,
      this.state.settings.deliveryFeeMMK,
      this.state.settings.freeDeliveryThresholdMMK
    );
    const totalMMK = params.subtotalMMK + deliveryFeeMMK;
    const now = new Date().toISOString();
    const orderNumber = `MA-${String(Math.floor(10000 + Math.random() * 89999))}`;
    const order: Order = {
      id: `ord_${Date.now()}`,
      orderNumber,
      userId: user?.uid ?? 'guest',
      username: user?.username ?? 'guest',
      customerName: params.customerName.trim(),
      phone: params.phone.trim(),
      address: params.address.trim(),
      paymentMethod: params.paymentMethod,
      paymentProvider: params.paymentProvider,
      paymentScreenshotDataUrl: params.paymentScreenshotDataUrl,
      items: params.items,
      subtotalMMK: params.subtotalMMK,
      deliveryFeeMMK,
      totalMMK,
      status: 'pending',
      statusHistory: [
        {
          status: 'pending',
          timestamp: now,
          noteEn: 'Order received',
          noteMm: 'အော်ဒါလက်ခံရရှိပါသည်',
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    this.state.orders.unshift(order);
    this.persistAndNotify();

    this.scheduleLiveOrderStatusUpdate(order.id, 'confirmed', 6500);
    this.scheduleLiveOrderStatusUpdate(order.id, 'preparing', 15000);

    return order;
  }

  private scheduleLiveOrderStatusUpdate(orderId: string, nextStatus: OrderStatus, delayMs: number) {
    const timer = window.setTimeout(() => {
      this.statusTimers.delete(timer);
      const target = this.state.orders.find((o) => o.id === orderId);
      if (!target) return;
      const now = new Date().toISOString();
      target.status = nextStatus;
      target.updatedAt = now;
      target.statusHistory.push({
        status: nextStatus,
        timestamp: now,
        noteEn:
          nextStatus === 'confirmed'
            ? 'Payment & order confirmed'
            : 'Preparing & packing your items',
        noteMm:
          nextStatus === 'confirmed'
            ? 'အော်ဒါနှင့် ငွေပေးချေမှု အတည်ပြုပြီး'
            : 'ပစ္စည်းများ စစ်ဆေးထုပ်ပိုးနေပါသည်',
      });
      this.persistAndNotify();
    }, delayMs);
    this.statusTimers.add(timer);
  }

  ensureSupportThread(lang: Language = 'mm'): ChatThread | null {
    const user = this.getCurrentUser();
    if (!user) return null;
    this.ensureStarterUserWorkspace(user, lang);
    this.persistAndNotify();
    return this.state.threads.find((t) => t.id === `support_${user.uid}`) ?? null;
  }

  markThreadRead(threadId: string) {
    const thread = this.state.threads.find((t) => t.id === threadId);
    if (thread && thread.unreadCount > 0) {
      thread.unreadCount = 0;
      this.persistAndNotify();
    }
  }

  startDirectChatWithUser(targetUser: UserProfile): ChatThread | null {
    const me = this.getCurrentUser();
    if (!me || me.uid === targetUser.uid) return null;

    if (targetUser.uid === SHOP_SUPPORT_USER.uid) {
      return this.ensureSupportThread();
    }

    const existing = this.state.threads.find(
      (t) =>
        t.type === 'direct' &&
        t.participantIds.includes(me.uid) &&
        t.participantIds.includes(targetUser.uid)
    );
    if (existing) return existing;

    const now = new Date().toISOString();
    const thread: ChatThread = {
      id: `dm_${me.uid}_${targetUser.uid}`,
      type: 'direct',
      title: targetUser.displayName,
      participantIds: [me.uid, targetUser.uid],
      avatarColor: targetUser.photoColor,
      avatarInitials: targetUser.initials,
      lastMessageText: `@${targetUser.username}`,
      lastMessageAt: now,
      unreadCount: 0,
      peerUsername: targetUser.username,
    };
    this.state.threads.unshift(thread);
    this.state.messages[thread.id] = [];
    this.persistAndNotify();
    return thread;
  }

  createGroupChat(title: string, memberUids: string[]): ChatThread | null {
    const me = this.getCurrentUser();
    if (!me) return null;
    const uniqueParticipants = Array.from(new Set([me.uid, ...memberUids]));
    const cleanTitle = title.trim();
    if (!cleanTitle || uniqueParticipants.length < 2) return null;

    const now = new Date().toISOString();
    const threadId = `grp_${Date.now()}`;
    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const thread: ChatThread = {
      id: threadId,
      type: 'group',
      title: cleanTitle,
      participantIds: uniqueParticipants,
      avatarColor: color,
      avatarInitials: getInitials(cleanTitle),
      lastMessageText: `@${me.username} created the group`,
      lastMessageAt: now,
      unreadCount: 0,
    };

    this.state.threads.unshift(thread);
    this.state.messages[threadId] = [
      {
        id: `msg_sys_${Date.now()}`,
        threadId,
        senderId: me.uid,
        senderName: me.displayName,
        senderUsername: me.username,
        text: `@${me.username} created "${cleanTitle}" (${uniqueParticipants.length} members)`,
        createdAt: now,
        status: 'read',
        system: true,
      },
    ];
    this.persistAndNotify();
    return thread;
  }

  sendMessage(threadId: string, text: string, lang: Language = 'mm'): ChatMessage | null {
    const me = this.getCurrentUser();
    const clean = text.trim();
    if (!me || !clean) return null;

    const thread = this.state.threads.find((t) => t.id === threadId);
    if (!thread) return null;

    const now = new Date().toISOString();
    const msg: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      threadId,
      senderId: me.uid,
      senderName: me.displayName,
      senderUsername: me.username,
      text: clean,
      createdAt: now,
      status: 'sent',
    };

    if (!this.state.messages[threadId]) {
      this.state.messages[threadId] = [];
    }
    this.state.messages[threadId].push(msg);
    thread.lastMessageText = clean;
    thread.lastMessageAt = now;
    this.persistAndNotify();

    if (thread.type === 'support') {
      window.setTimeout(() => {
        const replyTime = new Date().toISOString();
        msg.status = 'read';
        const replyText =
          lang === 'mm'
            ? `မက်ဆေ့ခ်ျ လက်ခံရရှိပါပြီ @${me.username}။ ကျွန်ုပ်တို့အဖွဲ့မှ အမြန်ဆုံး စစ်ဆေးပြန်ကြားပေးပါမည်။ အော်ဒါနံပါတ်ရှိပါက ဤနေရာတွင် ပေးပို့နိုင်ပါသည်။`
            : `Thanks for reaching out, @${me.username}! Our team received your message and will confirm sizing or order details shortly.`;

        const reply: ChatMessage = {
          id: `msg_reply_${Date.now()}`,
          threadId,
          senderId: SHOP_SUPPORT_USER.uid,
          senderName: SHOP_SUPPORT_USER.displayName,
          senderUsername: SHOP_SUPPORT_USER.username,
          text: replyText,
          createdAt: replyTime,
          status: 'read',
        };
        this.state.messages[threadId]?.push(reply);
        thread.lastMessageText = replyText;
        thread.lastMessageAt = replyTime;
        this.persistAndNotify();
      }, 1200);
    }

    return msg;
  }

  normalizeHandle(raw: string): string {
    return normalizeUsername(raw);
  }
}

export const firebaseSim = new StoreDataService();
