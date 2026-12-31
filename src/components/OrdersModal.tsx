import { useEffect } from 'react';
import { Package, X, Radio } from 'lucide-react';
import { Language, Order, UserProfile } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import {
  ORDER_STATUS_SEQUENCE,
  formatMMK,
  getOrderStatusIndex,
} from '../utils/appLogic';

interface OrdersModalProps {
  open: boolean;
  onClose: () => void;
  orders: Order[];
  lang: Language;
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
}

export function OrdersModal({
  open,
  onClose,
  orders,
  lang,
  currentUser,
  onOpenAuth,
}: OrdersModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const t = TRANSLATIONS[lang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="orders-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full sm:max-w-2xl max-h-[88vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl animate-modal-in">
        <div className="px-5 py-4 border-b border-[#E4E7EC] flex items-center justify-between gap-3">
          <div>
            <h2 id="orders-modal-title" className="text-lg font-bold text-[#111827]">
              {t.orders.title}
            </h2>
            <p className="text-xs text-[#0F5C4D] flex items-center gap-1.5 mt-0.5">
              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.orders.liveUpdatesHint}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.orders.close}
            className="w-9 h-9 rounded-lg hover:bg-[#F6F7F9] text-[#525866] hover:text-[#111827] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {!currentUser ? (
            <div className="py-12 text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#F6F7F9] text-[#6B7280] flex items-center justify-center">
                <Package className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-[#111827]">{t.orders.loginPromptTitle}</h3>
              <p className="text-sm text-[#525866] max-w-sm">{t.orders.loginPromptDesc}</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="mt-2 min-h-[44px] px-5 rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] text-white text-sm font-semibold cursor-pointer"
              >
                {t.nav.login}
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#F6F7F9] text-[#6B7280] flex items-center justify-center">
                <Package className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-[#111827]">{t.orders.emptyTitle}</h3>
              <p className="text-sm text-[#525866] max-w-sm">{t.orders.emptyHint}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const statusIndex = getOrderStatusIndex(order.status);
                const latestEvent = order.statusHistory[order.statusHistory.length - 1];
                const formattedDate = new Date(order.createdAt).toLocaleString(
                  lang === 'mm' ? 'en-US' : 'en-US',
                  { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
                );

                return (
                  <article
                    key={order.id}
                    className="rounded-2xl border border-[#E4E7EC] bg-white p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#F0F1F4]">
                      <div>
                        <p className="text-sm font-bold text-[#111827] tabular-nums">
                          {t.orders.orderNo} #{order.orderNumber}
                        </p>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                          {formattedDate} ·{' '}
                          {order.paymentMethod === 'digital'
                            ? `${order.paymentProvider || t.cart.digital}`
                            : t.cart.cod}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-[#0F5C4D]">
                          {t.orderStatuses[order.status]}
                        </p>
                        {latestEvent && (
                          <p className="text-[11px] text-[#6B7280] mt-0.5">
                            {lang === 'mm' ? latestEvent.noteMm : latestEvent.noteEn}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Live Order Status Progress Track */}
                    <div>
                      <div className="grid grid-cols-5 gap-1.5">
                        {ORDER_STATUS_SEQUENCE.map((step, i) => {
                          const done = i <= statusIndex;
                          return (
                            <div key={step} className="space-y-1.5">
                              <div
                                className={`h-1.5 rounded-full transition-colors ${
                                  done ? 'bg-[#0F5C4D]' : 'bg-[#E4E7EC]'
                                }`}
                              />
                              <p
                                className={`text-[10px] leading-tight text-center truncate ${
                                  done ? 'text-[#111827] font-semibold' : 'text-[#9CA3AF]'
                                }`}
                              >
                                {t.orderStatuses[step]}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Items */}
                    <ul className="space-y-2.5">
                      {order.items.map((item, idx) => {
                        const name = lang === 'mm' ? item.nameMm : item.nameEn;
                        return (
                          <li
                            key={`${order.id}_${idx}`}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={item.imageUrl}
                                alt={name}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 rounded-lg object-cover bg-[#EFEFF1] shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-medium text-[#111827] truncate">{name}</p>
                                <p className="text-xs text-[#6B7280] tabular-nums">
                                  {item.size} × {item.quantity}
                                </p>
                              </div>
                            </div>
                            <span className="tabular-nums font-medium text-[#111827] shrink-0">
                              {formatMMK(item.unitPriceMMK * item.quantity)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="pt-3 border-t border-[#F0F1F4] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {order.paymentScreenshotDataUrl && (
                          <div className="flex items-center gap-2">
                            <img
                              src={order.paymentScreenshotDataUrl}
                              alt={t.orders.receipt}
                              className="w-9 h-9 rounded-md object-cover border border-[#E4E7EC]"
                            />
                            <span className="text-xs text-[#525866]">{t.orders.receipt}</span>
                          </div>
                        )}
                        <span className="text-xs text-[#6B7280] truncate">{order.address}</span>
                      </div>

                      <p className="text-sm font-bold text-[#111827] tabular-nums">
                        {t.orders.total}:{' '}
                        <span className="text-[#0F5C4D]">{formatMMK(order.totalMMK)}</span>
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
