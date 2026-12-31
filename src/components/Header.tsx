import {
  MessageCircle,
  Package,
  Search,
  ShoppingBag,
  User,
  LogOut,
  Globe,
  X,
} from 'lucide-react';
import { Language, ProductCategory, UserProfile } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

interface HeaderProps {
  shopName: string;
  lang: Language;
  onToggleLang: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  category: ProductCategory;
  onCategoryChange: (cat: ProductCategory) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenChat: () => void;
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  ordersCount: number;
}

const CATEGORIES: ProductCategory[] = ['all', 'men', 'women', 'accessories'];

export function Header({
  shopName,
  lang,
  onToggleLang,
  searchQuery,
  onSearchChange,
  category,
  onCategoryChange,
  cartCount,
  onOpenCart,
  onOpenOrders,
  onOpenChat,
  currentUser,
  onOpenAuth,
  onSignOut,
  ordersCount,
}: HeaderProps) {
  const t = TRANSLATIONS[lang];

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Single-line Shop Name wordmark from settings/global */}
          <a
            href="#top"
            className="font-display text-lg md:text-xl font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0"
          >
            {shopName}
          </a>

          {/* Zone 2: Desktop primary navigation */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#525866]"
            aria-label="Primary navigation"
          >
            <button
              type="button"
              onClick={onOpenOrders}
              className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <Package className="w-4 h-4" aria-hidden="true" />
              <span>{t.nav.orders}</span>
              {ordersCount > 0 && (
                <span className="tabular-nums text-xs text-[#0F5C4D] font-semibold">
                  ({ordersCount})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenChat}
              className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{t.nav.chat}</span>
            </button>
          </nav>

          {/* Zone 3: Language Switcher, Account, Cart */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label={`Switch language to ${lang === 'mm' ? 'English' : 'Burmese'}`}
              className="min-h-[38px] px-2.5 rounded-lg border border-[#E4E7EC] hover:border-[#111827]/30 text-xs font-semibold text-[#111827] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#0F5C4D]" aria-hidden="true" />
              <span>{lang === 'mm' ? 'MM / EN' : 'EN / MM'}</span>
            </button>

            {currentUser ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F6F7F9] text-xs font-medium text-[#111827] max-w-[140px]"
                  title={currentUser.username ? `@${currentUser.username}` : currentUser.displayName}
                >
                  <span
                    className="w-5 h-5 rounded-full text-[10px] font-bold text-white flex items-center justify-center shrink-0"
                    style={{ backgroundColor: currentUser.photoColor }}
                  >
                    {currentUser.initials}
                  </span>
                  <span className="truncate">
                    {currentUser.username ? `@${currentUser.username}` : currentUser.displayName}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  aria-label={t.nav.logout}
                  title={t.nav.logout}
                  className="min-h-[38px] min-w-[38px] rounded-lg hover:bg-[#F6F7F9] text-[#525866] hover:text-[#111827] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="hidden sm:inline-flex min-h-[38px] px-3 rounded-lg border border-[#E4E7EC] hover:border-[#111827]/30 text-xs font-semibold text-[#111827] items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.nav.login}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`${t.nav.cart} (${cartCount})`}
              className="relative min-h-[38px] px-3 rounded-lg bg-[#0F5C4D] hover:bg-[#0A463A] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.nav.cart}</span>
              <span
                className="tabular-nums min-w-[20px] h-5 px-1.5 rounded-md bg-white text-[#0F5C4D] text-[11px] font-bold inline-flex items-center justify-center"
                data-testid="cart-badge-count"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Search & Category Filter Toolbar below the sticky top bar */}
      <div className="bg-white border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#F6F7F9] rounded-xl overflow-x-auto no-scrollbar shrink-0">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryChange(cat)}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#111827] shadow-sm'
                      : 'text-[#525866] hover:text-[#111827]'
                  }`}
                  aria-pressed={active}
                >
                  {t.categories[cat]}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-80">
            <label htmlFor="store-search" className="sr-only">
              {t.store.searchPlaceholder}
            </label>
            <Search
              className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="store-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.store.searchPlaceholder}
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-[#F6F7F9] border border-transparent focus:border-[#0F5C4D] focus:bg-white text-sm text-[#111827] placeholder:text-[#6B7280] outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={t.store.clearFilters}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#111827] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar (compact 56px + top 56px = 112px < 15% of 844px) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E4E7EC] pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-4 h-14 items-center">
          <a
            href="#collection"
            className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#0F5C4D]"
          >
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            <span className="text-[10px] font-medium leading-none">{t.nav.shop}</span>
          </a>

          <button
            type="button"
            onClick={onOpenOrders}
            className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#525866] cursor-pointer"
          >
            <Package className="w-5 h-5" aria-hidden="true" />
            <span className="text-[10px] font-medium leading-none truncate max-w-[78px]">
              {lang === 'mm' ? 'အော်ဒါများ' : 'Orders'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenChat}
            className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#525866] cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
            <span className="text-[10px] font-medium leading-none">{t.nav.chat}</span>
          </button>

          <button
            type="button"
            onClick={currentUser ? onSignOut : onOpenAuth}
            className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#525866] cursor-pointer"
          >
            <User className="w-5 h-5" aria-hidden="true" />
            <span className="text-[10px] font-medium leading-none truncate max-w-[78px]">
              {currentUser ? t.nav.logout : t.nav.login}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
