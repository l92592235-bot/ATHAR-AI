import {useCallback, useEffect, useRef, useState} from 'react';
import {Volume2, VolumeX} from 'lucide-react';
import {BagDrawer} from './components/BagDrawer';
import {CollectionCatalog} from './components/CollectionCatalog';
import {ConsultantStage} from './components/ConsultantStage';
import {PerfumeDetailModal} from './components/PerfumeDetailModal';
import {PinLockModal} from './components/PinLockModal';
import {ScreensaverOverlay} from './components/ScreensaverOverlay';
import {StoreCustomizerModal} from './components/StoreCustomizerModal';
import {type ActiveView, TopBar} from './components/TopBar';
import {BOUTIQUE_PERFUMES, DEFAULT_STORE_BRANDING} from './data/perfumes';
import type {
  CartItem,
  CustomerLead,
  Perfume,
  StoreBranding,
} from './types/fragrance';
import {
  isSoundMuted,
  playWelcomeMicroChime,
  subscribeSoundMuted,
  toggleSoundMuted,
} from './utils/sound';

const INACTIVITY_TIMEOUT_MS = 45_000;

function getInitialStoreId(): string {
  if (typeof window === 'undefined') return 'dar-aljawhar';
  const params = new URLSearchParams(window.location.search);
  const raw = (params.get('store') || 'dar-aljawhar')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return raw.length >= 2 ? raw : 'dar-aljawhar';
}

