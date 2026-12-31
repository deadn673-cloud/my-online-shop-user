import { useState } from 'react';
import { Language, Product } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { formatMMK, getProductMinMaxPrice } from '../utils/appLogic';

interface ProductCardProps {
  product: Product;
  lang: Language;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, lang, onSelect }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const t = TRANSLATIONS[lang];
  const { min, max } = getProductMinMaxPrice(product);
  const title = lang === 'mm' ? product.nameMm : product.nameEn;
  const material = lang === 'mm' ? product.materialMm : product.materialEn;

  return (
    <article className="group bg-white rounded-2xl border border-[#E4E7EC] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="text-left flex flex-col flex-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D] focus-visible:ring-inset"
        aria-label={`${title} — ${t.store.viewDetails}`}
      >
        <div className="relative aspect-[4/3] w-full bg-[#EFEFF1] overflow-hidden">
          {!imgError ? (
            <img
              src={product.imageUrl}
              alt={title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F3F4F6] to-[#E5E7EB] p-6 text-center">
              <span className="text-sm font-medium text-[#525866]">{title}</span>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
          <div>
            {/* Zero-pill quiet metadata */}
            <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
              <span>{t.categories[product.category]}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{material}</span>
            </div>

            <h3 className="mt-1.5 text-base font-semibold text-[#111827] leading-snug line-clamp-2">
              {title}
            </h3>
          </div>

          <div className="pt-3 border-t border-[#F0F1F4] flex items-baseline justify-between gap-2">
            <div>
              <p className="text-[11px] text-[#6B7280] leading-none">{t.store.startingFrom}</p>
              <p className="mt-1 text-sm sm:text-[15px] font-bold text-[#111827] tabular-nums">
                {formatMMK(min)}
                {max > min && (
                  <span className="font-normal text-[#6B7280] text-xs"> – {formatMMK(max)}</span>
                )}
              </p>
            </div>

            <span className="text-xs font-semibold text-[#0F5C4D] whitespace-nowrap shrink-0 group-hover:underline">
              {t.store.selectSizeHint}
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}
