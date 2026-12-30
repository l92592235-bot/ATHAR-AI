import {useState} from 'react';
import {ShoppingBag} from 'lucide-react';
import {AUDIENCE_FILTERS, FAMILY_FILTERS} from '../data/perfumes';
import type {AudienceKey, Perfume, ScentFamilyKey} from '../types/fragrance';
import {playInteractiveSound} from '../utils/sound';
import {PerfumeVisual} from './PerfumeVisual';

interface CollectionCatalogProps {
  perfumes: Perfume[];
  onAddToBag: (perfume: Perfume, sizeMl: number, priceSar: number) => void;
  onInspectPerfume: (perfume: Perfume) => void;
  onBackToConsultant: () => void;
}

export function CollectionCatalog({
  perfumes,
  onAddToBag,
  onInspectPerfume,
  onBackToConsultant,
}: CollectionCatalogProps) {
  const [activeAudience, setActiveAudience] = useState<'all' | AudienceKey>('all');
  const [activeFamilies, setActiveFamilies] = useState<ScentFamilyKey[]>([]);

  const filteredPerfumes = perfumes.filter((item) => {
    const matchesAudience =
      activeAudience === 'all' || item.audienceKey === activeAudience;
    const matchesFamily =
      activeFamilies.length === 0 || activeFamilies.includes(item.familyKey);
    return matchesAudience && matchesFamily;
  });

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
      <div className="flex flex-col gap-6 border-b border-[#D4AF37]/15 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-[#D4AF37]">مختارات المتجر الحصرية</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#F3E5AB] sm:text-4xl">
            مجموعة العطور والنفحات الشرقية
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A69D91]">
            توليفات منتقاة من أندر أنواع العود والعنبر والورد الطائفي، جاهزة للتجربة أو الطلب المباشر.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playInteractiveSound('tap');
            onBackToConsultant();
          }}
          className="min-h-[42px] self-start whitespace-nowrap rounded-2xl border border-[#D4AF37]/40 px-4 py-2 text-xs font-semibold text-[#F3E5AB] transition-all hover:bg-[#D4AF37] hover:text-[#0B0908] active:scale-[0.97] lg:self-auto"
        >
          العودة للمستشار التفاعلي
        </button>
      </div>

      {/* Interactive Audience & Family Filter Tabs */}
      <div className="mt-6 flex flex-col gap-3.5 rounded-2xl border border-[#D4AF37]/15 bg-[#110E0C]/80 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="ml-2 text-xs font-semibold text-[#D4AF37]">الفئة:</span>
          {AUDIENCE_FILTERS.map((filter) => {
            const isActive = activeAudience === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => {
                  playInteractiveSound('select');
                  setActiveAudience(filter.key);
                }}
                className={`min-h-[40px] whitespace-nowrap rounded-2xl px-4 py-2 text-xs font-semibold transition-all active:scale-[0.96] ${
                  isActive
                    ? 'bg-gradient-to-r from-[#8A1C3C] to-[#EC5B78] text-white shadow-[0_6px_16px_rgba(236,91,120,0.28)]'
                    : 'border border-[#D4AF37]/25 bg-[#14110F] text-[#A69D91] hover:border-[#D4AF37]/60 hover:text-[#F5EFE6]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[#D4AF37]/10 pt-3">
          <span className="ml-2 text-xs font-semibold text-[#D4AF37]">
            النفحات (متعدد):
          </span>
          {FAMILY_FILTERS.map((filter) => {
            const isActive =
              filter.key === 'all'
                ? activeFamilies.length === 0
                : activeFamilies.includes(filter.key);
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => {
                  playInteractiveSound('select');
                  if (filter.key === 'all') {
                    setActiveFamilies([]);
                  } else {
                    const familyKey = filter.key;
                    setActiveFamilies((prev) =>
                      prev.includes(familyKey)
                        ? prev.filter((item) => item !== familyKey)
                        : [...prev, familyKey],
                    );
                  }
                }}
                className={`min-h-[38px] whitespace-nowrap rounded-2xl px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-[0.96] ${
                  isActive
                    ? 'bg-gradient-to-r from-[#D4AF37] via-[#F4B942] to-[#FFD166] text-[#1A1002] shadow-[0_6px_16px_rgba(244,185,66,0.25)]'
                    : 'border border-[#D4AF37]/25 bg-[#14110F] text-[#A69D91] hover:border-[#D4AF37]/60 hover:text-[#F5EFE6]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Column Uniform Product Grid */}
      {filteredPerfumes.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#D4AF37]/25 bg-[#14110F] p-10 text-center">
          <p className="font-display text-2xl font-bold text-[#F3E5AB]">
            لا توجد عطور مطابقة لهذا التصنيف معاً
          </p>
          <p className="mt-2 text-sm text-[#A69D91]">
            جرّب اختيار «الجميع» أو تغيير العائلة العطرية لاستعراض باقي المختارات.
          </p>
          <button
            type="button"
            onClick={() => {
              playInteractiveSound('tap');
              setActiveAudience('all');
              setActiveFamilies([]);
            }}
            className="mt-5 min-h-[42px] rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F4B942] to-[#FFD166] px-5 py-2 text-xs font-bold text-[#1A1002] transition-all active:scale-[0.97]"
          >
            عرض جميع العطور
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredPerfumes.map((perfume) => {
            const isAvailable = perfume.inStock !== false;
            const defaultVariant = perfume.variants[perfume.variants.length - 1];
            const cardAccent =
              perfume.flaconTone === 'amber'
                ? 'border-[#F4B942]/35 bg-gradient-to-b from-[#2A1B0A]/90 to-[#14110F] hover:border-[#FFD166]/70'
                : perfume.flaconTone === 'crimson'
                  ? 'border-[#EC5B78]/35 bg-gradient-to-b from-[#2E0E18]/90 to-[#14110F] hover:border-[#FF8FA3]/70'
                  : perfume.flaconTone === 'emerald'
                    ? 'border-[#34D399]/35 bg-gradient-to-b from-[#0B2B20]/90 to-[#14110F] hover:border-[#6EE7B7]/70'
                    : perfume.flaconTone === 'citrus'
                      ? 'border-[#A3C941]/35 bg-gradient-to-b from-[#212A0D]/90 to-[#14110F] hover:border-[#D2F070]/70'
                      : perfume.flaconTone === 'cobalt'
                        ? 'border-[#4EA8DE]/35 bg-gradient-to-b from-[#0D213B]/90 to-[#14110F] hover:border-[#8FD3FE]/70'
                        : perfume.flaconTone === 'gourmand'
                          ? 'border-[#B983FF]/35 bg-gradient-to-b from-[#281533]/90 to-[#14110F] hover:border-[#D4B2FF]/70'
                          : perfume.flaconTone === 'copper'
                            ? 'border-[#F9844A]/35 bg-gradient-to-b from-[#2B140C]/90 to-[#14110F] hover:border-[#FFB088]/70'
                            : perfume.flaconTone === 'ivory'
                              ? 'border-[#E6C775]/35 bg-gradient-to-b from-[#262015]/90 to-[#14110F] hover:border-[#F3E5AB]/70'
                              : 'border-[#D4AF37]/35 bg-gradient-to-b from-[#221912]/90 to-[#14110F] hover:border-[#F3E5AB]/70';
            return (
              <article
                key={perfume.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${cardAccent} ${
                  isAvailable ? '' : 'opacity-75'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    playInteractiveSound('tap');
                    onInspectPerfume(perfume);
                  }}
                  className="block w-full text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
                >
                  <PerfumeVisual perfume={perfume} className="aspect-[3/4] w-full" />
                </button>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#A69D91]">
                      <span>
                        {perfume.audienceLabel} · {perfume.familyLabel}
                      </span>
                      {!isAvailable ? (
                        <span className="font-semibold text-amber-300">
                          نفد من المخزون
                        </span>
                      ) : perfume.tag ? (
                        <span className="text-[#D4AF37]">{perfume.tag}</span>
                      ) : (
                        <span>{perfume.origin}</span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playInteractiveSound('tap');
                        onInspectPerfume(perfume);
                      }}
                      className="mt-2 block text-right"
                    >
                      <h2 className="font-display text-2xl font-bold text-[#F5EFE6] transition-colors group-hover:text-[#F3E5AB]">
                        {perfume.nameAr}
                      </h2>
                    </button>

                    <p className="mt-1 text-xs text-[#786F65]">
                      {perfume.concentration} · {defaultVariant.sizeMl} مل
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#D4AF37]/15 pt-4">
                    <span className="whitespace-nowrap text-lg font-bold tabular-nums text-[#F3E5AB]">
                      {defaultVariant.priceSar} ر.س
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playInteractiveSound('tap');
                          onInspectPerfume(perfume);
                        }}
                        className="min-h-[40px] whitespace-nowrap rounded-2xl border border-[#D4AF37]/25 px-3 py-2 text-xs font-medium text-[#E2D9CC] transition-all hover:border-[#D4AF37] active:scale-[0.96]"
                      >
                        التفاصيل
                      </button>
                      <button
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => {
                          playInteractiveSound('advance');
                          onAddToBag(
                            perfume,
                            defaultVariant.sizeMl,
                            defaultVariant.priceSar,
                          );
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#FFD166] px-3.5 py-2 text-xs font-bold text-[#1A1002] transition-all hover:brightness-105 active:scale-[0.96] disabled:cursor-not-allowed disabled:bg-none disabled:bg-white/10 disabled:text-[#A69D91]"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>{isAvailable ? 'إضافة' : 'غير متوفر'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
