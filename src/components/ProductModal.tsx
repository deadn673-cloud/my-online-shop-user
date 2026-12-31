import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, X, Check } from 'lucide-react';
import { Language, Product, SizeKey } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { formatMMK, getProductPriceForSize } from '../utils/appLogic';

interface ProductModalProps {
  product: Product | null;
  lang: Language;
  onClose: () => void;
  onAddToCart: (product: Product, size: SizeKey, qty: number, openCart?: boolean) => void;
}

export function ProductModal({ product, lang, onClose, onAddToCart }: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<SizeKey>('M');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFlash, setAddedFlash] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.availableSizes.includes('M') ? 'M' : product.availableSizes[0]);
      setQuantity(1);
      setAddedFlash(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const t = TRANSLATIONS[lang];
  const title = lang === 'mm' ? product.nameMm : product.nameEn;
  const description = lang === 'mm' ? product.descriptionMm : product.descriptionEn;
  const material = lang === 'mm' ? product.materialMm : product.materialEn;
  const exactUnitPrice = getProductPriceForSize(product, selectedSize);
  const lineTotal = exactUnitPrice * quantity;

  const handleAdd = (buyNow = false) => {
    onAddToCart(product, selectedSize, quantity, buyNow);
    if (!buyNow) {
      setAddedFlash(true);
      window.setTimeout(() => setAddedFlash(false), 1200);
    } else {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full sm:max-w-3xl max-h-[92vh] rounded-t-3xl sm:rounded-2xl overflow-hidden flex flex-col sm:grid sm:grid-cols-12 shadow-2xl animate-modal-in">
        {/* Image side */}
        <div className="relative sm:col-span-6 bg-[#EFEFF1] aspect-[4/3] sm:aspect-auto sm:min-h-[420px]">
          <img
            src={product.imageUrl}
            alt={title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.orders.close}
            className="sm:hidden absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 text-[#111827] flex items-center justify-center shadow-sm cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Contiguous purchase module */}
        <div className="sm:col-span-6 p-5 sm:p-6 overflow-y-auto flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                <span>{t.categories[product.category]}</span>
                <span aria-hidden="true">·</span>
                <span>{product.sku}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#0F5C4D] font-medium">
                  {t.store.inStock(product.stockCount)}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.orders.close}
                className="hidden sm:flex w-8 h-8 rounded-lg hover:bg-[#F6F7F9] text-[#525866] hover:text-[#111827] items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <h2
              id="product-modal-title"
              className="mt-2 text-xl sm:text-2xl font-bold text-[#111827] leading-snug"
            >
              {title}
            </h2>

            {/* Dynamic Exact Price Readout */}
            <div className="mt-3 pb-4 border-b border-[#E4E7EC]">
              <p
                className="text-2xl font-bold text-[#0F5C4D] tabular-nums"
                data-testid="modal-dynamic-price"
              >
                {formatMMK(exactUnitPrice)}
              </p>
              <p className="text-xs text-[#6B7280] mt-0.5">
                {t.store.priceExactNote} · {selectedSize}
              </p>
            </div>

            <p className="mt-4 text-sm text-[#525866] leading-relaxed">{description}</p>
            <p className="mt-2 text-xs text-[#6B7280]">
              {t.store.material}: <span className="text-[#111827] font-medium">{material}</span>
            </p>

            {/* Size Selector (S, M, L, XL) */}
            <div className="mt-5">
              <p className="text-xs font-semibold text-[#111827] mb-2">{t.store.sizeLabel}</p>
              <div className="grid grid-cols-4 gap-2">
                {product.availableSizes.map((size) => {
                  const active = selectedSize === size;
                  const sizePrice = getProductPriceForSize(product, size);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={active}
                      className={`min-h-[52px] rounded-xl border px-2 py-2 flex flex-col items-center justify-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0F5C4D] text-white border-[#0F5C4D]'
                          : 'bg-white text-[#111827] border-[#D0D5DD] hover:border-[#0F5C4D]'
                      }`}
                    >
                      <span className="text-sm font-bold leading-none">{size}</span>
                      <span
                        className={`text-[10px] tabular-nums mt-1 leading-none ${
                          active ? 'text-white/85' : 'text-[#6B7280]'
                        }`}
                      >
                        {sizePrice.toLocaleString('en-US')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="mt-5 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[#111827]">{t.store.quantityLabel}</span>
              <div className="inline-flex items-center border border-[#D0D5DD] rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center hover:bg-[#F6F7F9] text-[#111827] cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums text-[#111827]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stockCount, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center hover:bg-[#F6F7F9] text-[#111827] cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4E7EC] flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-[#525866]">{t.cart.total}</span>
              <span className="font-bold text-[#111827] tabular-nums">{formatMMK(lineTotal)}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleAdd(false)}
                className="min-h-[46px] rounded-xl border border-[#0F5C4D] text-[#0F5C4D] hover:bg-[#0F5C4D]/5 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {addedFlash ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    {t.cart.copied}
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    {t.store.addToCart}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleAdd(true)}
                className="min-h-[46px] rounded-xl bg-[#0F5C4D] hover:bg-[#0A463A] text-white font-semibold text-sm inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                {t.store.buyNow}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
