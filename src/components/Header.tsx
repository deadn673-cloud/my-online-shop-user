import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Globe,
  LogOut,
  MessageCircle,
  Package,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { Language, ProductCategory, UserProfile } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { UserAvatar } from './UserAvatar';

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
  onOpenProfile: () => void;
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
  onOpenProfile,
  onSignOut,
  ordersCount,
}: HeaderProps) {
  const t = TRANSLATIONS[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!currentUser) {
      setMenuOpen(false);
    }
  }, [currentUser]);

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
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-label={`${currentUser.displayName} ${t.nav.account}`}
                  data-testid="profile-menu-trigger"
                  className="min-h-[38px] min-w-[38px] p-1 sm:pl-1 sm:pr-2.5 rounded-full border border-[#E4E7EC] hover:border-[#0F5C4D]/50 bg-white hover:bg-[#F9FAFB] inline-flex items-center justify-center sm:justify-start gap-2 transition-colors cursor-pointer max-w-[180px]"
                >
                  <UserAvatar
                    photoUrl={currentUser.photoUrl}
                    initials={currentUser.initials}
                    color={currentUser.photoColor}
                    name={currentUser.displayName}
                    sizeClass="w-7 h-7"
                    textClass="text-[11px]"
                  />
                  <span className="hidden sm:inline text-xs font-semibold text-[#111827] truncate max-w-[104px]">
                    {currentUser.displayName}
                  </span>
                  <ChevronDown
                    className={`hidden sm:inline w-3.5 h-3.5 text-[#525866] transition-transform shrink-0 ${
                      menuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    aria-label={t.nav.account}
                    className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-[#E4E7EC] shadow-xl shadow-black/10 overflow-hidden z-50 animate-fade-in"
                  >
                    <div className="px-4 py-3 border-b border-[#F0F1F4] flex items-center gap-3">
                      <UserAvatar
                        photoUrl={currentUser.photoUrl}
                        initials={currentUser.initials}
                        color={currentUser.photoColor}
                        name={currentUser.displayName}
                        sizeClass="w-10 h-10"
                        textClass="text-xs"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#111827] truncate">
                          {currentUser.displayName}
                        </p>
                        <p className="text-xs text-[#0F5C4D] font-medium truncate">
                          {currentUser.username ? `@${currentUser.username}` : currentUser.email}
                        </p>
                      </div>
                    </div>

                    <div className="p-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenProfile();
                        }}
                        className="w-full min-h-[40px] px-3 rounded-xl hover:bg-[#F6F7F9] text-left text-sm font-medium text-[#111827] flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <User className="w-4 h-4 text-[#0F5C4D] shrink-0" aria-hidden="true" />
                        <span className="truncate">{t.nav.profile}</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenOrders();
                        }}
                        className="w-full min-h-[40px] px-3 rounded-xl hover:bg-[#F6F7F9] text-left text-sm font-medium text-[#111827] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Package className="w-4 h-4 text-[#0F5C4D] shrink-0" aria-hidden="true" />
                          <span className="truncate">{t.nav.orders}</span>
                        </span>
                        {ordersCount > 0 && (
                          <span className="tabular-nums text-xs font-semibold text-[#0F5C4D] shrink-0">
                            {ordersCount}
                          </span>
                        )}
                      </button>

                      <div className="my-1 border-t border-[#F0F1F4]" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onSignOut();
                        }}
                        className="w-full min-h-[40px] px-3 rounded-xl hover:bg-[#FEF2F2] text-left text-sm font-medium text-[#B91C1C] flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{t.nav.logout}</span>
                      </button>
                    </div>
                  </div>
                )}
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
            onClick={currentUser ? onOpenProfile : onOpenAuth}
            className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#525866] cursor-pointer"
          >
            {currentUser ? (
              <UserAvatar
                photoUrl={currentUser.photoUrl}
                initials={currentUser.initials}
                color={currentUser.photoColor}
                name={currentUser.displayName}
                sizeClass="w-5 h-5"
                textClass="text-[9px]"
              />
            ) : (
              <User className="w-5 h-5" aria-hidden="true" />
            )}
            <span className="text-[10px] font-medium leading-none truncate max-w-[78px]">
              {currentUser ? (lang === 'mm' ? 'ပရိုဖိုင်' : 'Profile') : t.nav.login}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
