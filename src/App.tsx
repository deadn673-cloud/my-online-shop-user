import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from './firebaseConfig';
import {
  CallSession,
  CartItem,
  Language,
  Order,
  PaymentMethod,
  Product,
  ProductCategory,
  SizeKey,
  ToastItem,
  UserProfile,
} from './types';
import { TRANSLATIONS } from './i18n/translations';
import { firebaseSim } from './services/mockFirebaseService';
import {
  calculateCartItemCount,
  filterProducts,
  updateCartItemQty,
  upsertCartItem,
} from './utils/appLogic';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { OrdersModal } from './components/OrdersModal';
import { AuthModal } from './components/AuthModal';
import { ChatModal } from './components/ChatModal';
import { CallModal } from './components/CallModal';
import { ProfileModal } from './components/ProfileModal';
import { ToastContainer } from './components/ToastContainer';

const CART_STORAGE_KEY = 'mandalay_atelier_cart_v1';
const LANG_STORAGE_KEY = 'mandalay_atelier_lang_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function loadInitialLang(): Language {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    return raw === 'en' ? 'en' : 'mm';
  } catch {
    return 'mm';
  }
}

export default function App() {
  const [, setSyncVersion] = useState(0);
  const [lang, setLang] = useState<Language>(loadInitialLang);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<ProductCategory>('all');
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authReason, setAuthReason] = useState<'default' | 'chat'>('default');
  const [authNeedsUsername, setAuthNeedsUsername] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [pendingOpenChatMode, setPendingOpenChatMode] = useState<'inbox' | 'support' | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [activeCall, setActiveCall] = useState<CallSession | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const langRef = useRef<Language>(lang);
  langRef.current = lang;

  // Subscribe to reactive store data updates
  useEffect(() => {
    return firebaseSim.subscribe(() => {
      setSyncVersion((v) => v + 1);
    });
  }, []);

  // Subscribe to real Firebase Auth session state
  useEffect(() => {
    return onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        firebaseSim.syncAuthenticatedFirebaseUser(fbUser, undefined, langRef.current);
      } else {
        firebaseSim.clearAuthenticatedUser();
        setChatOpen(false);
        setActiveThreadId(null);
      }
    });
  }, []);

  // Persist cart and language preference
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
      document.documentElement.lang = lang === 'mm' ? 'my' : 'en';
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const settings = firebaseSim.getSettings();
  const products = firebaseSim.getProducts();
  const currentUser = firebaseSim.getCurrentUser();
  const orders: Order[] = firebaseSim.getOrdersForCurrentUser();
  const threads = firebaseSim.getThreadsForCurrentUser();
  const allUsers = firebaseSim.getUsers();
  const activeMessages = activeThreadId ? firebaseSim.getMessagesForThread(activeThreadId) : [];

  const t = TRANSLATIONS[lang];
  const shopName = lang === 'mm' ? settings.shopNameMm : settings.shopNameEn;

  const filteredProducts = useMemo(
    () => filterProducts(products, searchQuery, category),
    [products, searchQuery, category]
  );

  const cartCount = useMemo(() => calculateCartItemCount(cart), [cart]);

  const addToast = useCallback(
    (
      title: string,
      tone: ToastItem['tone'] = 'info',
      options?: { description?: string; copyValue?: string; durationMs?: number }
    ) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [
        ...prev.slice(-3),
        { id, title, tone, description: options?.description, copyValue: options?.copyValue },
      ]);
      const timeout = options?.durationMs ?? (options?.copyValue ? 14000 : 3800);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, timeout);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Enforce unique @username completion if user reloaded mid-onboarding
  useEffect(() => {
    if (currentUser && !currentUser.username && !authOpen) {
      setAuthNeedsUsername(true);
      setAuthReason('default');
      setAuthOpen(true);
    }
  }, [currentUser, authOpen]);

  const handleOpenChatGated = useCallback(
    (openSupport = false) => {
      if (!currentUser || !currentUser.username) {
        setAuthReason('chat');
        setAuthNeedsUsername(Boolean(currentUser && !currentUser.username));
        setPendingOpenChatMode(openSupport ? 'support' : 'inbox');
        setAuthOpen(true);
        return;
      }
      if (openSupport) {
        const supportThread = firebaseSim.ensureSupportThread(lang);
        if (supportThread) {
          firebaseSim.markThreadRead(supportThread.id);
          setActiveThreadId(supportThread.id);
        }
      } else {
        // Header Chat icon ALWAYS opens the Chat List / Inbox view first
        setActiveThreadId(null);
      }
      setChatOpen(true);
    },
    [currentUser, lang]
  );

  const handleAuthSuccess = (user: UserProfile) => {
    setAuthNeedsUsername(false);
    addToast(
      lang === 'mm'
        ? `ကြိုဆိုပါတယ် @${user.username}`
        : `Welcome back, @${user.username}`,
      'success'
    );
    if (pendingOpenChatMode) {
      const targetMode = pendingOpenChatMode;
      setPendingOpenChatMode(null);
      if (targetMode === 'support') {
        const supportThread = firebaseSim.ensureSupportThread(lang);
        if (supportThread) setActiveThreadId(supportThread.id);
      } else {
        setActiveThreadId(null);
      }
      setChatOpen(true);
    }
  };

  const handleSignOut = async () => {
    try {
      await firebaseSignOut(auth);
      firebaseSim.clearAuthenticatedUser();
      setChatOpen(false);
      setProfileOpen(false);
      setActiveThreadId(null);
      addToast(lang === 'mm' ? 'အကောင့်မှ ထွက်ပြီးပါပြီ။' : 'Signed out successfully.', 'info');
    } catch {
      addToast(
        lang === 'mm'
          ? 'အကောင့်မှ ထွက်ရာတွင် အမှားရှိနေပါသည်။ ထပ်မံကြိုးစားပါ။'
          : 'Unable to sign out right now. Please try again.',
        'error'
      );
    }
  };

  const handleSaveProfile = (updates: {
    displayName: string;
    username: string;
    bio: string;
    phone: string;
    defaultAddress: string;
    photoUrl?: string;
  }) => {
    const result = firebaseSim.updateUserProfile(updates);
    if (!result.ok) {
      return result;
    }
    // Keep Firebase Auth displayName synced in the background when signed in
    if (auth.currentUser && updates.displayName.trim()) {
      updateProfile(auth.currentUser, { displayName: updates.displayName.trim() }).catch(() => {
        // Non-fatal background sync
      });
    }
    addToast(t.profile.savedToast, 'success');
    return result;
  };

  const handleAddToCart = (product: Product, size: SizeKey, qty: number, openCart = false) => {
    setCart((prev) => upsertCartItem(prev, product, size, qty));
    addToast(
      `${lang === 'mm' ? product.nameMm : product.nameEn} (${size}) — ${t.store.addedToast}`,
      'success'
    );
    if (openCart) {
      setCartOpen(true);
    }
  };

  const handleUpdateCartQty = (key: string, nextQty: number) => {
    setCart((prev) => updateCartItemQty(prev, key, nextQty));
  };

  const handlePlaceOrder = (payload: {
    customerName: string;
    phone: string;
    address: string;
    paymentMethod: PaymentMethod;
    paymentProvider?: string;
    paymentScreenshotDataUrl?: string;
    subtotalMMK: number;
  }): Order => {
    const order = firebaseSim.placeOrder({
      ...payload,
      items: cart.map((item) => ({
        productId: item.productId,
        nameEn: item.nameEn,
        nameMm: item.nameMm,
        size: item.size,
        quantity: item.quantity,
        unitPriceMMK: item.unitPriceMMK,
        imageUrl: item.imageUrl,
      })),
    });
    setCart([]);
    addToast(t.cart.orderSuccessTitle, 'success', {
      description: t.cart.orderSuccessDesc(order.orderNumber),
    });
    return order;
  };

  const handleStartDirectChat = (target: UserProfile) => {
    const thread = firebaseSim.startDirectChatWithUser(target);
    if (thread) {
      setActiveThreadId(thread.id);
    }
  };

  const handleCreateGroup = (title: string, memberUids: string[]) => {
    const thread = firebaseSim.createGroupChat(title, memberUids);
    if (thread) {
      setActiveThreadId(thread.id);
      addToast(
        lang === 'mm' ? `"${title}" Group ဖန်တီးပြီးပါပြီ` : `Created group "${title}"`,
        'success'
      );
    }
  };

  const handleSendMessage = (threadId: string, text: string) => {
    firebaseSim.sendMessage(threadId, text, lang);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F6F7F9] text-[#111827] pb-20 md:pb-0">
      <Header
        shopName={shopName}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'mm' ? 'en' : 'mm'))}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        category={category}
        onCategoryChange={setCategory}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenChat={() => handleOpenChatGated(false)}
        currentUser={currentUser}
        onOpenAuth={() => {
          setAuthReason('default');
          setPendingOpenChatMode(null);
          setAuthOpen(true);
        }}
        onOpenProfile={() => setProfileOpen(true)}
        onSignOut={handleSignOut}
        ordersCount={orders.length}
      />

      <main className="flex-1">
        {/* Editorial Storefront Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
          <div className="bg-white rounded-3xl border border-[#E4E7EC] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wide text-[#0F5C4D]">
                {t.hero.kicker} · {t.hero.freeDeliveryNote}
              </p>

              <h1
                className={`mt-3 text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#111827] ${
                  lang === 'mm' ? 'leading-[1.42]' : 'leading-[1.14]'
                }`}
              >
                {t.hero.title}
              </h1>

              <p className="mt-4 text-sm sm:text-base text-[#525866] leading-relaxed max-w-xl">
                {t.hero.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#collection"
                  className="min-h-[46px] px-6 rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>{t.hero.browseCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => handleOpenChatGated(true)}
                  className="min-h-[46px] px-5 rounded-xl border border-[#D0D5DD] hover:border-[#0F5C4D] text-[#111827] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#0F5C4D]" aria-hidden="true" />
                  <span>{t.hero.chatCta}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-1.5 bg-[#EFEFF1] min-h-[260px] lg:min-h-[380px]">
              <img
                src="/src/assets/images/product_women_emerald_dress_1798693115993.jpg"
                alt={lang === 'mm' ? 'မြစိမ်းရောင် ဂါဝန်ရှည်' : 'Jade Pleated Midi Dress'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <img
                src="/src/assets/images/product_men_linen_shirt_1798693115150.jpg"
                alt={lang === 'mm' ? 'အော်ဂဲနစ် လင်နင် ရှပ်အင်္ကျီ' : 'Organic Linen Resort Shirt'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </section>

        {/* Product Collection Grid */}
        <section id="collection" className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex items-baseline justify-between gap-4 mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-[#111827]">
              {t.store.collectionHeading}
            </h2>
            <p className="text-xs sm:text-sm text-[#525866] tabular-nums">
              {t.categories[category]} · {t.store.resultsCount(filteredProducts.length)}
            </p>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E4E7EC] py-16 px-6 text-center">
              <h3 className="text-base font-bold text-[#111827]">{t.store.noResultsTitle}</h3>
              <p className="text-sm text-[#525866] mt-1.5">{t.store.noResultsHint}</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategory('all');
                }}
                className="mt-4 min-h-[42px] px-5 rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] text-white text-sm font-semibold cursor-pointer"
              >
                {t.store.clearFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  lang={lang}
                  onSelect={(prod) => setSelectedProduct(prod)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Quiet Minimal Footer */}
      <footer className="border-t border-[#E4E7EC] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#525866]">
          <p>{t.footer.note}</p>
          <div className="flex items-center gap-3">
            <span>
              {t.footer.support}: <strong className="tabular-nums text-[#111827]">{settings.supportPhone}</strong>
            </span>
          </div>
        </div>
      </footer>

      {/* Floating "Chat with Shop / ဆိုင်ရှင်ကို မေးမြန်းရန်" Button (Guest-Gated) */}
      <button
        type="button"
        onClick={() => handleOpenChatGated(true)}
        className="fixed bottom-18 md:bottom-6 right-4 sm:right-6 z-40 min-h-[48px] px-4 sm:px-5 rounded-full bg-[#111827] hover:bg-[#0F5C4D] text-white shadow-lg shadow-black/15 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">{t.store.floatingChat}</span>
      </button>

      {/* Product Detail Modal */}
      <ProductModal
        product={selectedProduct}
        lang={lang}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Cart & Checkout Drawer */}
      <CartCheckoutDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        settings={settings}
        lang={lang}
        currentUser={currentUser}
        onUpdateQty={handleUpdateCartQty}
        onPlaceOrder={handlePlaceOrder}
        onOpenOrders={() => setOrdersOpen(true)}
        onNotify={(title, tone) => addToast(title, tone)}
      />

      {/* Permanent Order History Modal */}
      <OrdersModal
        open={ordersOpen}
        onClose={() => setOrdersOpen(false)}
        orders={orders}
        lang={lang}
        currentUser={currentUser}
        onOpenAuth={() => {
          setAuthReason('default');
          setAuthOpen(true);
        }}
      />

      {/* User Profile Modal */}
      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        lang={lang}
        currentUser={currentUser}
        existingUsernames={firebaseSim.getAllUsernames()}
        onSave={handleSaveProfile}
      />

      {/* Auth & Unique @username Modal */}
      <AuthModal
        open={authOpen}
        onClose={() => {
          setAuthOpen(false);
          setPendingOpenChatMode(null);
        }}
        lang={lang}
        reason={authReason}
        initialUserNeedsUsername={authNeedsUsername}
        onSuccess={handleAuthSuccess}
        onNotify={addToast}
      />

      {/* Telegram-Style Chat Modal (Authenticated Users Only) */}
      <ChatModal
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        lang={lang}
        currentUser={currentUser}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={(threadId) => {
          firebaseSim.markThreadRead(threadId);
          setActiveThreadId(threadId);
        }}
        onBackToList={() => setActiveThreadId(null)}
        messages={activeMessages}
        allUsers={allUsers}
        onSendMessage={handleSendMessage}
        onStartDirectChat={handleStartDirectChat}
        onCreateGroup={handleCreateGroup}
        onStartCall={setActiveCall}
      />

      {/* WebRTC Voice / Video Call Preview Modal */}
      <CallModal
        session={activeCall}
        lang={lang}
        onEndCall={() => {
          setActiveCall(null);
          addToast(t.call.ended, 'info');
        }}
      />

      {/* Global Toast Stack (copy confirmation, order and auth notifications) */}
      <ToastContainer
        toasts={toasts}
        onDismiss={dismissToast}
        copyLabel={t.cart.copy}
        copiedLabel={t.cart.copied}
      />
    </div>
  );
}
