import {type CSSProperties, useEffect, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Citrus,
  Coffee,
  Compass,
  Copy,
  Crown,
  Droplets,
  ExternalLink,
  Feather,
  Flame,
  Flower2,
  Leaf,
  MessageCircle,
  Moon,
  Power,
  RotateCcw,
  Shield,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Sun,
  Trees,
  User,
  Waves,
  Wind,
} from 'lucide-react';
import {
  type CardIconKey,
  type CardToneKey,
  CONSULTATION_STEPS,
} from '../data/perfumes';
import type {
  ConsultationResult,
  ConsultationSelections,
  CustomerLead,
  Perfume,
  StoreBranding,
} from '../types/fragrance';
import {copyTextSafely} from '../utils/clipboard';
import {playInteractiveSound} from '../utils/sound';
import {PerfumeVisual} from './PerfumeVisual';

const CARD_TONES: Record<
  CardToneKey,
  {
    surface: string;
    selectedSurface: string;
    border: string;
    iconBox: string;
    checkBg: string;
  }
> = {
  amber: {
    surface:
      'bg-gradient-to-br from-[#6B440A]/90 via-[#422706]/95 to-[#241403]/95 border-[#F4B942]/45 hover:border-[#FFD166] hover:shadow-[0_14px_32px_rgba(244,185,66,0.24)]',
    selectedSurface:
      'bg-gradient-to-br from-[#9C6512] via-[#663D0A] to-[#362005] border-[#FFE082] ring-2 ring-[#FFD166]/60 shadow-[0_0_32px_rgba(255,209,102,0.45)]',
    border: 'border-[#F4B942]/45',
    iconBox: 'bg-[#F4B942]/20 text-[#FFD166] border border-[#F4B942]/40',
    checkBg:
      'border-[#FFF3C4] bg-[#FFD166] text-[#1A1002] ring-2 ring-[#FFD166]/55 shadow-[0_0_16px_rgba(255,209,102,0.9)] scale-110',
  },
  sapphire: {
    surface:
      'bg-gradient-to-br from-[#123A73]/90 via-[#0C264D]/95 to-[#07152B]/95 border-[#4EA8DE]/45 hover:border-[#7CC6FE] hover:shadow-[0_14px_32px_rgba(78,168,222,0.24)]',
    selectedSurface:
      'bg-gradient-to-br from-[#1F5EB5] via-[#133D7A] to-[#0B2347] border-[#A3D9FF] ring-2 ring-[#7CC6FE]/60 shadow-[0_0_32px_rgba(124,198,254,0.45)]',
    border: 'border-[#4EA8DE]/45',
    iconBox: 'bg-[#4EA8DE]/20 text-[#8FD3FE] border border-[#4EA8DE]/40',
    checkBg:
      'border-[#E0F2FE] bg-[#7CC6FE] text-[#061326] ring-2 ring-[#7CC6FE]/55 shadow-[0_0_16px_rgba(124,198,254,0.9)] scale-110',
  },
  crimson: {
    surface:
      'bg-gradient-to-br from-[#6E1730]/90 via-[#470E1F]/95 to-[#290711]/95 border-[#EC5B78]/45 hover:border-[#FF8FA3] hover:shadow-[0_14px_32px_rgba(236,91,120,0.24)]',
    selectedSurface:
      'bg-gradient-to-br from-[#A62248] via-[#6E1530] to-[#3D0A19] border-[#FFB3C1] ring-2 ring-[#FF8FA3]/60 shadow-[0_0_32px_rgba(255,143,163,0.45)]',
    border: 'border-[#EC5B78]/45',
    iconBox: 'bg-[#EC5B78]/20 text-[#FF9EB0] border border-[#EC5B78]/40',
    checkBg:
      'border-[#FFE0E6] bg-[#FF8FA3] text-[#24050E] ring-2 ring-[#FF8FA3]/55 shadow-[0_0_16px_rgba(255,143,163,0.9)] scale-110',
  },
  emerald: {
    surface:
      'bg-gradient-to-br from-[#0F5741]/90 via-[#093829]/95 to-[#052118]/95 border-[#34D399]/45 hover:border-[#6EE7B7] hover:shadow-[0_14px_32px_rgba(52,211,153,0.24)]',
    selectedSurface:
      'bg-gradient-to-br from-[#198C69] via-[#0F5942] to-[#093628] border-[#A7F3D0] ring-2 ring-[#6EE7B7]/60 shadow-[0_0_32px_rgba(110,231,183,0.45)]',
    border: 'border-[#34D399]/45',
    iconBox: 'bg-[#34D399]/20 text-[#7CECC2] border border-[#34D399]/40',
    checkBg:
      'border-[#D1FAE5] bg-[#6EE7B7] text-[#031C14] ring-2 ring-[#6EE7B7]/55 shadow-[0_0_16px_rgba(110,231,183,0.9)] scale-110',
  },
  amethyst: {
    surface:
      'bg-gradient-to-br from-[#4D226E]/90 via-[#311547]/95 to-[#1C0B29]/95 border-[#B983FF]/45 hover:border-[#D4B2FF] hover:shadow-[0_14px_32px_rgba(185,131,255,0.24)]',
    selectedSurface:
      'bg-gradient-to-br from-[#7836AB] via-[#4E2170] to-[#2C1142] border-[#E5D1FF] ring-2 ring-[#D4B2FF]/60 shadow-[0_0_32px_rgba(212,178,255,0.45)]',
    border: 'border-[#B983FF]/45',
    iconBox: 'bg-[#B983FF]/20 text-[#DEC4FF] border border-[#B983FF]/40',
    checkBg:
      'border-[#F3E8FF] bg-[#D4B2FF] text-[#180726] ring-2 ring-[#D4B2FF]/55 shadow-[0_0_16px_rgba(212,178,255,0.9)] scale-110',
  },
  copper: {
    surface:
      'bg-gradient-to-br from-[#6E2A14]/90 via-[#471B0C]/95 to-[#290E05]/95 border-[#F9844A]/45 hover:border-[#FFB088] hover:shadow-[0_14px_32px_rgba(249,132,74,0.24)]',
    selectedSurface:
      'bg-gradient-to-br from-[#A84120] via-[#6E2913] to-[#3D1508] border-[#FFCCB3] ring-2 ring-[#FFB088]/60 shadow-[0_0_32px_rgba(255,176,136,0.45)]',
    border: 'border-[#F9844A]/45',
    iconBox: 'bg-[#F9844A]/20 text-[#FFB894] border border-[#F9844A]/40',
    checkBg:
      'border-[#FFE4D6] bg-[#FFB088] text-[#240A03] ring-2 ring-[#FFB088]/55 shadow-[0_0_16px_rgba(255,176,136,0.9)] scale-110',
  },
};

