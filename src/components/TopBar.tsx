import {Palette, ShoppingBag, Sparkles, Store} from 'lucide-react';
import type {StoreBranding} from '../types/fragrance';
import {playInteractiveSound} from '../utils/sound';
import {StoreEmblem} from './StoreEmblem';

export type ActiveView = 'consultant' | 'catalog';

interface TopBarProps {
  branding: StoreBranding;
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onOpenBrandingModal: () => void;
  bagCount: number;
  onOpenBag: () => void;
}

export function TopBar({
  branding,
  activeView,
  onSelectView,
  onOpenBrandingModal,
  bagCount,
  onOpenBag,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#F4B942]/30 bg-gradient-to-l from-[#2A153B]/92 via-[#131F38]/94 to-[#362009]/94 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2.5 px-3 py-2.5 sm:px-5 lg:gap-4 lg:px-6">
        {/* Zone 1: Store Identity (prominent luminous emblem + clear wordmark) */}
        <button
          type="button"
          onClick={() => {
            playInteractiveSound('tap');
            onOpenBrandingModal();
          }}
          className="group flex min-w-0 max-w-[205px] items-center gap-2.5 rounded-2xl border border-[#FFD166]/45 bg-gradient-to-br from-[#7A4D0D]/55 via-[#422706]/60 to-[#1D1206]/70 px-2.5 py-1.5 text-right shadow-[0_6px_20px_rgba(255,209,102,0.16)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#FFD166] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD166] sm:max-w-[260px] lg:max-w-none lg:shrink-0 lg:gap-3 lg:px-3"
          title="اضغط لتخصيص اسم وشعار المتجر"
        >
          <StoreEmblem logoUrl={branding.logoUrl} storeName={branding.name} size="md" />
          <span className="truncate font-display text-lg font-bold tracking-wide text-[#FFF6DC] transition-colors group-hover:text-white lg:text-xl xl:text-2xl">
            {branding.name}
          </span>
        </button>

        {/* Zone 2: Harmonious rounded-2xl jewel-toned navigation buttons */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-2 text-xs font-semibold lg:flex lg:text-sm"
        >
          <button
            type="button"
            onClick={() => {
              playInteractiveSound('select');
              onSelectView('consultant');
            }}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl border px-3 py-2 transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD166] lg:gap-2 lg:px-4 ${
              activeView === 'consultant'
                ? 'border-[#FFD166] bg-gradient-to-br from-[#85540E] via-[#593609] to-[#331E04] text-white shadow-[0_8px_22px_rgba(255,209,102,0.28)]'
                : 'border-[#B983FF]/35 bg-gradient-to-br from-[#4D226E]/65 to-[#251036]/75 text-[#EDE5DA] hover:border-[#D4B2FF] hover:text-white'
            }`}
          >
            <Sparkles className="h-4 w-4 text-[#FFD166]" />
            <span>المستشار التفاعلي</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playInteractiveSound('select');
              onSelectView('catalog');
            }}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl border px-3 py-2 transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7CC6FE] lg:gap-2 lg:px-4 ${
              activeView === 'catalog'
                ? 'border-[#7CC6FE] bg-gradient-to-br from-[#184B94] via-[#103266] to-[#091C3B] text-white shadow-[0_8px_22px_rgba(124,198,254,0.28)]'
                : 'border-[#4EA8DE]/35 bg-gradient-to-br from-[#123A73]/65 to-[#091B36]/75 text-[#EDE5DA] hover:border-[#7CC6FE] hover:text-white'
            }`}
          >
            <Store className="h-4 w-4 text-[#8FD3FE]" />
            <span>مجموعة العطور</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playInteractiveSound('tap');
              onOpenBrandingModal();
            }}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl border border-[#34D399]/35 bg-gradient-to-br from-[#0F5741]/65 to-[#07291E]/75 px-3 py-2 text-[#EDE5DA] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#6EE7B7] hover:text-white active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6EE7B7] lg:gap-2 lg:px-4"
          >
            <Palette className="h-4 w-4 text-[#7CECC2]" />
            <span>تخصيص المتجر</span>
          </button>
        </nav>

        {/* Zone 3: Primary Bag CTA matching card shape & radiant jewel color */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playInteractiveSound('advance');
              onOpenBag();
            }}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border border-[#FF8FA3]/65 bg-gradient-to-br from-[#8A1C3C] via-[#5E1228] to-[#380917] px-3 py-2 text-xs font-bold text-white shadow-[0_8px_22px_rgba(236,91,120,0.28)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#FFB3C1] hover:shadow-[0_10px_26px_rgba(255,143,163,0.38)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF8FA3] lg:min-h-[44px] lg:gap-2.5 lg:px-4 lg:text-sm"
          >
            <ShoppingBag className="h-4 w-4 text-[#FFB3C1]" />
            <span>حقيبة المختارات</span>
            <span className="rounded-lg bg-white/15 px-2 py-0.5 text-xs font-bold tabular-nums text-[#FFE5EC]">
              {bagCount}
            </span>
          </button>
        </div>
      </div>

      {/* Compact tablet-portrait & mobile navigation row with matching rounded-2xl jewel buttons */}
      <div className="flex items-center justify-center gap-2 border-t border-[#F4B942]/15 px-3 py-2 text-xs font-semibold lg:hidden">
        <button
          type="button"
          onClick={() => {
            playInteractiveSound('select');
            onSelectView('consultant');
          }}
          className={`flex-1 whitespace-nowrap rounded-xl border px-2.5 py-2 transition-all active:scale-95 ${
            activeView === 'consultant'
              ? 'border-[#FFD166] bg-gradient-to-br from-[#85540E] to-[#422706] text-white'
              : 'border-[#B983FF]/35 bg-[#2A153B]/70 text-[#EDE5DA]'
          }`}
        >
          المستشار التفاعلي
        </button>
        <button
          type="button"
          onClick={() => {
            playInteractiveSound('select');
            onSelectView('catalog');
          }}
          className={`flex-1 whitespace-nowrap rounded-xl border px-2.5 py-2 transition-all active:scale-95 ${
            activeView === 'catalog'
              ? 'border-[#7CC6FE] bg-gradient-to-br from-[#184B94] to-[#0B2042] text-white'
              : 'border-[#4EA8DE]/35 bg-[#0F274A]/70 text-[#EDE5DA]'
          }`}
        >
          مجموعة العطور
        </button>
        <button
          type="button"
          onClick={() => {
            playInteractiveSound('tap');
            onOpenBrandingModal();
          }}
          className="flex-1 whitespace-nowrap rounded-xl border border-[#34D399]/35 bg-[#0B3327]/70 px-2.5 py-2 text-[#EDE5DA] transition-all active:scale-95"
        >
          تخصيص المتجر
        </button>
      </div>
    </header>
  );
}