export default function App() {
  const [storeId, setStoreId] = useState<string>(() => getInitialStoreId());
  const [branding, setBranding] = useState<StoreBranding>(DEFAULT_STORE_BRANDING);
  const [perfumes, setPerfumes] = useState<Perfume[]>(BOUTIQUE_PERFUMES);
  const [leads, setLeads] = useState<CustomerLead[]>([]);
  const [bag, setBag] = useState<CartItem[]>([]);

  const [activeView, setActiveView] = useState<ActiveView>('consultant');
  const [isScreensaverActive, setIsScreensaverActive] = useState(true);
  const [consultationResetKey, setConsultationResetKey] = useState(0);
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());

  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [inspectedPerfume, setInspectedPerfume] = useState<Perfume | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const idleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return subscribeSoundMuted(setMuted);
  }, []);

  // Keep tablet screen awake permanently via Screen Wake Lock API
  const acquireWakeLock = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !('wakeLock' in navigator) ||
      document.visibilityState !== 'visible'
    ) {
      return;
    }
    if (wakeLockRef.current && !wakeLockRef.current.released) {
      return;
    }
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      wakeLockRef.current = sentinel;
      sentinel.addEventListener('release', () => {
        if (wakeLockRef.current === sentinel) {
          wakeLockRef.current = null;
        }
      });
    } catch {
      // Ignore if browser/iframe restricts wake lock until next user gesture
    }
  }, []);

  useEffect(() => {
    void acquireWakeLock();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void acquireWakeLock();
      }
    };

    const handleGestureRetry = () => {
      void acquireWakeLock();
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('pointerdown', handleGestureRetry, {passive: true});
    window.addEventListener('touchstart', handleGestureRetry, {passive: true});

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('pointerdown', handleGestureRetry);
      window.removeEventListener('touchstart', handleGestureRetry);
      if (wakeLockRef.current) {
        void wakeLockRef.current.release().catch(() => undefined);
        wakeLockRef.current = null;
      }
    };
  }, [acquireWakeLock]);

  const enterScreensaver = useCallback(() => {
    setIsPinModalOpen(false);
    setIsAdminOpen(false);
    setAdminToken(null);
    setIsBagOpen(false);
    setInspectedPerfume(null);
    setActiveView('consultant');
    setConsultationResetKey((prev) => prev + 1);
    setIsScreensaverActive(true);
  }, []);

  const handleWakeFromScreensaver = useCallback(() => {
    void acquireWakeLock();
    playWelcomeMicroChime();
    setActiveView('consultant');
    setConsultationResetKey((prev) => prev + 1);
    setIsScreensaverActive(false);
  }, [acquireWakeLock]);

  // Automatically return to screensaver after 45s of inactivity in customer view (paused while Admin/PIN is open)
  useEffect(() => {
    if (isScreensaverActive || isAdminOpen || isPinModalOpen) {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      return;
    }

    const resetIdleTimer = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(() => {
        enterScreensaver();
      }, INACTIVITY_TIMEOUT_MS);
    };

    resetIdleTimer();

    const activityEvents: (keyof WindowEventMap)[] = [
      'pointerdown',
      'touchstart',
      'mousedown',
      'keydown',
      'scroll',
      'wheel',
      'input',
    ];

    for (const eventName of activityEvents) {
      window.addEventListener(eventName, resetIdleTimer, {passive: true});
    }

    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      for (const eventName of activityEvents) {
        window.removeEventListener(eventName, resetIdleTimer);
      }
    };
  }, [isScreensaverActive, isAdminOpen, isPinModalOpen, enterScreensaver]);

  const parseJsonSafely = async <T,>(response: Response): Promise<T | null> => {
    try {
      const text = await response.text();
      return text ? (JSON.parse(text) as T) : null;
    } catch {
      return null;
    }
  };

  const syncStoreFromServer = useCallback(async (targetStoreId: string) => {
    try {
      const response = await fetch(`/api/stores/${encodeURIComponent(targetStoreId)}`);
      if (!response.ok) return;
      const data = await parseJsonSafely<{
        storeId: string;
        branding: StoreBranding | null;
        perfumes: Perfume[] | null;
        leads: CustomerLead[];
      }>(response);
      if (!data) return;

      setBranding(
        data.branding
          ? {...DEFAULT_STORE_BRANDING, ...data.branding}
          : DEFAULT_STORE_BRANDING,
      );
      setPerfumes(Array.isArray(data.perfumes) ? data.perfumes : BOUTIQUE_PERFUMES);
      setLeads(Array.isArray(data.leads) ? data.leads : []);
    } catch {
      // keep active state if transient offline
    }
  }, []);

  useEffect(() => {
    void syncStoreFromServer(storeId);

    // Sync periodically across devices (manager/seller phone -> booth iPad) and on tab focus
    const interval = window.setInterval(() => {
      if (!isAdminOpen) {
        void syncStoreFromServer(storeId);
      }
    }, 10000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void syncStoreFromServer(storeId);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [storeId, isAdminOpen, syncStoreFromServer]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleRequestAdminAccess = () => {
    setIsPinModalOpen(true);
  };

  const handleVerifyPin = async (pin: string): Promise<boolean> => {
    const response = await fetch(
      `/api/stores/${encodeURIComponent(storeId)}/verify-pin`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({pin}),
      },
    );
    const data = (await response.json()) as {ok?: boolean; adminToken?: string};
    if (response.ok && data.ok && data.adminToken) {
      setAdminToken(data.adminToken);
      setIsPinModalOpen(false);
      setIsAdminOpen(true);
      return true;
    }
    return false;
  };

  const handleCloseAdminModal = () => {
    setIsAdminOpen(false);
    setAdminToken(null);
  };

  const handleSwitchStoreId = (nextRaw: string) => {
    const cleaned = nextRaw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const nextStoreId = cleaned.length >= 2 ? cleaned : 'dar-aljawhar';
    const url = new URL(window.location.href);
    url.searchParams.set('store', nextStoreId);
    window.history.replaceState({}, '', url.toString());
    setStoreId(nextStoreId);
    setBag([]);
    handleCloseAdminModal();
    setToastMessage(`تم التبديل إلى متجر: ${nextStoreId}`);
  };

  const handleExpiredAdminSession = () => {
    setAdminToken(null);
    setIsAdminOpen(false);
    setIsPinModalOpen(true);
    setToastMessage('انتهت جلسة الإدارة، يرجى إعادة إدخال الرمز السري.');
  };

  const handleSaveBranding = async (next: StoreBranding, newPin?: string) => {
    const response = await fetch(
      `/api/stores/${encodeURIComponent(storeId)}/branding`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken || '',
        },
        body: JSON.stringify({branding: next, newPin}),
      },
    );
    const data = await parseJsonSafely<{branding?: StoreBranding; error?: string}>(
      response,
    );
    if (response.status === 401) {
      handleExpiredAdminSession();
      throw new Error('انتهت جلسة الإدارة، يرجى إعادة إدخال الرمز السري.');
    }
    if (!response.ok) {
      throw new Error(
        data?.error ||
          (response.status === 413
            ? 'حجم الصورة كبير جداً. يرجى اختيار صورة أصغر.'
            : 'تعذر حفظ هوية المتجر.'),
      );
    }
    setBranding(data?.branding || next);
    setToastMessage(
      newPin
        ? 'تم حفظ إعدادات المتجر وتحديث الرمز السري بنجاح'
        : 'تم حفظ إعدادات المتجر ومزامنتها',
    );
  };

  const handleSavePerfumes = async (nextPerfumes: Perfume[]) => {
    const response = await fetch(
      `/api/stores/${encodeURIComponent(storeId)}/perfumes`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken || '',
        },
        body: JSON.stringify({perfumes: nextPerfumes}),
      },
    );
    const data = await parseJsonSafely<{perfumes?: Perfume[]; error?: string}>(
      response,
    );
    if (response.status === 401) {
      handleExpiredAdminSession();
      throw new Error('انتهت جلسة الإدارة، يرجى إعادة إدخال الرمز السري.');
    }
    if (!response.ok) {
      throw new Error(data?.error || 'تعذر حفظ قائمة العطور.');
    }
    setPerfumes(Array.isArray(data?.perfumes) ? data.perfumes : nextPerfumes);
    setToastMessage('تم تحديث قائمة عطور المتجر ومزامنتها');
  };

  const handleToggleStock = async (perfumeId: string, inStock: boolean) => {
    const optimistic = perfumes.map((item) =>
      item.id === perfumeId ? {...item, inStock} : item,
    );
    setPerfumes(optimistic);

    const response = await fetch(
      `/api/stores/${encodeURIComponent(storeId)}/perfumes/${encodeURIComponent(perfumeId)}/stock`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken || '',
        },
        body: JSON.stringify({inStock, fallbackPerfumes: optimistic}),
      },
    );

    if (response.ok) {
      const data = await parseJsonSafely<{perfumes?: Perfume[]}>(response);
      if (Array.isArray(data?.perfumes)) {
        setPerfumes(data.perfumes);
      }
      setToastMessage(
        inStock ? 'تم تحديث الحالة: متوفر في البوث' : 'تم تحديث الحالة: نفد من المخزون',
      );
    } else {
      await syncStoreFromServer(storeId);
      if (response.status === 401) {
        handleExpiredAdminSession();
      }
      throw new Error('تعذر تحديث المخزون. يرجى إعادة التحقق بالرمز السري.');
    }
  };

  const handleAddToBag = (perfume: Perfume, sizeMl: number, priceSar: number) => {
    if (perfume.inStock === false) {
      setToastMessage('عذراً، هذا العطر غير متوفر حالياً في البوث');
      return;
    }
    setBag((prev) => {
      const existing = prev.find(
        (item) => item.perfumeId === perfume.id && item.sizeMl === sizeMl,
      );
      if (existing) {
        return prev.map((item) =>
          item.perfumeId === perfume.id && item.sizeMl === sizeMl
            ? {...item, quantity: item.quantity + 1}
            : item,
        );
      }
      return [...prev, {perfumeId: perfume.id, sizeMl, priceSar, quantity: 1}];
    });
    setToastMessage(`تمت إضافة ${perfume.nameAr} (${sizeMl} مل) إلى الحقيبة`);
  };

  const handleUpdateQty = (perfumeId: string, sizeMl: number, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.perfumeId === perfumeId && item.sizeMl === sizeMl
            ? {...item, quantity: item.quantity + delta}
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (perfumeId: string, sizeMl: number) => {
    setBag((prev) =>
      prev.filter(
        (item) => !(item.perfumeId === perfumeId && item.sizeMl === sizeMl),
      ),
    );
  };

  const handleSaveLead = async (input: {
    rawPhone: string;
    customerName: string;
    archetypeTitle: string;
    primaryPerfumeName: string;
    secondaryPerfumeName: string;
    audience: string;
    families: string[];
  }): Promise<CustomerLead> => {
    const response = await fetch(
      `/api/stores/${encodeURIComponent(storeId)}/leads`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          ...input,
          storeName: branding.name,
        }),
      },
    );

    const data = await parseJsonSafely<{
      lead?: CustomerLead;
      leads?: CustomerLead[];
      error?: string;
    }>(response);

    if (!response.ok || !data?.lead) {
      throw new Error(data?.error || 'تعذر حفظ رقم الواتساب. يرجى التأكد من الرقم.');
    }

    if (Array.isArray(data.leads)) {
      setLeads(data.leads);
    } else {
      setLeads((prev) => [
        data.lead!,
        ...prev.filter((item) => item.whatsapp !== data.lead!.whatsapp),
      ]);
    }

    setToastMessage(`تم حفظ رقم ${data.lead.displayPhone} في قائمة متابعة التسويق`);
    return data.lead;
  };

  const handleDeleteLead = async (id: string) => {
    const previousLeads = leads;
    setLeads((prev) => prev.filter((item) => item.id !== id));
    const response = await fetch(
      `/api/stores/${encodeURIComponent(storeId)}/leads/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: {'x-admin-token': adminToken || ''},
      },
    );
    if (!response.ok) {
      setLeads(previousLeads);
      if (response.status === 401) {
        handleExpiredAdminSession();
      }
      throw new Error('تعذر حذف رقم العميل من الخادم.');
    }
    const data = await parseJsonSafely<{leads?: CustomerLead[]}>(response);
    if (Array.isArray(data?.leads)) {
      setLeads(data.leads);
    }
  };

  const totalBagItems = bag.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className="relative flex min-h-dvh touch-manipulation select-none flex-col overflow-x-hidden bg-[#0B0908] text-[#F5EFE6]"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 14%, rgba(44, 32, 20, 0.72) 0%, #0B0908 75%)',
      }}
    >
      {/* Subtle golden ambient dust layer */}
      <div
        aria-hidden="true"
        className="ambient-dust pointer-events-none fixed inset-0 opacity-20"
      />

      <TopBar
        branding={branding}
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenBrandingModal={handleRequestAdminAccess}
        bagCount={totalBagItems}
        onOpenBag={() => setIsBagOpen(true)}
      />

      <main className="relative z-10 flex-1">
        {activeView === 'consultant' ? (
          <ConsultantStage
            branding={branding}
            perfumes={perfumes}
            resetKey={consultationResetKey}
            onAddToBag={handleAddToBag}
            onInspectPerfume={setInspectedPerfume}
            onBrowseCatalog={() => setActiveView('catalog')}
            onEndConsultation={enterScreensaver}
            onSaveLead={handleSaveLead}
          />
        ) : (
          <CollectionCatalog
            perfumes={perfumes}
            onAddToBag={handleAddToBag}
            onInspectPerfume={setInspectedPerfume}
            onBackToConsultant={() => setActiveView('consultant')}
          />
        )}
      </main>

      <footer className="relative z-10 border-t border-[#D4AF37]/15 bg-[#0B0908]/80 px-4 py-3 text-center text-xs text-[#A69D91]">
        <span>{branding.name}</span>
        <span aria-hidden="true" className="mx-2 text-[#D4AF37]/50">
          ·
        </span>
        <span>مستشار العطور التفاعلي ATHAR AI</span>
      </footer>

      <ScreensaverOverlay
        isActive={isScreensaverActive}
        branding={branding}
        onWake={handleWakeFromScreensaver}
      />

      {/* Corner Mute/Unmute Audio Toggle (works cleanly on both Screensaver and Active UI) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          const nextMuted = toggleSoundMuted();
          if (!nextMuted) {
            playWelcomeMicroChime();
          }
        }}
        aria-label={muted ? 'تفعيل الصوت' : 'كتم الصوت'}
        title={muted ? 'تفعيل الصوت' : 'كتم الصوت'}
        className={`fixed bottom-3 left-3 z-50 flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-150 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD166] ${
          muted
            ? 'border-white/20 bg-[#14110F]/85 text-[#A69D91] hover:border-[#D4AF37]/50 hover:text-[#F5EFE6]'
            : 'border-[#FFD166]/45 bg-[#241809]/85 text-[#FFD166] shadow-[0_4px_16px_rgba(255,209,102,0.2)] hover:border-[#FFD166]'
        }`}
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-[#D4AF37]/50 bg-[#18130F] px-5 py-3 text-sm font-medium text-[#F3E5AB] shadow-xl"
        >
          {toastMessage}
        </div>
      )}

      <PerfumeDetailModal
        perfume={inspectedPerfume}
        onClose={() => setInspectedPerfume(null)}
        onAddToBag={handleAddToBag}
      />

      <PinLockModal
        isOpen={isPinModalOpen}
        storeName={branding.name}
        onClose={() => setIsPinModalOpen(false)}
        onVerify={handleVerifyPin}
      />

      <StoreCustomizerModal
        isOpen={isAdminOpen}
        storeId={storeId}
        branding={branding}
        perfumes={perfumes}
        leads={leads}
        onClose={handleCloseAdminModal}
        onSaveBranding={handleSaveBranding}
        onSwitchStoreId={handleSwitchStoreId}
        onSavePerfumes={handleSavePerfumes}
        onToggleStock={handleToggleStock}
        onDeleteLead={handleDeleteLead}
      />

      <BagDrawer
        isOpen={isBagOpen}
        branding={branding}
        items={bag}
        perfumes={perfumes}
        onClose={() => setIsBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBag([])}
      />
    </div>
  );
}