function OptionIcon({iconKey}: {iconKey: CardIconKey}) {
  const iconClass = 'h-6 w-6 stroke-[2.2]';
  switch (iconKey) {
    case 'user':
      return <User className={iconClass} />;
    case 'moon':
      return <Moon className={iconClass} />;
    case 'briefcase':
      return <Briefcase className={iconClass} />;
    case 'sun':
      return <Sun className={iconClass} />;
    case 'crown':
      return <Crown className={iconClass} />;
    case 'flame':
      return <Flame className={iconClass} />;
    case 'sparkles':
      return <Sparkles className={iconClass} />;
    case 'flower':
      return <Flower2 className={iconClass} />;
    case 'droplets':
      return <Droplets className={iconClass} />;
    case 'wind':
      return <Wind className={iconClass} />;
    case 'feather':
      return <Feather className={iconClass} />;
    case 'snowflake':
      return <Snowflake className={iconClass} />;
    case 'leaf':
      return <Leaf className={iconClass} />;
    case 'compass':
      return <Compass className={iconClass} />;
    case 'citrus':
      return <Citrus className={iconClass} />;
    case 'waves':
      return <Waves className={iconClass} />;
    case 'trees':
      return <Trees className={iconClass} />;
    case 'coffee':
      return <Coffee className={iconClass} />;
    case 'shield':
      return <Shield className={iconClass} />;
  }
}

interface ConsultantStageProps {
  branding: StoreBranding;
  perfumes: Perfume[];
  resetKey?: number;
  onAddToBag: (perfume: Perfume, sizeMl: number, priceSar: number) => void;
  onInspectPerfume: (perfume: Perfume) => void;
  onBrowseCatalog: () => void;
  onEndConsultation: () => void;
  onSaveLead: (input: {
    rawPhone: string;
    customerName: string;
    archetypeTitle: string;
    primaryPerfumeName: string;
    secondaryPerfumeName: string;
    audience: string;
    families: string[];
  }) => Promise<CustomerLead>;
}

const EMPTY_SELECTIONS: ConsultationSelections = {
  audience: '',
  occasion: '',
  family: [],
  intensity: '',
  season: '',
  personalNote: '',
};

