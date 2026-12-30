import {type FormEvent, useState} from 'react';
import {CheckCircle2, Minus, Plus, Trash2, X} from 'lucide-react';
import type {CartItem, Perfume, StoreBranding} from '../types/fragrance';
import {playInteractiveSound} from '../utils/sound';
import {PerfumeVisual} from './PerfumeVisual';

interface BagDrawerProps {
  isOpen: boolean;
  branding: StoreBranding;
  items: CartItem[];
  perfumes: Perfume[];
  onClose: () => void;
  onUpdateQty: (perfumeId: string, sizeMl: number, delta: number) => void;
  onRemoveItem: (perfumeId: string, sizeMl: number) => void;
  onClearBag: () => void;
}

export function BagDrawer({
  isOpen,
  branding,
  items,
  perfumes,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('pickup');
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [confirmedSummary, setConfirmedSummary] = useState<{
    name: string;
    total: number;
    method: 'pickup' | 'delivery';
  } | null>(null);

  if (!isOpen) return null;

  const totalSar = items.reduce(
    (sum, item) => sum + item.priceSar * item.quantity,
    0,
  );

  const handleConfirmOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || items.length === 0) return;

    playInteractiveSound('advance');
    const orderNumber = String(1000 + Math.floor(Math.random() * 8999));
    setConfirmedOrderId(orderNumber);
    setConfirmedSummary({
      name: customerName.trim(),
      total: totalSar,
      method: deliveryMethod,
    });
    onClearBag();
    setCustomerName('');
    setPhone('');
  };

  const handleCloseDrawer = () => {
    playInteractiveSound('tap');
    setConfirmedOrderId(null);
    setConfirmedSummary(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
      onClick={handleCloseDrawer}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-r border-[#D4AF37]/25 bg-[#110E0C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#D4AF37]/15 px-6 py-4">
          <div>
            <h2
              id="bag-drawer-title"
              className="font-display text-2xl font-bold text-[#F3E5AB]"
            >
              حقيبة المختارات
            </h2>
            <p className="text-xs text-[#A69D91]">{branding.name}</p>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="إغلاق الحقيبة"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF37]/25 text-[#A69D91] transition-colors hover:border-[#D4AF37] hover:text-[#F5EFE6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmedOrderId && confirmedSummary ? (
            <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#17130F] p-6 text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-[#D4AF37]" />
              <h3 className="mt-4 font-display text-2xl font-bold text-[#F3E5AB]">
                تم تأكيد طلبك #{confirmedOrderId}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#E2D9CC]">
                شكراً لك {confirmedSummary.name}. سيتم تجهيز مختاراتك عبر{' '}
                {confirmedSummary.method === 'pickup'
                  ? `الاستلام المباشر من ${branding.name}`
                  : 'التوصيل السريع والدفع عند الاستلام'}.
              </p>
              <p className="mt-4 text-base font-bold tabular-nums text-[#F3E5AB]">
                الإجمالي: {confirmedSummary.total} ر.س
              </p>
              <button
                type="button"
                onClick={handleCloseDrawer}
                className="mt-6 min-h-[42px] w-full rounded-xl bg-[#D4AF37] px-4 py-2 text-sm font-bold text-[#0B0908] transition-colors hover:bg-[#F3E5AB]"
              >
                متابعة التصفح
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <p className="font-display text-2xl text-[#F3E5AB]">الحقيبة فارغة حالياً</p>
              <p className="mt-2 max-w-xs text-sm text-[#A69D91]">
                أكمل رحلة المستشار التفاعلي أو تصفح مجموعة العطور لإضافة عطورك المفضلة.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const perfume = perfumes.find((p) => p.id === item.perfumeId);
                if (!perfume) return null;
                return (
                  <div
                    key={`${item.perfumeId}-${item.sizeMl}`}
                    className="flex items-center gap-4 rounded-xl border border-[#D4AF37]/20 bg-[#17130F] p-3.5"
                  >
                    <div className="h-24 w-18 shrink-0 overflow-hidden rounded-lg border border-[#D4AF37]/20">
                      <PerfumeVisual perfume={perfume} compact className="h-full w-full" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-display text-lg font-bold text-[#F5EFE6]">
                        {perfume.nameAr}
                      </h3>
                      <p className="text-xs text-[#A69D91] tabular-nums">
                        {item.sizeMl} مل · {item.priceSar} ر.س
                      </p>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-1 rounded-lg border border-[#D4AF37]/25 bg-[#0B0908] p-0.5">
                          <button
                            type="button"
                            aria-label="إنقاص الكمية"
                            onClick={() => {
                              playInteractiveSound('tap');
                              onUpdateQty(item.perfumeId, item.sizeMl, -1);
                            }}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-[#A69D91] transition-transform hover:text-[#F5EFE6] active:scale-90"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[24px] text-center text-xs font-bold tabular-nums text-[#F5EFE6]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="زيادة الكمية"
                            onClick={() => {
                              playInteractiveSound('tap');
                              onUpdateQty(item.perfumeId, item.sizeMl, 1);
                            }}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-[#A69D91] transition-transform hover:text-[#F5EFE6] active:scale-90"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          aria-label="حذف العطر"
                          onClick={() => {
                            playInteractiveSound('tap');
                            onRemoveItem(item.perfumeId, item.sizeMl);
                          }}
                          className="p-1.5 text-[#A69D91] transition-all hover:text-amber-300 active:scale-90"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Checkout / Boutique Reservation Form */}
              <form
                onSubmit={handleConfirmOrder}
                className="mt-6 space-y-3.5 border-t border-[#D4AF37]/15 pt-5"
              >
                <p className="text-xs font-semibold text-[#D4AF37]">
                  بيانات الحجز أو التوصيل (الدفع عند الاستلام)
                </p>

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="الاسم الكامل"
                  className="w-full rounded-xl border border-[#D4AF37]/25 bg-[#0B0908] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#786F65] focus:border-[#D4AF37] focus:outline-none"
                />

                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="رقم الجوال (05xxxxxxxx)"
                  className="w-full rounded-xl border border-[#D4AF37]/25 bg-[#0B0908] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#786F65] focus:border-[#D4AF37] focus:outline-none"
                />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playInteractiveSound('select');
                      setDeliveryMethod('pickup');
                    }}
                    className={`min-h-[40px] rounded-2xl border px-3 py-2 text-xs font-semibold transition-all active:scale-[0.97] ${
                      deliveryMethod === 'pickup'
                        ? 'border-[#D4AF37] bg-[#1F1811] text-[#F3E5AB]'
                        : 'border-[#D4AF37]/20 bg-[#0B0908] text-[#A69D91]'
                    }`}
                  >
                    استلام من المعرض
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playInteractiveSound('select');
                      setDeliveryMethod('delivery');
                    }}
                    className={`min-h-[40px] rounded-2xl border px-3 py-2 text-xs font-semibold transition-all active:scale-[0.97] ${
                      deliveryMethod === 'delivery'
                        ? 'border-[#D4AF37] bg-[#1F1811] text-[#F3E5AB]'
                        : 'border-[#D4AF37]/20 bg-[#0B0908] text-[#A69D91]'
                    }`}
                  >
                    توصيل سريع
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 text-sm">
                  <span className="text-[#A69D91]">المجموع الكلي</span>
                  <span className="text-xl font-bold tabular-nums text-[#F3E5AB]">
                    {totalSar} ر.س
                  </span>
                </div>

                <button
                  type="submit"
                  className="min-h-[46px] w-full rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F4B942] to-[#FFD166] px-5 py-3 text-sm font-bold text-[#1A1002] transition-all hover:brightness-105 active:scale-[0.97]"
                >
                  تأكيد الطلب الآن
                </button>
              </form>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
