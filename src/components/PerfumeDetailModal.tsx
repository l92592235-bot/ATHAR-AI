import {useState} from 'react';
import {ShoppingBag, X} from 'lucide-react';
import type {Perfume} from '../types/fragrance';
import {playInteractiveSound} from '../utils/sound';
import {PerfumeVisual} from './PerfumeVisual';

interface PerfumeDetailModalProps {
  perfume: Perfume | null;
  onClose: () => void;
  onAddToBag: (perfume: Perfume, sizeMl: number, priceSar: number) => void;
}

export function PerfumeDetailModal({
  perfume,
  onClose,
  onAddToBag,
}: PerfumeDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<number | null>(null);

  if (!perfume) return null;

  const isAvailable = perfume.inStock !== false;
  const activeVariant =
    perfume.variants.find((v) => v.sizeMl === selectedSize) ||
    perfume.variants[perfume.variants.length - 1];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#D4AF37]/30 bg-[#14110F] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق التفاصيل"
          className="absolute left-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/25 bg-[#0B0908]/85 text-[#F5EFE6] transition-colors hover:border-[#D4AF37] hover:text-[#F3E5AB]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="lg:col-span-5">
            <PerfumeVisual
              perfume={perfume}
              className="h-80 w-full sm:h-96 lg:h-full lg:min-h-[460px]"
            />
          </div>

          <div className="flex min-w-0 flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <p className="text-xs text-[#D4AF37]">
                {perfume.audienceLabel} · {perfume.familyLabel} · {perfume.concentration} · {perfume.origin}
              </p>
              <h2
                id="pdp-title"
                className="mt-2 font-display text-3xl font-bold text-[#F3E5AB]"
              >
                {perfume.nameAr}
              </h2>
              <p className="mt-0.5 text-xs text-[#A69D91]">{perfume.nameEn}</p>

              <p className="mt-4 text-sm leading-relaxed text-[#E2D9CC] sm:text-base">
                {perfume.shortStory}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 border-y border-[#D4AF37]/15 py-5 sm:grid-cols-3">
                <div>
                  <h3 className="text-xs font-semibold text-[#D4AF37]">الافتتاحية</h3>
                  <p className="mt-1 text-sm text-[#F5EFE6]">{perfume.notes.top.join(' · ')}</p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#D4AF37]">قلب العطر</h3>
                  <p className="mt-1 text-sm text-[#F5EFE6]">{perfume.notes.heart.join(' · ')}</p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#D4AF37]">القاعدة</h3>
                  <p className="mt-1 text-sm text-[#F5EFE6]">{perfume.notes.base.join(' · ')}</p>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-[#A69D91]">
                <p>الثبات والفوحان: {perfume.sillageLevel}</p>
                <p>الوقت الأنسب: {perfume.bestTime}</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 rounded-xl border border-[#D4AF37]/25 bg-[#0B0908] p-1">
                  {perfume.variants.map((variant) => {
                    const active = variant.sizeMl === activeVariant.sizeMl;
                    return (
                      <button
                        key={variant.sizeMl}
                        type="button"
                        onClick={() => {
                          playInteractiveSound('tap');
                          setSelectedSize(variant.sizeMl);
                        }}
                        className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold tabular-nums transition-all active:scale-95 ${
                          active
                            ? 'bg-[#D4AF37] text-[#0B0908]'
                            : 'text-[#A69D91] hover:text-[#F5EFE6]'
                        }`}
                      >
                        {variant.sizeMl} مل
                      </button>
                    );
                  })}
                </div>
                <span className="whitespace-nowrap text-xl font-bold tabular-nums text-[#F3E5AB]">
                  {activeVariant.priceSar} ر.س
                </span>
              </div>

              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => {
                  playInteractiveSound('advance');
                  onAddToBag(perfume, activeVariant.sizeMl, activeVariant.priceSar);
                  onClose();
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F4B942] to-[#FFD166] px-6 py-2.5 text-sm font-bold text-[#1A1002] transition-all hover:brightness-105 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-none disabled:bg-white/10 disabled:text-[#A69D91]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{isAvailable ? 'إضافة إلى الحقيبة' : 'نفد من المخزون'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