export function ConsultantStage({
  branding,
  perfumes,
  resetKey = 0,
  onAddToBag,
  onInspectPerfume,
  onBrowseCatalog,
  onEndConsultation,
  onSaveLead,
}: ConsultantStageProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [selections, setSelections] = useState<ConsultationSelections>(EMPTY_SELECTIONS);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ConsultationResult | null>(null);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState('');
  const [whatsappInput, setWhatsappInput] = useState('');
  const [leadSaving, setLeadSaving] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);
  const [savedLead, setSavedLead] = useState<CustomerLead | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const advanceTimerRef = useRef<number | null>(null);

  const clearPendingAdvance = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPendingAdvance();
  }, []);

  useEffect(() => {
    if (resetKey === 0) return;
    clearPendingAdvance();
    setIsCelebrating(false);
    setIsLoading(false);
    setResult(null);
    setErrorMessage(null);
    setSavedLead(null);
    setLeadError(null);
    setCustomerName('');
    setWhatsappInput('');
    setCopiedMessage(false);
    setSelections(EMPTY_SELECTIONS);
    setStepIndex(0);
  }, [resetKey]);

  useEffect(() => {
    if (!isCelebrating) return;
    const timer = window.setTimeout(() => setIsCelebrating(false), 1300);
    return () => window.clearTimeout(timer);
  }, [isCelebrating]);

  const currentStep = CONSULTATION_STEPS[stepIndex];
  const isFinalStep = stepIndex === CONSULTATION_STEPS.length - 1;
  const currentSelectedValue = currentStep ? selections[currentStep.id] : '';

  const isOptionSelected = (value: string) => {
    if (Array.isArray(currentSelectedValue)) {
      return currentSelectedValue.includes(value);
    }
    return currentSelectedValue === value;
  };

  const handleSelectOption = (value: string) => {
    if (!currentStep) return;
    playInteractiveSound('select');
    setErrorMessage(null);
    clearPendingAdvance();

    if (currentStep.id === 'family' && currentStep.allowMultiple) {
      setSelections((prev) => {
        const exists = prev.family.includes(value);
        const nextFamilies = exists
          ? prev.family.filter((item) => item !== value)
          : [...prev.family, value];
        return {...prev, family: nextFamilies};
      });
      return;
    }

    const updated = {...selections, [currentStep.id]: value};
    setSelections(updated);

    if (!isFinalStep) {
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        setStepIndex((prev) => Math.min(CONSULTATION_STEPS.length - 1, prev + 1));
      }, 240);
    }
  };

  const handleSubmitConsultation = async (overrideSelections?: ConsultationSelections) => {
    const payloadSelections = overrideSelections || selections;
    if (
      !payloadSelections.audience ||
      !payloadSelections.occasion ||
      payloadSelections.family.length === 0 ||
      !payloadSelections.intensity ||
      !payloadSelections.season
    ) {
      setErrorMessage('يرجى اختيار إجابة لكل خطوة قبل عرض التوصية.');
      return;
    }

    const availablePerfumes = perfumes.filter((item) => item.inStock !== false);
    if (availablePerfumes.length === 0) {
      setErrorMessage(
        'لا توجد عطور متوفرة حالياً في مخزون البوث. يرجى مراجعة البائع لتحديث التوفر.',
      );
      return;
    }

    const unavailableNames = perfumes
      .filter((item) => item.inStock === false)
      .map((item) => item.nameAr);

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/consult', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          storeName: branding.name,
          selections: payloadSelections,
          unavailableNames,
          catalog: availablePerfumes.map((item) => ({
            id: item.id,
            nameAr: item.nameAr,
            audienceLabel: item.audienceLabel,
            familyLabel: item.familyLabel,
            concentration: item.concentration,
            shortStory: item.shortStory,
            notes: item.notes,
            sillageLevel: item.sillageLevel,
            bestTime: item.bestTime,
            occasion: item.occasion,
          })),
        }),
      });

      const data = (await response.json()) as ConsultationResult & {error?: string};
      if (!response.ok) {
        throw new Error(data.error || 'تعذر إتمام الاستشارة العطرية.');
      }
      setResult(data);
      setSavedLead(null);
      setLeadError(null);
      setCopiedMessage(false);
      setIsCelebrating(true);
      playInteractiveSound('celebrate');
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'حدث خطأ غير متوقع أثناء الاتصال بالمستشار الذكي.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestart = () => {
    clearPendingAdvance();
    playInteractiveSound('tap');
    setIsCelebrating(false);
    setResult(null);
    setErrorMessage(null);
    setSavedLead(null);
    setLeadError(null);
    setCustomerName('');
    setWhatsappInput('');
    setCopiedMessage(false);
    setSelections(EMPTY_SELECTIONS);
    setStepIndex(0);
  };

  const getActiveVariant = (perfume: Perfume) => {
    const chosenSize = selectedSizes[perfume.id];
    return (
      perfume.variants.find((v) => v.sizeMl === chosenSize) ||
      perfume.variants[perfume.variants.length - 1]
    );
  };

  if (isLoading) {
    return (
      <section className="mx-auto flex min-h-[68vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#D4AF37]/20 border-t-[#D4AF37]" />
          <div className="h-12 w-12 rounded-full border border-[#F3E5AB]/30 bg-[#18130F]" />
        </div>
        <h2 className="mt-8 font-display text-3xl font-bold text-[#F3E5AB]">
          جاري تحليل بصمتك العطرية
        </h2>
        <p className="mt-3 max-w-md text-base leading-relaxed text-[#A69D91]">
          يوازن مستشار ATHAR AI اختياراتك مع روائع {branding.name} لاختيار التوليفة الأقرب إلى ذائقتك.
        </p>
      </section>
    );
  }

  if (result) {
    const availablePerfumes = perfumes.filter((p) => p.inStock !== false);
    if (availablePerfumes.length === 0) {
      return (
        <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-12 text-center">
          <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#14110F] p-8">
            <h2 className="font-display text-3xl font-bold text-[#F3E5AB]">
              نفد المخزون المتوفر مؤقتاً
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A69D91]">
              جميع العطور في هذا البوث محدّثة حالياً بحالة «نفد من المخزون». يرجى سؤال البائع أو تصفح المجموعة لاحقاً.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="min-h-[42px] rounded-2xl border border-[#D4AF37]/35 px-5 py-2 text-xs font-semibold text-[#F5EFE6]"
              >
                إعادة الاستشارة
              </button>
              <button
                type="button"
                onClick={onBrowseCatalog}
                className="min-h-[42px] rounded-2xl bg-[#D4AF37] px-5 py-2 text-xs font-bold text-[#1A1002]"
              >
                عرض مجموعة العطور
              </button>
            </div>
          </div>
        </section>
      );
    }

    const primaryPerfume =
      availablePerfumes.find((p) => p.id === result.recommendedIds[0]) ||
      availablePerfumes[0];
    const secondaryPerfume =
      availablePerfumes.find(
        (p) => p.id === result.recommendedIds[1] && p.id !== primaryPerfume.id,
      ) ||
      availablePerfumes.find((p) => p.id !== primaryPerfume.id) ||
      primaryPerfume;
    const hasDistinctSecondary = secondaryPerfume.id !== primaryPerfume.id;

    const primaryReason = result.matchReasons.find((r) => r.id === primaryPerfume.id);
    const secondaryReason = result.matchReasons.find((r) => r.id === secondaryPerfume.id);
    const primaryVariant = getActiveVariant(primaryPerfume);
    const secondaryVariant = getActiveVariant(secondaryPerfume);

    const celebrationMotes: {tx: string; ty: string; delay: string; color: string}[] = [
      {tx: '-120px', ty: '-48px', delay: '0ms', color: '#FFD166'},
      {tx: '125px', ty: '-42px', delay: '40ms', color: '#FFF4D6'},
      {tx: '-78px', ty: '-72px', delay: '80ms', color: '#7CECC2'},
      {tx: '82px', ty: '-70px', delay: '60ms', color: '#8FD3FE'},
      {tx: '-150px', ty: '12px', delay: '100ms', color: '#FF9EB0'},
      {tx: '150px', ty: '16px', delay: '110ms', color: '#FFD166'},
      {tx: '-45px', ty: '-88px', delay: '30ms', color: '#DEC4FF'},
      {tx: '48px', ty: '-85px', delay: '90ms', color: '#FFD166'},
    ];

    return (
      <section className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        {/* Short Celebratory Shimmer & Sparkle Flash */}
        {isCelebrating && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-4 z-20 flex items-center justify-center overflow-visible"
          >
            <div
              className="animate-celebration-flash h-56 w-[440px] rounded-full blur-2xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,224,130,0.45) 0%, rgba(212,175,55,0.2) 45%, transparent 72%)',
              }}
            />
            {celebrationMotes.map((mote, index) => (
              <span
                key={index}
                className="animate-celebration-sparkle absolute h-2.5 w-2.5 rotate-45 rounded-[2px]"
                style={
                  {
                    backgroundColor: mote.color,
                    boxShadow: `0 0 12px ${mote.color}`,
                    animationDelay: mote.delay,
                    '--tx': mote.tx,
                    '--ty': mote.ty,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        )}

        {/* Poetic Consultation Summary Header */}
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium tracking-wider text-[#D4AF37]">
            الهوية العطرية المقترحة · {branding.name}
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-tight text-[#F3E5AB] sm:text-5xl">
            {result.archetypeTitle}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#E2D9CC] sm:text-lg">
            {result.consultationNote}
          </p>
        </div>

        {/* Primary Recommended Perfume Showcase (Balanced Split on iPad Landscape+, Stacked on Narrow/Portrait) */}
        <div className="relative mt-7 rounded-2xl border border-[#D4AF37]/30 bg-[#14110F]">
          {isCelebrating && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-2xl"
            >
              <div className="animate-celebration-sweep absolute inset-y-0 left-0 w-1/2 skew-x-[-18deg] bg-gradient-to-r from-transparent via-[#FFE8A3]/25 to-transparent" />
            </div>
          )}
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="group overflow-hidden rounded-t-2xl lg:col-span-5 lg:rounded-r-2xl lg:rounded-tl-none">
              <PerfumeVisual
                perfume={primaryPerfume}
                className="h-80 w-full sm:h-96 lg:h-full lg:min-h-[450px]"
              />
            </div>

            <div className="flex min-w-0 flex-col justify-between p-5 sm:p-7 lg:col-span-7 lg:p-9">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#D4AF37]">
                  <span>الترشيح الأساسي لذائقتك · متوفر حالياً في البوث</span>
                  <span className="text-[#A69D91]">
                    {primaryPerfume.audienceLabel} · {primaryPerfume.familyLabel} ·{' '}
                    {primaryPerfume.concentration}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-3xl font-bold text-[#F5EFE6] sm:text-4xl">
                  {primaryPerfume.nameAr}
                </h2>
                <p className="mt-1 text-sm text-[#A69D91]">{primaryPerfume.nameEn}</p>

                <p className="mt-4 text-base leading-relaxed text-[#E2D9CC]">
                  {primaryReason?.reason || primaryPerfume.shortStory}
                </p>

                {/* Olfactory Pyramid */}
                <div className="mt-6 grid grid-cols-1 gap-4 border-y border-[#D4AF37]/15 py-5 sm:grid-cols-3">
                  <div>
                    <h3 className="text-xs font-semibold text-[#D4AF37]">الافتتاحية</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#F5EFE6]">
                      {primaryPerfume.notes.top.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-[#D4AF37]">قلب العطر</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#F5EFE6]">
                      {primaryPerfume.notes.heart.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-[#D4AF37]">القاعدة والثبات</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#F5EFE6]">
                      {primaryPerfume.notes.base.join(' · ')}
                    </p>
                  </div>
                </div>

                {primaryReason?.layeringTip && (
                  <p className="mt-4 text-sm leading-relaxed text-[#D4AF37]/90">
                    نصيحة التطييب: {primaryReason.layeringTip}
                  </p>
                )}
              </div>

              {/* Contiguous Purchase Controls — wrap-safe on all iPad widths */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3.5 border-t border-[#D4AF37]/10 pt-5">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1 rounded-xl border border-[#D4AF37]/25 bg-[#0B0908] p-1">
                    {primaryPerfume.variants.map((variant) => {
                      const active = variant.sizeMl === primaryVariant.sizeMl;
                      return (
                        <button
                          key={variant.sizeMl}
                          type="button"
                          onClick={() => {
                            playInteractiveSound('tap');
                            setSelectedSizes((prev) => ({
                              ...prev,
                              [primaryPerfume.id]: variant.sizeMl,
                            }));
                          }}
                          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums transition-all active:scale-95 ${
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
                    {primaryVariant.priceSar} ر.س
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      playInteractiveSound('tap');
                      onInspectPerfume(primaryPerfume);
                    }}
                    className="min-h-[44px] whitespace-nowrap rounded-2xl border border-[#D4AF37]/35 px-4 py-2.5 text-sm font-medium text-[#F5EFE6] transition-all hover:border-[#D4AF37] hover:text-[#F3E5AB] active:scale-[0.97]"
                  >
                    التفاصيل
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playInteractiveSound('advance');
                      onAddToBag(
                        primaryPerfume,
                        primaryVariant.sizeMl,
                        primaryVariant.priceSar,
                      );
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F4B942] to-[#FFD166] px-5 py-2.5 text-sm font-bold text-[#1A1002] transition-all hover:brightness-105 active:scale-[0.97]"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>إضافة إلى الحقيبة</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Companion + Layering Ritual */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {hasDistinctSecondary && (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D4AF37]/20 bg-[#14110F] p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6 lg:col-span-8">
              <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                <div className="h-32 w-24 shrink-0 overflow-hidden rounded-xl border border-[#D4AF37]/20">
                  <PerfumeVisual
                    perfume={secondaryPerfume}
                    compact
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#D4AF37]">
                    خيار بديل متوفر · {secondaryPerfume.audienceLabel} ·{' '}
                    {secondaryPerfume.familyLabel}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-[#F5EFE6]">
                    {secondaryPerfume.nameAr}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A69D91]">
                    {secondaryReason?.reason || secondaryPerfume.shortStory}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-[#D4AF37]/10 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                <span className="whitespace-nowrap text-lg font-bold tabular-nums text-[#F3E5AB]">
                  {secondaryVariant.priceSar} ر.س
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playInteractiveSound('advance');
                    onAddToBag(
                      secondaryPerfume,
                      secondaryVariant.sizeMl,
                      secondaryVariant.priceSar,
                    );
                  }}
                  className="min-h-[42px] whitespace-nowrap rounded-2xl border border-[#D4AF37]/45 px-4 py-2 text-xs font-semibold text-[#F3E5AB] transition-all hover:bg-[#D4AF37] hover:text-[#0B0908] active:scale-[0.97]"
                >
                  إضافة ({secondaryVariant.sizeMl} مل)
                </button>
              </div>
            </div>
          )}

          <div
            className={`flex flex-col justify-between rounded-2xl border border-[#D4AF37]/20 bg-[#14110F] p-5 sm:p-6 ${
              hasDistinctSecondary ? 'lg:col-span-4' : 'lg:col-span-12'
            }`}
          >
            <div>
              <h3 className="text-xs font-semibold text-[#D4AF37]">طقس التعطير المقترح</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#E2D9CC]">
                {result.customLayeringRitual}
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#D4AF37]/15 pt-4">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-2xl border border-[#D4AF37]/30 px-3.5 py-2 text-xs font-semibold text-[#F5EFE6] transition-all hover:border-[#D4AF37] active:scale-[0.97]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>إعادة الاستشارة</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playInteractiveSound('tap');
                  onBrowseCatalog();
                }}
                className="min-h-[42px] whitespace-nowrap rounded-2xl px-3 py-2 text-xs font-semibold text-[#D4AF37] transition-all hover:text-[#F3E5AB] active:scale-[0.97]"
              >
                تصفح جميع العطور
              </button>
              <button
                type="button"
                onClick={() => {
                  playInteractiveSound('tap');
                  onEndConsultation();
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-2xl border border-[#FF8FA3]/45 bg-[#380D1B]/75 px-4 py-2 text-xs font-bold text-[#FFD1DA] transition-all hover:border-[#FFB3C1] hover:bg-[#541428] active:scale-[0.97]"
              >
                <Power className="h-3.5 w-3.5" />
                <span>إنهاء الاستشارة</span>
              </button>
            </div>
          </div>
        </div>

        {/* WhatsApp Result Delivery & Marketing Follow-up Capture */}
        {(() => {
          const shareSummaryText = [
            `✨ *نتيجة الاستشارة العطرية من ${branding.name}*`,
            customerName.trim() ? `مرحباً ${customerName.trim()}،` : 'مرحباً بك،',
            `هويتك العطرية: *${result.archetypeTitle}*`,
            `الترشيح الأساسي: *${primaryPerfume.nameAr}* (${primaryPerfume.familyLabel} - ${primaryVariant.sizeMl} مل بسعر ${primaryVariant.priceSar} ر.س)`,
            `الخيار المكمل: *${secondaryPerfume.nameAr}*`,
            `طقس التعطير: ${result.customLayeringRitual}`,
          ].join('\n');

          const waMeUrl = savedLead
            ? `https://wa.me/${savedLead.whatsapp}?text=${encodeURIComponent(shareSummaryText)}`
            : '';

          return (
            <div className="mt-6 rounded-2xl border border-[#34D399]/35 bg-gradient-to-br from-[#0F4232]/70 via-[#0E261E]/85 to-[#14110F] p-5 sm:p-6">
              {savedLead ? (
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#34D399]/40 bg-[#34D399]/20 text-[#7CECC2]">
                      <CheckCircle2 className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F5EFE6]">
                        تم حفظ رقم الواتساب وإعداد رسالة النتيجة
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#CDE8DD]">
                        العميل: {savedLead.customerName} ·{' '}
                        <span dir="ltr" className="inline-block font-semibold tabular-nums">
                          {savedLead.displayPhone}
                        </span>{' '}
                        — محفوظ في قائمة المتابعة التسويقية لدى {branding.name}.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={waMeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playInteractiveSound('advance')}
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#25D366] to-[#34D399] px-5 py-2.5 text-sm font-bold text-[#052118] shadow-[0_8px_22px_rgba(52,211,153,0.28)] transition-all hover:brightness-105 active:scale-[0.97]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>إرسال النتيجة عبر واتساب</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={async () => {
                        playInteractiveSound('tap');
                        const ok = await copyTextSafely(shareSummaryText);
                        if (ok) {
                          setCopiedMessage(true);
                          window.setTimeout(() => setCopiedMessage(false), 2200);
                        }
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-2xl border border-[#D4AF37]/35 bg-[#14110F] px-4 py-2.5 text-xs font-semibold text-[#F3E5AB] transition-all hover:border-[#D4AF37] active:scale-[0.97]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{copiedMessage ? 'تم نسخ النتيجة' : 'نسخ النص'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playInteractiveSound('tap');
                        setSavedLead(null);
                      }}
                      className="min-h-[44px] whitespace-nowrap rounded-2xl px-3 py-2 text-xs font-medium text-[#A69D91] transition-colors hover:text-white"
                    >
                      تعديل الرقم
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setLeadError(null);
                    setLeadSaving(true);
                    try {
                      const saved = await onSaveLead({
                        rawPhone: whatsappInput,
                        customerName,
                        archetypeTitle: result.archetypeTitle,
                        primaryPerfumeName: primaryPerfume.nameAr,
                        secondaryPerfumeName: secondaryPerfume.nameAr,
                        audience: selections.audience,
                        families: selections.family,
                      });
                      playInteractiveSound('celebrate');
                      setSavedLead(saved);
                    } catch (err) {
                      setLeadError(
                        err instanceof Error
                          ? err.message
                          : 'يرجى التحقق من رقم الواتساب المدخل.',
                      );
                    } finally {
                      setLeadSaving(false);
                    }
                  }}
                  className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex items-start gap-3.5 lg:max-w-md">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#34D399]/40 bg-[#34D399]/20 text-[#7CECC2]">
                      <MessageCircle className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F5EFE6]">
                        استلام نتيجتك عبر واتساب
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#CDE8DD] sm:text-sm">
                        أدخل رقم الواتساب لإرسال تفاصيل عطرك المقترح والانضمام لقائمة العروض الحصرية من {branding.name}.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center lg:justify-end">
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="الاسم (اختياري)"
                      aria-label="اسم العميل (اختياري)"
                      className="min-h-[44px] w-full select-text rounded-2xl border border-[#34D399]/30 bg-[#0B0908]/90 px-4 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#786F65] focus:border-[#6EE7B7] focus:outline-none sm:max-w-[170px]"
                    />
                    <input
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      required
                      value={whatsappInput}
                      onChange={(e) => {
                        setWhatsappInput(e.target.value);
                        setLeadError(null);
                      }}
                      placeholder="05xxxxxxxx"
                      aria-label="رقم واتساب العميل"
                      className="min-h-[44px] w-full select-text rounded-2xl border border-[#34D399]/30 bg-[#0B0908]/90 px-4 py-2.5 text-left text-sm tabular-nums text-[#F5EFE6] placeholder:text-[#786F65] focus:border-[#6EE7B7] focus:outline-none sm:max-w-[190px]"
                    />
                    <button
                      type="submit"
                      disabled={leadSaving || !whatsappInput.trim()}
                      className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#25D366] to-[#34D399] px-5 py-2.5 text-sm font-bold text-[#052118] shadow-[0_8px_22px_rgba(52,211,153,0.25)] transition-all hover:brightness-105 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{leadSaving ? 'جاري الحفظ...' : 'حفظ وإرسال النتيجة'}</span>
                    </button>
                  </div>
                </form>
              )}

              {leadError && (
                <p role="alert" className="mt-2.5 text-xs font-medium text-amber-200">
                  {leadError}
                </p>
              )}
            </div>
          );
        })()}
      </section>
    );
  }

  return (
    <section className="mx-auto flex min-h-[calc(100dvh-118px)] max-w-6xl flex-col justify-center px-4 py-3 sm:px-6 sm:py-4">
      {/* Progress Dots + Step Counter */}
      <div className="flex flex-col items-center">
        <div
          className="flex items-center gap-2.5"
          role="progressbar"
          aria-valuenow={stepIndex + 1}
          aria-valuemin={1}
          aria-valuemax={CONSULTATION_STEPS.length}
        >
          {CONSULTATION_STEPS.map((step, idx) => {
            const isActive = idx === stepIndex;
            const rawValue = selections[step.id];
            const hasValue = Array.isArray(rawValue)
              ? rawValue.length > 0
              : Boolean(rawValue);
            const isCompleted = hasValue && idx < stepIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  if (idx <= stepIndex || hasValue) {
                    clearPendingAdvance();
                    playInteractiveSound('tap');
                    setStepIndex(idx);
                  }
                }}
                aria-label={`الخطوة ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all duration-200 active:scale-90 ${
                  isActive
                    ? 'w-9 bg-[#D4AF37] shadow-[0_0_12px_rgba(212,175,55,0.6)]'
                    : isCompleted
                      ? 'w-2.5 bg-[#D4AF37]/65'
                      : 'w-2.5 bg-white/15'
                }`}
              />
            );
          })}
        </div>

        <p className="mt-2.5 text-xs font-medium tracking-wide text-[#D4AF37] tabular-nums">
          الخطوة {currentStep.stepNumber} من 0{CONSULTATION_STEPS.length} · {branding.subtitle}
        </p>

        <h1 className="mt-1.5 max-w-3xl text-center font-display text-2xl font-bold leading-snug gold-shimmer-text sm:text-3xl lg:text-4xl">
          {currentStep.question}
        </h1>
        <p className="mt-1 max-w-xl text-center text-xs text-[#E6DDD0] sm:text-sm">
          {currentStep.helperText}
        </p>
      </div>

      {/* Choice Grid — Side-by-side horizontal layout on tablet landscape (zero scroll) */}
      {currentStep.options.some((opt) => Boolean(opt.group)) ? (
        <div className="mt-3.5 space-y-3 sm:mt-4 sm:space-y-3.5">
          {Array.from(
            new Set(currentStep.options.map((opt) => opt.group || 'خيارات أخرى')),
          ).map((groupLabel) => {
            const groupOptions = currentStep.options.filter(
              (opt) => (opt.group || 'خيارات أخرى') === groupLabel,
            );
            return (
              <div key={groupLabel}>
                <h2 className="mb-2 flex items-center gap-2.5 text-xs font-semibold tracking-wide text-[#D4AF37]">
                  <span className="h-px w-5 bg-[#D4AF37]/45" />
                  <span>{groupLabel}</span>
                  <span className="h-px flex-1 bg-[#D4AF37]/15" />
                </h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 min-[860px]:grid-cols-4">
                  {groupOptions.map((option) => {
                    const isSelected = isOptionSelected(option.value);
                    const tone = CARD_TONES[option.tone];
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleSelectOption(option.value)}
                        className={`group relative rounded-2xl border p-3.5 text-right transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] min-[860px]:min-h-[104px] ${
                          isSelected
                            ? tone.selectedSurface
                            : `${tone.surface} hover:-translate-y-0.5`
                        }`}
                      >
                        <div
                          dir="rtl"
                          className="flex h-full w-full flex-col justify-between gap-2 text-right"
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-[0_6px_16px_rgba(0,0,0,0.28)] ring-1 ring-white/15 transition-transform duration-150 group-hover:scale-110 ${tone.iconBox}`}
                              >
                                <OptionIcon iconKey={option.iconKey} />
                              </span>
                              <h3 className="font-display text-base font-bold leading-snug text-white xl:text-lg">
                                {option.title}
                              </h3>
                            </div>
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-150 ${
                                isSelected
                                  ? tone.checkBg
                                  : 'border-white/25 bg-black/20 text-transparent'
                              }`}
                            >
                              <Check className="h-3 w-3 stroke-[3]" />
                            </span>
                          </div>

                          <p className="w-full text-right text-xs leading-relaxed text-[#EDE5DA]">
                            {option.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className={`mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-4 ${
            currentStep.options.length === 3
              ? 'sm:grid-cols-3'
              : 'sm:grid-cols-2 min-[860px]:grid-cols-4'
          }`}
        >
          {currentStep.options.map((option) => {
            const isSelected = isOptionSelected(option.value);
            const tone = CARD_TONES[option.tone];
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleSelectOption(option.value)}
                className={`group relative rounded-2xl border p-4 text-right transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] min-[860px]:min-h-[146px] min-[860px]:p-5 ${
                  isSelected
                    ? tone.selectedSurface
                    : `${tone.surface} hover:-translate-y-0.5`
                }`}
              >
                <div
                  dir="rtl"
                  className="flex h-full w-full flex-col justify-between gap-3 text-right"
                >
                  <div className="flex w-full items-center justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-[0_6px_16px_rgba(0,0,0,0.28)] ring-1 ring-white/15 transition-transform duration-150 group-hover:scale-110 ${tone.iconBox}`}
                      >
                        <OptionIcon iconKey={option.iconKey} />
                      </span>
                      <h2 className="font-display text-lg font-bold leading-tight text-white xl:text-xl">
                        {option.title}
                      </h2>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-150 ${
                        isSelected
                          ? tone.checkBg
                          : 'border-white/25 bg-black/20 text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  </div>

                  <p className="w-full text-right text-xs leading-relaxed text-[#EDE5DA] sm:text-sm">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Final Step Compact Kiosk Note + Submit Bar */}
      {isFinalStep && (
        <div className="mt-4 rounded-2xl border border-[#D4AF37]/25 bg-[#14110F]/95 p-3.5 sm:mt-5 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <label
                htmlFor="personal-scent-note"
                className="sr-only"
              >
                أضف لمستك الخاصة (اختياري)
              </label>
              <input
                id="personal-scent-note"
                type="text"
                value={selections.personalNote}
                onChange={(e) =>
                  setSelections((prev) => ({...prev, personalNote: e.target.value}))
                }
                placeholder="ملاحظة خاصة لذائقتك (اختياري): مثل أفضل البخور مع الفانيليا..."
                className="w-full select-text rounded-2xl border border-[#D4AF37]/25 bg-[#0B0908] px-4 py-3 text-sm text-[#F5EFE6] placeholder:text-[#786F65] focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  clearPendingAdvance();
                  playInteractiveSound('tap');
                  setStepIndex((prev) => Math.max(0, prev - 1));
                }}
                className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-2xl border border-[#D4AF37]/25 px-4 py-2 text-sm font-medium text-[#A69D91] transition-all hover:border-[#D4AF37]/60 hover:text-[#F5EFE6] active:scale-[0.97]"
              >
                <ArrowRight className="h-4 w-4" />
                <span>السابق</span>
              </button>

              <button
                type="button"
                disabled={!selections.season}
                onClick={() => {
                  playInteractiveSound('advance');
                  void handleSubmitConsultation();
                }}
                className="min-h-[46px] whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F4B942] to-[#FFD166] px-6 py-2.5 text-sm font-bold text-[#1A1002] shadow-[0_8px_24px_rgba(244,185,66,0.28)] transition-all hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45"
              >
                كشف التوصية العطرية
              </button>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-3 rounded-xl border border-amber-500/40 bg-amber-950/30 px-4 py-2.5 text-sm text-amber-200"
            >
              {errorMessage}
            </div>
          )}
        </div>
      )}

      {/* Navigation Footer for Steps 1-4 */}
      {!isFinalStep && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 sm:mt-6">
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={() => {
                clearPendingAdvance();
                playInteractiveSound('tap');
                setStepIndex((prev) => Math.max(0, prev - 1));
              }}
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-2xl border border-[#D4AF37]/25 px-4 py-2 text-sm font-medium text-[#A69D91] transition-all hover:border-[#D4AF37]/60 hover:text-[#F5EFE6] active:scale-[0.97]"
            >
              <ArrowRight className="h-4 w-4" />
              <span>الخطوة السابقة</span>
            </button>
          ) : (
            <span className="text-xs text-[#A69D91]">
              اختر إحدى البطاقات للانتقال للخطوة التالية
            </span>
          )}

          {currentStep.allowMultiple ? (
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium tabular-nums text-[#E2D9CC]">
                {selections.family.length > 0
                  ? `تم اختيار ${selections.family.length} من النفحات`
                  : 'اختر نفحة واحدة أو أكثر'}
              </span>
              <button
                type="button"
                disabled={selections.family.length === 0}
                onClick={() => {
                  playInteractiveSound('advance');
                  setStepIndex((prev) => prev + 1);
                }}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F4B942] to-[#FFD166] px-6 py-2 text-sm font-bold text-[#1A1002] shadow-[0_8px_22px_rgba(244,185,66,0.28)] transition-all hover:brightness-105 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>التالي</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                playInteractiveSound('tap');
                onBrowseCatalog();
              }}
              className="min-h-[42px] whitespace-nowrap rounded-2xl px-3 py-2 text-sm font-medium text-[#D4AF37] underline-offset-4 transition-all hover:underline active:scale-[0.97]"
            >
              تصفح المجموعة مباشرة
            </button>
          )}
        </div>
      )}
    </section>
  );
}
