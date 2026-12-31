import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ImagePlus,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
  CreditCard,
  Truck,
} from 'lucide-react';
import {
  CartItem,
  GlobalSettings,
  Language,
  Order,
  PaymentMethod,
  UserProfile,
} from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import {
  calculateCartSubtotal,
  calculateDeliveryFee,
  formatMMK,
  validateCheckoutForm,
} from '../utils/appLogic';

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  settings: GlobalSettings;
  lang: Language;
  currentUser: UserProfile | null;
  onUpdateQty: (key: string, nextQty: number) => void;
  onPlaceOrder: (payload: {
    customerName: string;
    phone: string;
    address: string;
    paymentMethod: PaymentMethod;
    paymentProvider?: string;
    paymentScreenshotDataUrl?: string;
    subtotalMMK: number;
  }) => Order;
  onOpenOrders: () => void;
  onNotify: (title: string, tone: 'success' | 'info' | 'warning' | 'error') => void;
}

export function CartCheckoutDrawer({
  open,
  onClose,
  cart,
  settings,
  lang,
  currentUser,
  onUpdateQty,
  onPlaceOrder,
  onOpenOrders,
  onNotify,
}: CartCheckoutDrawerProps) {
  const t = TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const digitalSectionRef = useRef<HTMLDivElement | null>(null);
  const lastProfileRef = useRef<{ displayName: string; phone: string; address: string }>({
    displayName: '',
    phone: '',
    address: '',
  });

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const activeAccounts = settings.paymentAccounts.filter((a) => a.isActive);
  const [selectedProvider, setSelectedProvider] = useState<string>(
    activeAccounts[0]?.provider ?? 'KBZPay'
  );
  const [receiptDataUrl, setReceiptDataUrl] = useState<string>('');
  const [receiptFileName, setReceiptFileName] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    const nextName = currentUser.displayName || '';
    const nextPhone = currentUser.phone || '';
    const nextAddress = currentUser.defaultAddress || '';
    const prev = lastProfileRef.current;

    if (nextName !== prev.displayName) {
      setCustomerName((curr) => (!curr || curr === prev.displayName ? nextName : curr));
    }
    if (nextPhone !== prev.phone) {
      setPhone((curr) => (!curr || curr === prev.phone ? nextPhone : curr));
    }
    if (nextAddress !== prev.address) {
      setAddress((curr) => (!curr || curr === prev.address ? nextAddress : curr));
    }

    lastProfileRef.current = { displayName: nextName, phone: nextPhone, address: nextAddress };
  }, [currentUser?.displayName, currentUser?.phone, currentUser?.defaultAddress]);

  useEffect(() => {
    if (open) {
      setCompletedOrder(null);
      setErrors({});
      if (currentUser) {
        setCustomerName((prev) => prev || currentUser.displayName || '');
        setPhone((prev) => prev || currentUser.phone || '');
        setAddress((prev) => prev || currentUser.defaultAddress || '');
      }
    }
  }, [open, currentUser]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (paymentMethod === 'digital') {
      window.setTimeout(() => {
        digitalSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  }, [paymentMethod]);

  if (!open) return null;

  const subtotalMMK = calculateCartSubtotal(cart);
  const deliveryFeeMMK = calculateDeliveryFee(
    subtotalMMK,
    settings.deliveryFeeMMK,
    settings.freeDeliveryThresholdMMK
  );
  const totalMMK = subtotalMMK + deliveryFeeMMK;

  const handleCopyAccount = async (id: string, accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
    } catch {
      // Ignore if clipboard permission denied in headless browser
    }
    setCopiedId(id);
    onNotify(`${accountNumber} — ${t.cart.copied}`, 'success');
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReceiptDataUrl(reader.result);
        setErrors((prev) => {
          const next = { ...prev };
          delete next.receipt;
          return next;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateCheckoutForm(
      { customerName, phone, address },
      paymentMethod,
      receiptDataUrl
    );
    if (!result.valid) {
      const mapped: Record<string, string> = {};
      Object.entries(result.errors).forEach(([k, key]) => {
        if (key) mapped[k] = t.errors[key];
      });
      setErrors(mapped);
      if (result.errors.receipt) {
        onNotify(t.errors.receiptMissing, 'error');
      }
      return;
    }

    setErrors({});
    const order = onPlaceOrder({
      customerName,
      phone,
      address,
      paymentMethod,
      paymentProvider: paymentMethod === 'digital' ? selectedProvider : undefined,
      paymentScreenshotDataUrl: paymentMethod === 'digital' ? receiptDataUrl : undefined,
      subtotalMMK,
    });
    setCompletedOrder(order);
    setReceiptDataUrl('');
    setReceiptFileName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-lg h-full flex flex-col shadow-2xl animate-drawer-in">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-[#E4E7EC] flex items-center justify-between gap-3">
          <h2 id="cart-drawer-title" className="text-lg font-bold text-[#111827]">
            {t.cart.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.orders.close}
            className="w-9 h-9 rounded-lg hover:bg-[#F6F7F9] text-[#525866] hover:text-[#111827] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {completedOrder ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#0F5C4D]/10 text-[#0F5C4D] flex items-center justify-center">
              <Check className="w-7 h-7" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#111827]">{t.cart.orderSuccessTitle}</h3>
              <p className="text-sm text-[#525866] mt-2 max-w-xs mx-auto">
                {t.cart.orderSuccessDesc(completedOrder.orderNumber)}
              </p>
              <p className="mt-3 text-lg font-bold text-[#0F5C4D] tabular-nums">
                {formatMMK(completedOrder.totalMMK)}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 w-full max-w-xs mt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOrders();
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] text-white font-semibold text-sm cursor-pointer"
              >
                {t.cart.viewOrders}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 rounded-xl border border-[#D0D5DD] text-[#111827] font-semibold text-sm cursor-pointer"
              >
                {t.orders.close}
              </button>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F6F7F9] text-[#6B7280] flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-[#111827]">{t.cart.emptyTitle}</h3>
            <p className="text-sm text-[#525866] max-w-xs">{t.cart.emptyHint}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 min-h-[42px] px-5 rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] text-white text-sm font-semibold cursor-pointer"
            >
              {t.cart.continueShopping}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
              {/* Line Items */}
              <ul className="divide-y divide-[#F0F1F4]">
                {cart.map((item) => {
                  const title = lang === 'mm' ? item.nameMm : item.nameEn;
                  return (
                    <li key={item.key} className="py-3 first:pt-0 flex items-center gap-3.5">
                      <img
                        src={item.imageUrl}
                        alt={title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-xl object-cover bg-[#EFEFF1] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#111827] truncate">{title}</p>
                        <p className="text-xs text-[#6B7280] mt-0.5 tabular-nums">
                          {t.store.sizeLabel.split(' ')[0]}: {item.size} ·{' '}
                          {formatMMK(item.unitPriceMMK)}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center border border-[#D0D5DD] rounded-lg overflow-hidden">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                              aria-label={`Decrease quantity for ${title}`}
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#F6F7F9] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, item.quantity + 1)}
                              aria-label={`Increase quantity for ${title}`}
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#F6F7F9] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#111827] tabular-nums">
                              {formatMMK(item.unitPriceMMK * item.quantity)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 0)}
                              aria-label={`Remove ${title}`}
                              className="p-1.5 text-[#6B7280] hover:text-[#B91C1C] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Delivery Form */}
              <div className="pt-4 border-t border-[#E4E7EC] space-y-3.5">
                <h3 className="text-sm font-bold text-[#111827]">{t.cart.shippingTitle}</h3>

                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-medium text-[#525866] mb-1"
                  >
                    {t.cart.customerName}
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.cart.customerNamePlaceholder}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm outline-none"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-medium text-[#525866] mb-1"
                  >
                    {t.cart.phone}
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.cart.phonePlaceholder}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm outline-none tabular-nums"
                  />
                  {errors.phone && <p className="mt-1 text-xs text-[#B91C1C]">{errors.phone}</p>}
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-medium text-[#525866] mb-1"
                  >
                    {t.cart.address}
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t.cart.addressPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0D5DD] focus:border-[#0F5C4D] text-sm outline-none resize-none"
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors.address}</p>
                  )}
                </div>
              </div>

              {/* Payment Method */}
              <div className="pt-4 border-t border-[#E4E7EC] space-y-3">
                <h3 className="text-sm font-bold text-[#111827]">{t.cart.paymentMethod}</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('cod');
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.receipt;
                        return next;
                      });
                    }}
                    aria-pressed={paymentMethod === 'cod'}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#0F5C4D] bg-[#0F5C4D]/5'
                        : 'border-[#D0D5DD] hover:border-[#111827]/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#111827]">
                      <Truck className="w-4 h-4 text-[#0F5C4D]" aria-hidden="true" />
                      <span>{t.cart.cod}</span>
                    </div>
                    <p className="text-[11px] text-[#525866] mt-1">{t.cart.codDesc}</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('digital')}
                    aria-pressed={paymentMethod === 'digital'}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'digital'
                        ? 'border-[#0F5C4D] bg-[#0F5C4D]/5'
                        : 'border-[#D0D5DD] hover:border-[#111827]/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#111827]">
                      <CreditCard className="w-4 h-4 text-[#0F5C4D]" aria-hidden="true" />
                      <span>{t.cart.digital}</span>
                    </div>
                    <p className="text-[11px] text-[#525866] mt-1">{t.cart.digitalDesc}</p>
                  </button>
                </div>

                {/* Digital Payment Accounts from settings/global */}
                {paymentMethod === 'digital' && (
                  <div ref={digitalSectionRef} className="space-y-3 pt-1">
                    <p className="text-xs text-[#525866]">{t.cart.selectAccountHint}</p>

                    <div className="space-y-2">
                      {activeAccounts.map((acc) => {
                        const isSelected = selectedProvider === acc.provider;
                        return (
                          <div
                            key={acc.id}
                            className={`rounded-xl border p-3 flex items-center justify-between gap-3 transition-colors ${
                              isSelected
                                ? 'border-[#0F5C4D] bg-[#0F5C4D]/[0.03]'
                                : 'border-[#E4E7EC] bg-[#F9FAFB]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedProvider(acc.provider)}
                              className="flex-1 text-left cursor-pointer min-w-0"
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: acc.accentColor }}
                                />
                                <span className="text-sm font-bold text-[#111827]">
                                  {acc.provider}
                                </span>
                                <span className="text-xs text-[#525866] truncate">
                                  · {acc.accountName}
                                </span>
                              </div>
                              <p className="mt-1 pl-4 text-sm font-semibold text-[#111827] tabular-nums">
                                {acc.accountNumber}
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleCopyAccount(acc.id, acc.accountNumber)}
                              aria-label={`${t.cart.copy} ${acc.provider} ${acc.accountNumber}`}
                              className="min-h-[34px] px-3 rounded-lg border border-[#D0D5DD] bg-white hover:bg-[#F6F7F9] text-xs font-semibold text-[#111827] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                            >
                              {copiedId === acc.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#0F5C4D]" aria-hidden="true" />
                                  {t.cart.copied}
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                  {t.cart.copy}
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Mandatory Payment Screenshot Upload */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="payment-screenshot-input"
                          className="text-xs font-semibold text-[#111827]"
                        >
                          {t.cart.receiptTitle}
                        </label>
                        <span className="text-[11px] font-medium text-[#B45309]">
                          {t.cart.receiptRequired}
                        </span>
                      </div>

                      <input
                        ref={fileInputRef}
                        id="payment-screenshot-input"
                        type="file"
                        accept="image/*"
                        onChange={handleReceiptChange}
                        className="sr-only"
                      />

                      {receiptDataUrl ? (
                        <div className="rounded-xl border border-[#0F5C4D]/40 bg-[#0F5C4D]/[0.03] p-3 flex items-center gap-3">
                          <img
                            src={receiptDataUrl}
                            alt={t.cart.receiptTitle}
                            className="w-16 h-16 rounded-lg object-cover border border-[#E4E7EC] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#111827] truncate">
                              {receiptFileName || 'receipt.png'}
                            </p>
                            <p className="text-[11px] text-[#0F5C4D] mt-0.5 flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Ready to submit
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setReceiptDataUrl('');
                              setReceiptFileName('');
                              if (fileInputRef.current) fileInputRef.current.value = '';
                            }}
                            className="text-xs font-semibold text-[#B91C1C] hover:underline shrink-0 cursor-pointer"
                          >
                            {t.cart.removeReceipt}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className={`w-full rounded-xl border border-dashed py-5 px-4 flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer ${
                            errors.receipt
                              ? 'border-[#B91C1C] bg-[#FEF2F2] text-[#991B1B]'
                              : 'border-[#D0D5DD] hover:border-[#0F5C4D] bg-[#F9FAFB] text-[#525866]'
                          }`}
                        >
                          <ImagePlus className="w-5 h-5" aria-hidden="true" />
                          <span className="text-xs font-semibold text-[#111827]">
                            {t.cart.uploadReceipt}
                          </span>
                          <span className="text-[11px] text-[#6B7280]">{t.cart.receiptHint}</span>
                        </button>
                      )}

                      {errors.receipt && (
                        <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                          {errors.receipt}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Checkout Footer */}
            <div className="px-5 py-4 border-t border-[#E4E7EC] bg-white space-y-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#525866]">
                  <span>{t.cart.subtotal}</span>
                  <span className="tabular-nums font-medium">{formatMMK(subtotalMMK)}</span>
                </div>
                <div className="flex justify-between text-[#525866]">
                  <span>{t.cart.delivery}</span>
                  <span className="tabular-nums font-medium">
                    {deliveryFeeMMK === 0 ? t.cart.free : formatMMK(deliveryFeeMMK)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#F0F1F4] flex justify-between text-base font-bold text-[#111827]">
                  <span>{t.cart.total}</span>
                  <span className="tabular-nums text-[#0F5C4D]">{formatMMK(totalMMK)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                {t.cart.placeOrder} · {formatMMK(totalMMK)}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
