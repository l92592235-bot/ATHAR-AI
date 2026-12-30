import {type ChangeEvent, type FormEvent, useEffect, useState} from 'react';
import {
  Check,
  Copy,
  Download,
  Edit3,
  FileSpreadsheet,
  KeyRound,
  Link2,
  MessageCircle,
  PackageCheck,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  BOUTIQUE_PERFUMES,
  DEFAULT_STORE_BRANDING,
  FAMILY_FILTERS,
} from '../data/perfumes';
import type {
  AudienceKey,
  CustomerLead,
  Perfume,
  ScentFamilyKey,
  StoreBranding,
} from '../types/fragrance';
import {compressImageFileToDataUrl, copyTextSafely} from '../utils/clipboard';
import {
  downloadPerfumeCsvTemplate,
  inferFamilyFromNotes,
  parseNotesPyramid,
  parsePerfumesCsv,
  sanitizeSafeImageUrl,
} from '../utils/csvPerfumes';
import {playInteractiveSound} from '../utils/sound';
import {StoreEmblem} from './StoreEmblem';

interface StoreCustomizerModalProps {
  isOpen: boolean;
  storeId: string;
  branding: StoreBranding;
  perfumes: Perfume[];
  leads: CustomerLead[];
  onClose: () => void;
  onSaveBranding: (next: StoreBranding, newPin?: string) => Promise<void>;
  onSwitchStoreId: (nextStoreId: string) => void;
  onSavePerfumes: (nextPerfumes: Perfume[]) => Promise<void>;
  onToggleStock: (perfumeId: string, inStock: boolean) => Promise<void>;
  onDeleteLead: (id: string) => Promise<void>;
}

type AdminTab = 'branding' | 'perfumes' | 'inventory' | 'leads';

interface PerfumeFormDraft {
  id: string | null;
  nameAr: string;
  shortStory: string;
  imagePath: string;
  audienceKey: AudienceKey;
  familyKey: ScentFamilyKey;
  concentration: string;
  bestTime: string;
  occasion: string;
  notesText: string;
  size1: number;
  price1: string;
  size2: number;
  price2: string;
}

const EMPTY_PERFUME_DRAFT: PerfumeFormDraft = {
  id: null,
  nameAr: '',
  shortStory: '',
  imagePath: '',
  audienceKey: 'unisex',
  familyKey: 'oud',
  concentration: 'أو دو بارفان',
  bestTime: 'جميع الأوقات والمناسبات',
  occasion: '',
  notesText: '',
  size1: 50,
  price1: '450',
  size2: 100,
  price2: '720',
};

const AUDIENCE_LABELS: Record<AudienceKey, string> = {
  men: 'رجالي',
  women: 'نسائي',
  unisex: 'للجنسين',
};

export function StoreCustomizerModal({
  isOpen,
  storeId,
  branding,
  perfumes,
  leads,
  onClose,
  onSaveBranding,
  onSwitchStoreId,
  onSavePerfumes,
  onToggleStock,
  onDeleteLead,
}: StoreCustomizerModalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('branding');
  const [name, setName] = useState(branding.name);
  const [subtitle, setSubtitle] = useState(branding.subtitle);
  const [logoUrl, setLogoUrl] = useState(branding.logoUrl);
  const [storeIdInput, setStoreIdInput] = useState(storeId);
  const [newPinInput, setNewPinInput] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [isSavingBranding, setIsSavingBranding] = useState(false);

  const [inventorySearch, setInventorySearch] = useState('');
  const [perfumeSearch, setPerfumeSearch] = useState('');
  const [showPerfumeForm, setShowPerfumeForm] = useState(false);
  const [draft, setDraft] = useState<PerfumeFormDraft>(EMPTY_PERFUME_DRAFT);
  const [isSavingPerfumes, setIsSavingPerfumes] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [leadSearch, setLeadSearch] = useState('');
  const [copiedPhones, setCopiedPhones] = useState(false);
  const [deletingLeadId, setDeletingLeadId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(branding.name);
      setSubtitle(branding.subtitle);
      setLogoUrl(branding.logoUrl);
      setStoreIdInput(storeId);
      setNewPinInput('');
      setCopiedLink(false);
      setIsSavingBranding(false);
      setInventorySearch('');
      setPerfumeSearch('');
      setLeadSearch('');
      setCopiedPhones(false);
      setDeletingLeadId(null);
      setIsSavingPerfumes(false);
      setShowPerfumeForm(false);
      setDraft(EMPTY_PERFUME_DRAFT);
      setStatusMessage(null);
    }
  }, [isOpen, branding, storeId]);

  if (!isOpen) return null;

  const shareStoreUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?store=${encodeURIComponent(storeId)}`
      : `/?store=${encodeURIComponent(storeId)}`;

  const handleLogoFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStatusMessage(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 760);
      setLogoUrl(compressed);
      playInteractiveSound('select');
      setStatusMessage({
        type: 'success',
        text: 'تم رفع ومعالجة صورة الشعار في المعاينة. اضغط «حفظ التغييرات» لتثبيتها.',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر تحميل صورة الشعار.',
      });
    }
  };

  const handlePerfumeImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStatusMessage(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 680);
      setDraft((prev) => ({...prev, imagePath: compressed}));
      playInteractiveSound('select');
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر تحميل صورة العطر.',
      });
    }
  };

  const handleSaveBranding = async () => {
    if (isSavingBranding) return;
    setStatusMessage(null);
    const normalizedPin = newPinInput
      .trim()
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    if (normalizedPin && !/^\d{4,6}$/.test(normalizedPin)) {
      setStatusMessage({
        type: 'error',
        text: 'الرمز السري الجديد يجب أن يتكون من ٤ إلى ٦ أرقام فقط.',
      });
      return;
    }

    setIsSavingBranding(true);
    try {
      playInteractiveSound('advance');
      await onSaveBranding(
        {
          name: name.trim() || DEFAULT_STORE_BRANDING.name,
          subtitle: subtitle.trim() || DEFAULT_STORE_BRANDING.subtitle,
          logoUrl: logoUrl.trim() || DEFAULT_STORE_BRANDING.logoUrl,
        },
        normalizedPin || undefined,
      );
      onClose();
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر حفظ إعدادات المتجر.',
      });
    } finally {
      setIsSavingBranding(false);
    }
  };

  const handleResetBranding = () => {
    playInteractiveSound('tap');
    setName(DEFAULT_STORE_BRANDING.name);
    setSubtitle(DEFAULT_STORE_BRANDING.subtitle);
    setLogoUrl(DEFAULT_STORE_BRANDING.logoUrl);
    setStatusMessage({
      type: 'success',
      text: 'تمت استعادة الهوية الافتراضية في المعاينة. اضغط «حفظ التغييرات» لتطبيقها.',
    });
  };

  const handleStoreSwitchClick = () => {
    const cleaned = storeIdInput
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);

    if (cleaned.length < 2) {
      setStatusMessage({
        type: 'error',
        text: 'يرجى إدخال معرف متجر بأحرف إنجليزية أو أرقام (مثال: oud-house أو store-2).',
      });
      return;
    }

    if (cleaned === storeId) {
      setStatusMessage({
        type: 'success',
        text: `أنت تستخدم حالياً معرف المتجر «${storeId}».`,
      });
      return;
    }

    playInteractiveSound('advance');
    onSwitchStoreId(cleaned);
  };

  const handleCsvUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onerror = () => {
      setStatusMessage({
        type: 'error',
        text: 'تعذر قراءة ملف CSV المختار.',
      });
    };
    reader.onload = async () => {
      setIsSavingPerfumes(true);
      try {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const parsed = parsePerfumesCsv(text);

        const merged = [...perfumes];
        let addedCount = 0;
        let updatedCount = 0;

        for (const incoming of parsed) {
          const existingIdx = merged.findIndex(
            (item) => item.nameAr.trim() === incoming.nameAr.trim(),
          );
          if (existingIdx >= 0) {
            merged[existingIdx] = {
              ...merged[existingIdx],
              shortStory: incoming.shortStory,
              imagePath: incoming.imagePath || merged[existingIdx].imagePath,
              audienceKey: incoming.audienceKey,
              audienceLabel: incoming.audienceLabel,
              familyKey: incoming.familyKey,
              familyLabel: incoming.familyLabel,
              flaconTone: incoming.flaconTone,
              bestTime: incoming.bestTime,
              occasion: incoming.occasion || merged[existingIdx].occasion,
              notes: incoming.notes,
              concentration: incoming.concentration,
              inStock: incoming.inStock,
            };
            updatedCount++;
          } else {
            merged.push(incoming);
            addedCount++;
          }
        }

        await onSavePerfumes(merged);
        playInteractiveSound('celebrate');
        setStatusMessage({
          type: 'success',
          text: `تم استيراد ملف CSV بنجاح (إضافة ${addedCount} عطر · تحديث ${updatedCount} عطر).`,
        });
      } catch (err) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'تعذر قراءة ملف CSV.',
        });
      } finally {
        setIsSavingPerfumes(false);
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const startEditPerfume = (perfume: Perfume) => {
    playInteractiveSound('tap');
    const v1 = perfume.variants[0] || {sizeMl: 50, priceSar: 450};
    const v2 =
      perfume.variants[perfume.variants.length - 1] ||
      perfume.variants[0] || {sizeMl: 100, priceSar: 720};
    const combinedNotes = [
      perfume.notes.top.join(' · '),
      perfume.notes.heart.join(' · '),
      perfume.notes.base.join(' · '),
    ].join(' | ');

    setDraft({
      id: perfume.id,
      nameAr: perfume.nameAr,
      shortStory: perfume.shortStory,
      imagePath: perfume.imagePath || '',
      audienceKey: perfume.audienceKey,
      familyKey: perfume.familyKey,
      concentration: perfume.concentration,
      bestTime: perfume.bestTime,
      occasion: perfume.occasion || '',
      notesText: combinedNotes,
      size1: v1.sizeMl,
      price1: String(v1.priceSar),
      size2: v2.sizeMl === v1.sizeMl ? v1.sizeMl * 2 : v2.sizeMl,
      price2: String(v2.priceSar),
    });
    setShowPerfumeForm(true);
    setStatusMessage(null);
  };

  const handleSaveManualPerfume = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.nameAr.trim() || isSavingPerfumes) return;

    const familyOption = FAMILY_FILTERS.find((f) => f.key === draft.familyKey);
    const inferredTone = inferFamilyFromNotes(
      `${draft.familyKey} ${draft.notesText}`,
    ).flaconTone;

    const p1 = Math.max(50, Number(draft.price1) || 450);
    const p2 = Math.max(p1, Number(draft.price2) || 720);
    const existingItem = draft.id
      ? perfumes.find((item) => item.id === draft.id)
      : undefined;

    const nextFlaconTone =
      existingItem && existingItem.familyKey === draft.familyKey
        ? existingItem.flaconTone
        : inferredTone;

    const built: Perfume = {
      id:
        draft.id ||
        `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      nameAr: draft.nameAr.trim(),
      nameEn: existingItem?.nameEn || draft.nameAr.trim(),
      audienceKey: draft.audienceKey,
      audienceLabel: AUDIENCE_LABELS[draft.audienceKey],
      familyKey: draft.familyKey,
      familyLabel: familyOption?.label || existingItem?.familyLabel || 'عطر مميز',
      concentration: draft.concentration.trim() || 'أو دو بارفان',
      origin: existingItem?.origin || 'إصدار خاص للمتجر',
      imagePath: sanitizeSafeImageUrl(draft.imagePath),
      flaconTone: nextFlaconTone,
      shortStory:
        draft.shortStory.trim() || 'توليفة عطرية فاخرة من مختارات المتجر.',
      notes: parseNotesPyramid(draft.notesText),
      variants: [
        {sizeMl: draft.size1 || 50, priceSar: p1},
        {sizeMl: draft.size2 || 100, priceSar: p2},
      ],
      sillageLevel: existingItem?.sillageLevel || 'فوحان متوازن وثبات طويل',
      bestTime: draft.bestTime.trim() || 'جميع الأوقات والمناسبات',
      occasion: draft.occasion.trim() || undefined,
      tag: existingItem?.tag,
      inStock: existingItem ? existingItem.inStock !== false : true,
    };

    const nextList = draft.id
      ? perfumes.map((item) => (item.id === draft.id ? built : item))
      : [built, ...perfumes];

    setIsSavingPerfumes(true);
    try {
      await onSavePerfumes(nextList);
      playInteractiveSound('advance');
      setShowPerfumeForm(false);
      setDraft(EMPTY_PERFUME_DRAFT);
      setStatusMessage({
        type: 'success',
        text: draft.id
          ? `تم تحديث عطر «${built.nameAr}» وحفظه.`
          : `تمت إضافة عطر «${built.nameAr}» إلى القائمة.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر حفظ العطر.',
      });
    } finally {
      setIsSavingPerfumes(false);
    }
  };

  const handleDeletePerfume = async (perfumeId: string, perfumeName: string) => {
    if (isSavingPerfumes) return;
    setIsSavingPerfumes(true);
    try {
      playInteractiveSound('tap');
      const next = perfumes.filter((item) => item.id !== perfumeId);
      await onSavePerfumes(next);
      setStatusMessage({
        type: 'success',
        text: `تم حذف عطر «${perfumeName}» من القائمة.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر حذف العطر.',
      });
    } finally {
      setIsSavingPerfumes(false);
    }
  };

  const handleRestoreDefaultCatalog = async () => {
    if (isSavingPerfumes) return;
    setIsSavingPerfumes(true);
    try {
      playInteractiveSound('advance');
      await onSavePerfumes(BOUTIQUE_PERFUMES);
      setStatusMessage({
        type: 'success',
        text: 'تمت استعادة قائمة العطور الافتراضية بنجاح.',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر استعادة القائمة الافتراضية.',
      });
    } finally {
      setIsSavingPerfumes(false);
    }
  };

  const filteredInventory = perfumes.filter((p) => {
    const q = inventorySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.nameAr.toLowerCase().includes(q) ||
      p.familyLabel.toLowerCase().includes(q) ||
      p.audienceLabel.toLowerCase().includes(q)
    );
  });

  const inStockCount = perfumes.filter((p) => p.inStock !== false).length;
  const outOfStockCount = perfumes.length - inStockCount;

  const filteredCompanyPerfumes = perfumes.filter((p) => {
    const q = perfumeSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.nameAr.toLowerCase().includes(q) ||
      p.familyLabel.toLowerCase().includes(q) ||
      p.audienceLabel.toLowerCase().includes(q)
    );
  });

  const filteredLeads = leads.filter((lead) => {
    const q = leadSearch.trim().toLowerCase();
    if (!q) return true;
    const normalizedPhoneQuery = q.replace(/\s+/g, '').replace(/^05/, '9665');
    return (
      lead.customerName.toLowerCase().includes(q) ||
      lead.displayPhone.toLowerCase().includes(q) ||
      lead.whatsapp.toLowerCase().includes(normalizedPhoneQuery) ||
      lead.primaryPerfumeName.toLowerCase().includes(q) ||
      lead.archetypeTitle.toLowerCase().includes(q)
    );
  });

  const handleExportLeadsCsv = () => {
    playInteractiveSound('advance');
    const headers = [
      'الاسم',
      'رقم الواتساب',
      'الهوية العطرية',
      'العطر المرشح',
      'العطر البديل',
      'التاريخ',
    ];
    const rows = filteredLeads.map((lead) => [
      lead.customerName,
      lead.displayPhone,
      lead.archetypeTitle,
      lead.primaryPerfumeName,
      lead.secondaryPerfumeName,
      new Date(lead.createdAt).toLocaleString('ar-SA'),
    ]);
    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) =>
          row.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','),
        )
        .join('\n');

    const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `whatsapp-leads-${storeId}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyStoreLink = async () => {
    playInteractiveSound('tap');
    const ok = await copyTextSafely(shareStoreUrl);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } else {
      setStatusMessage({
        type: 'error',
        text: 'تعذر النسخ التلقائي في هذا المتصفح، يمكنك تحديد الرابط ونسخه يدوياً.',
      });
    }
  };

  const handleCopyAllNumbers = async () => {
    playInteractiveSound('tap');
    const numbers = filteredLeads.map((lead) => lead.displayPhone).join('\n');
    const ok = await copyTextSafely(numbers);
    if (ok) {
      setCopiedPhones(true);
      window.setTimeout(() => setCopiedPhones(false), 2000);
    } else {
      setStatusMessage({
        type: 'error',
        text: 'تعذر النسخ التلقائي، يمكنك استخدام زر «تصدير CSV» لتحميل جميع الأرقام.',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-customizer-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#14110F] p-5 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#D4AF37]/15 pb-4">
          <div>
            <h2
              id="store-customizer-title"
              className="font-display text-2xl font-bold text-[#F3E5AB]"
            >
              إدارة المتجر والتسويق
            </h2>
            <p className="mt-1 text-xs text-[#A69D91]">
              معرف المتجر النشط:{' '}
              <span dir="ltr" className="font-semibold text-[#FFD166]">
                {storeId}
              </span>{' '}
              · تتزامن التعديلات مباشرة عبر رابط المتجر الخاص
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playInteractiveSound('tap');
              onClose();
            }}
            aria-label="إغلاق وقفل الإدارة"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/25 text-[#A69D91] transition-colors hover:border-[#D4AF37] hover:text-[#F5EFE6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4-Tab Navigation Bar */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => {
              playInteractiveSound('select');
              setActiveTab('branding');
              setStatusMessage(null);
            }}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border px-3 py-2 text-xs font-bold transition-all active:scale-[0.98] ${
              activeTab === 'branding'
                ? 'border-[#FFD166] bg-gradient-to-br from-[#85540E] to-[#3D2505] text-white shadow-[0_6px_18px_rgba(255,209,102,0.22)]'
                : 'border-[#D4AF37]/20 bg-[#0B0908] text-[#A69D91] hover:text-[#F5EFE6]'
            }`}
          >
            <Palette className="h-4 w-4" />
            <span>هوية المتجر</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playInteractiveSound('select');
              setActiveTab('perfumes');
              setStatusMessage(null);
            }}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border px-3 py-2 text-xs font-bold transition-all active:scale-[0.98] ${
              activeTab === 'perfumes'
                ? 'border-[#7CC6FE] bg-gradient-to-br from-[#184B94] to-[#091C3B] text-white shadow-[0_6px_18px_rgba(124,198,254,0.22)]'
                : 'border-[#D4AF37]/20 bg-[#0B0908] text-[#A69D91] hover:text-[#F5EFE6]'
            }`}
          >
            <FileSpreadsheet className="h-4 w-4 text-[#8FD3FE]" />
            <span>إدارة العطور ({perfumes.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playInteractiveSound('select');
              setActiveTab('inventory');
              setStatusMessage(null);
            }}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border px-3 py-2 text-xs font-bold transition-all active:scale-[0.98] ${
              activeTab === 'inventory'
                ? 'border-[#D4B2FF] bg-gradient-to-br from-[#612B8A] to-[#240E36] text-white shadow-[0_6px_18px_rgba(185,131,255,0.22)]'
                : 'border-[#D4AF37]/20 bg-[#0B0908] text-[#A69D91] hover:text-[#F5EFE6]'
            }`}
          >
            <PackageCheck className="h-4 w-4 text-[#DEC4FF]" />
            <span>مخزون البوث</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playInteractiveSound('select');
              setActiveTab('leads');
              setStatusMessage(null);
            }}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border px-3 py-2 text-xs font-bold transition-all active:scale-[0.98] ${
              activeTab === 'leads'
                ? 'border-[#6EE7B7] bg-gradient-to-br from-[#0F5741] to-[#06241B] text-white shadow-[0_6px_18px_rgba(52,211,153,0.22)]'
                : 'border-[#D4AF37]/20 bg-[#0B0908] text-[#A69D91] hover:text-[#F5EFE6]'
            }`}
          >
            <Users className="h-4 w-4 text-[#7CECC2]" />
            <span>عملاء واتساب ({leads.length})</span>
          </button>
        </div>

        {statusMessage && (
          <div
            role="status"
            className={`mt-3 rounded-xl border px-4 py-2.5 text-xs font-medium ${
              statusMessage.type === 'success'
                ? 'border-[#34D399]/40 bg-[#0F4232]/50 text-[#A7F3D0]'
                : 'border-amber-400/40 bg-amber-950/40 text-amber-200'
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        {/* TAB 1: BRANDING, STORE ID & PIN */}
        {activeTab === 'branding' && (
          <div className="mt-4 flex-1 space-y-5 overflow-y-auto pl-1">
            {/* Store ID & Multi-Device Share Link */}
            <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#0B0908] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F3E5AB]">
                  <Link2 className="h-4 w-4 text-[#D4AF37]" />
                  <span>رابط ومعرف المتجر المستقل (Store ID)</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyStoreLink()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/35 px-3 py-1 text-xs font-semibold text-[#F3E5AB] hover:border-[#D4AF37]"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedLink ? 'تم نسخ الرابط' : 'نسخ رابط هذا المتجر'}</span>
                </button>
              </div>

              <p dir="ltr" className="mt-2 select-text truncate text-xs text-[#A69D91]">
                {shareStoreUrl}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={storeIdInput}
                  onChange={(e) => setStoreIdInput(e.target.value)}
                  placeholder="my-perfume-brand"
                  aria-label="معرف المتجر Store ID"
                  className="min-h-[38px] flex-1 select-text rounded-xl border border-[#D4AF37]/25 bg-[#14110F] px-3 py-1.5 text-left text-xs text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleStoreSwitchClick}
                  className="min-h-[38px] whitespace-nowrap rounded-xl border border-[#D4AF37]/40 bg-[#1B1611] px-3.5 py-1.5 text-xs font-semibold text-[#F3E5AB] hover:border-[#D4AF37]"
                >
                  فتح / تبديل المعرف
                </button>
              </div>
            </div>

            {/* Live Store Header Preview */}
            <div className="flex items-center gap-4 rounded-2xl border border-[#FFD166]/30 bg-[#0B0908] p-4">
              <StoreEmblem
                logoUrl={logoUrl}
                storeName={name || DEFAULT_STORE_BRANDING.name}
                size="lg"
              />
              <div>
                <p className="font-display text-xl font-bold text-[#FFF6DC]">
                  {name || DEFAULT_STORE_BRANDING.name}
                </p>
                <p className="mt-0.5 text-xs text-[#E6DDD0]">
                  {subtitle || DEFAULT_STORE_BRANDING.subtitle}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="store-name-input"
                  className="block text-xs font-semibold text-[#F3E5AB]"
                >
                  اسم المتجر
                </label>
                <input
                  id="store-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: دار العود الفاخر"
                  className="mt-1.5 w-full select-text rounded-xl border border-[#D4AF37]/25 bg-[#0B0908] px-4 py-2.5 text-sm text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="store-subtitle-input"
                  className="block text-xs font-semibold text-[#F3E5AB]"
                >
                  وصف المتجر المختصر
                </label>
                <input
                  id="store-subtitle-input"
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="مثال: بوتيك العطور النادرة · الرياض"
                  className="mt-1.5 w-full select-text rounded-xl border border-[#D4AF37]/25 bg-[#0B0908] px-4 py-2.5 text-sm text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#F3E5AB]">
                  شعار المتجر
                </label>
                <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#1B1611] px-3.5 py-2 text-xs font-semibold text-[#F3E5AB] transition-colors hover:border-[#D4AF37]">
                    <Upload className="h-4 w-4" />
                    <span>رفع صورة</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleLogoFileUpload(e)}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      playInteractiveSound('tap');
                      setLogoUrl(DEFAULT_STORE_BRANDING.logoUrl);
                      setStatusMessage({
                        type: 'success',
                        text: 'تم اختيار شعار اللوتس الافتراضي في المعاينة. اضغط «حفظ التغييرات» لتثبيته.',
                      });
                    }}
                    className="min-h-[40px] rounded-xl border border-[#FFD166]/35 px-3 py-2 text-xs font-medium text-[#FFF3D1] transition-all hover:border-[#FFD166]"
                  >
                    استعادة شعار اللوتس
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="store-pin-input"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#F3E5AB]"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#D4AF37]" />
                  <span>تغيير رمز الحماية (PIN) — اختياري</span>
                </label>
                <input
                  id="store-pin-input"
                  type="password"
                  inputMode="numeric"
                  dir="ltr"
                  maxLength={6}
                  value={newPinInput}
                  onChange={(e) =>
                    setNewPinInput(
                      e.target.value
                        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
                        .replace(/\D/g, ''),
                    )
                  }
                  placeholder="الافتراضي 1234 · أدخل 4-6 أرقام"
                  className="mt-1.5 w-full select-text rounded-xl border border-[#D4AF37]/25 bg-[#0B0908] px-4 py-2 text-left text-sm tabular-nums text-[#F5EFE6] placeholder:text-[#786F65] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D4AF37]/15 pt-4">
              <button
                type="button"
                onClick={handleResetBranding}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs text-[#A69D91] transition-colors hover:text-[#F3E5AB]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>استعادة الهوية الافتراضية</span>
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playInteractiveSound('tap');
                    onClose();
                  }}
                  className="min-h-[42px] rounded-2xl border border-[#D4AF37]/25 px-4 py-2 text-xs font-medium text-[#E2D9CC] transition-all hover:border-[#D4AF37]"
                >
                  قفل وإغلاق
                </button>
                <button
                  type="button"
                  disabled={isSavingBranding}
                  onClick={() => void handleSaveBranding()}
                  className="min-h-[42px] rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F4B942] to-[#FFD166] px-5 py-2 text-xs font-bold text-[#1A1002] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSavingBranding ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COMPANY PERFUME MANAGEMENT (CSV TEMPLATE / UPLOAD + MANUAL FORM) */}
        {activeTab === 'perfumes' && (
          <div className="mt-4 flex flex-1 flex-col overflow-hidden">
            {/* Bulk CSV Toolbar & Manual Add CTA */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#7CC6FE]/25 bg-[#0B121D] p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playInteractiveSound('tap');
                    downloadPerfumeCsvTemplate();
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#7CC6FE]/40 bg-[#122640] px-3.5 py-2 text-xs font-semibold text-[#CFE9FF] transition-all hover:border-[#7CC6FE]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>تحميل قالب إكسل CSV</span>
                </button>

                <label
                  className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#4EA8DE] to-[#7CC6FE] px-3.5 py-2 text-xs font-bold text-[#061326] transition-all hover:brightness-105 ${
                    isSavingPerfumes ? 'pointer-events-none opacity-60' : ''
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{isSavingPerfumes ? 'جاري الرفع...' : 'رفع ملف العطور CSV'}</span>
                  <input
                    type="file"
                    accept=".csv,text/csv,text/plain,application/vnd.ms-excel"
                    onChange={handleCsvUpload}
                    disabled={isSavingPerfumes}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={() => {
                  playInteractiveSound('select');
                  setDraft(EMPTY_PERFUME_DRAFT);
                  setShowPerfumeForm((prev) => !prev);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#FFD166] px-3.5 py-2 text-xs font-bold text-[#1A1002]"
              >
                <Plus className="h-4 w-4" />
                <span>{showPerfumeForm ? 'إخفاء النموذج' : 'إضافة عطر يدوياً'}</span>
              </button>
              <p className="w-full text-[11px] text-[#8FD3FE]/85">
                أعمدة القالب: اسم العطر · الوصف · رابط الصورة · الفئة · الوقت · المناسبة · النوتة الأساسية · الحالة
              </p>
            </div>

            {showPerfumeForm ? (
              <form
                onSubmit={(e) => void handleSaveManualPerfume(e)}
                className="mt-3 flex-1 space-y-3 overflow-y-auto rounded-2xl border border-[#D4AF37]/25 bg-[#0B0908] p-4"
              >
                <h3 className="font-display text-lg font-bold text-[#F3E5AB]">
                  {draft.id ? `تعديل عطر: ${draft.nameAr}` : 'إضافة عطر جديد للمتجر'}
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={draft.nameAr}
                    onChange={(e) => setDraft({...draft, nameAr: e.target.value})}
                    placeholder="اسم العطر *"
                    className="min-h-[40px] select-text rounded-xl border border-[#D4AF37]/25 bg-[#14110F] px-3 py-2 text-xs text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={draft.concentration}
                    onChange={(e) => setDraft({...draft, concentration: e.target.value})}
                    placeholder="التركيز (مثال: أو دو بارفان)"
                    className="min-h-[40px] select-text rounded-xl border border-[#D4AF37]/25 bg-[#14110F] px-3 py-2 text-xs text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                  />
                  <select
                    value={draft.audienceKey}
                    onChange={(e) =>
                      setDraft({...draft, audienceKey: e.target.value as AudienceKey})
                    }
                    className="min-h-[40px] rounded-xl border border-[#D4AF37]/25 bg-[#14110F] px-3 py-2 text-xs text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                  >
                    <option value="men">رجالي</option>
                    <option value="women">نسائي</option>
                    <option value="unisex">للجنسين</option>
                  </select>
                  <select
                    value={draft.familyKey}
                    onChange={(e) =>
                      setDraft({...draft, familyKey: e.target.value as ScentFamilyKey})
                    }
                    className="min-h-[40px] rounded-xl border border-[#D4AF37]/25 bg-[#14110F] px-3 py-2 text-xs text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                  >
                    {FAMILY_FILTERS.filter((f) => f.key !== 'all').map((family) => (
                      <option key={family.key} value={family.key}>
                        {family.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={draft.imagePath}
                      onChange={(e) => setDraft({...draft, imagePath: e.target.value})}
                      placeholder="https://... (رابط الصورة - اختياري)"
                      className="min-h-[40px] flex-1 select-text rounded-xl border border-[#D4AF37]/25 bg-[#14110F] px-3 py-2 text-left text-xs text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                    />
                    <label className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#D4AF37]/30 bg-[#1B1611] px-2.5 py-1.5 text-[11px] font-semibold text-[#F3E5AB] hover:border-[#D4AF37]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>صورة</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handlePerfumeImageUpload(e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <input
                    type="text"
                    value={draft.bestTime}
                    onChange={(e) => setDraft({...draft, bestTime: e.target.value})}
                    placeholder="الوقت الأنسب (مثال: المساء والشتاء)"
                    className="min-h-[40px] select-text rounded-xl border border-[#D4AF37]/25 bg-[#14110F] px-3 py-2 text-xs text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                  />

                  <input
                    type="text"
                    value={draft.occasion}
                    onChange={(e) => setDraft({...draft, occasion: e.target.value})}
                    placeholder="المناسبة (مثال: المناسبات الرسمية / يومي)"
                    className="min-h-[40px] select-text rounded-xl border border-[#D4AF37]/25 bg-[#14110F] px-3 py-2 text-xs text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none sm:col-span-2"
                  />

                  <input
                    type="number"
                    min={1}
                    value={draft.price1}
                    onChange={(e) => setDraft({...draft, price1: e.target.value})}
                    placeholder={`سعر ${draft.size1} مل (ر.س)`}
                    className="min-h-[40px] select-text rounded-xl border border-[#D4AF37]/25 bg-[#14110F] px-3 py-2 text-xs tabular-nums text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                  />
                  <input
                    type="number"
                    min={1}
                    value={draft.price2}
                    onChange={(e) => setDraft({...draft, price2: e.target.value})}
                    placeholder={`سعر ${draft.size2} مل (ر.س)`}
                    className="min-h-[40px] select-text rounded-xl border border-[#D4AF37]/25 bg-[#14110F] px-3 py-2 text-xs tabular-nums text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <input
                  type="text"
                  value={draft.notesText}
                  onChange={(e) => setDraft({...draft, notesText: e.target.value})}
                  placeholder="النوتة الأساسية والعطرية (افصلها بفاصلة أو | مثل: برغموت | عود وورد | مسك)"
                  className="min-h-[40px] w-full select-text rounded-xl border border-[#D4AF37]/25 bg-[#14110F] px-3 py-2 text-xs text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                />

                <textarea
                  rows={2}
                  value={draft.shortStory}
                  onChange={(e) => setDraft({...draft, shortStory: e.target.value})}
                  placeholder="وصف العطر..."
                  className="w-full select-text rounded-xl border border-[#D4AF37]/25 bg-[#14110F] px-3 py-2 text-xs text-[#F5EFE6] focus:border-[#D4AF37] focus:outline-none"
                />

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPerfumeForm(false);
                      setDraft(EMPTY_PERFUME_DRAFT);
                    }}
                    className="min-h-[38px] rounded-xl border border-[#D4AF37]/25 px-4 py-1.5 text-xs text-[#A69D91]"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingPerfumes}
                    className="min-h-[38px] rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#FFD166] px-5 py-1.5 text-xs font-bold text-[#1A1002] disabled:opacity-50"
                  >
                    {isSavingPerfumes
                      ? 'جاري الحفظ...'
                      : draft.id
                        ? 'حفظ التعديلات'
                        : 'إضافة العطر'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="relative mt-3">
                  <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#786F65]" />
                  <input
                    type="text"
                    value={perfumeSearch}
                    onChange={(e) => setPerfumeSearch(e.target.value)}
                    placeholder="ابحث في قائمة العطور..."
                    className="min-h-[40px] w-full select-text rounded-xl border border-[#D4AF37]/25 bg-[#0B0908] py-2 pl-3 pr-9 text-xs text-[#F5EFE6] placeholder:text-[#786F65] focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pl-1">
                  {filteredCompanyPerfumes.length === 0 ? (
                    <div className="rounded-2xl border border-[#D4AF37]/15 bg-[#0B0908] p-7 text-center">
                      <p className="font-display text-lg text-[#F3E5AB]">
                        {perfumes.length === 0
                          ? 'قائمة العطور فارغة حالياً'
                          : 'لا توجد عطور مطابقة لبحثك'}
                      </p>
                      {perfumes.length === 0 && (
                        <button
                          type="button"
                          disabled={isSavingPerfumes}
                          onClick={() => void handleRestoreDefaultCatalog()}
                          className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 px-4 py-1.5 text-xs font-semibold text-[#F3E5AB] hover:border-[#D4AF37]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>استعادة القائمة الافتراضية</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    filteredCompanyPerfumes.map((perfume) => (
                      <div
                        key={perfume.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/20 bg-[#0B0908] p-3.5"
                      >
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate font-display text-base font-bold text-[#F5EFE6]">
                            {perfume.nameAr}
                          </h4>
                          <p className="mt-0.5 text-xs text-[#A69D91]">
                            {perfume.audienceLabel} · {perfume.familyLabel} ·{' '}
                            {perfume.concentration}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditPerfume(perfume)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#7CC6FE]/35 px-3 py-1 text-xs font-semibold text-[#8FD3FE] hover:border-[#7CC6FE]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>تعديل</span>
                          </button>
                          <button
                            type="button"
                            disabled={isSavingPerfumes}
                            onClick={() =>
                              void handleDeletePerfume(perfume.id, perfume.nameAr)
                            }
                            aria-label={`حذف ${perfume.nameAr}`}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF37]/20 text-[#A69D91] hover:border-amber-400/50 hover:text-amber-300 disabled:opacity-40"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3: SELLER BOOTH INVENTORY TOGGLE */}
        {activeTab === 'inventory' && (
          <div className="mt-4 flex flex-1 flex-col overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 sm:min-w-[240px]">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#786F65]" />
                <input
                  type="text"
                  value={inventorySearch}
                  onChange={(e) => setInventorySearch(e.target.value)}
                  placeholder="بحث سريع عن عطر في مخزون البوث..."
                  className="min-h-[42px] w-full select-text rounded-xl border border-[#D4AF37]/25 bg-[#0B0908] py-2 pl-3 pr-9 text-xs text-[#F5EFE6] placeholder:text-[#786F65] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3 text-xs font-semibold tabular-nums">
                <span className="text-[#7CECC2]">متوفر: {inStockCount}</span>
                <span className="text-[#D4AF37]/40">·</span>
                <span className="text-amber-300">نفد من المخزون: {outOfStockCount}</span>
              </div>
            </div>

            <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pl-1">
              {filteredInventory.length === 0 ? (
                <div className="rounded-2xl border border-[#D4AF37]/15 bg-[#0B0908] p-7 text-center">
                  <p className="font-display text-lg text-[#F3E5AB]">
                    لا توجد عطور مطابقة لبحثك في المخزون
                  </p>
                </div>
              ) : (
                filteredInventory.map((perfume) => {
                  const isAvailable = perfume.inStock !== false;
                  const isUpdating = togglingId === perfume.id;
                  return (
                    <div
                      key={perfume.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/20 bg-[#0B0908] p-3.5"
                    >
                      <div className="min-w-0">
                        <h4 className="truncate font-display text-lg font-bold text-[#F5EFE6]">
                          {perfume.nameAr}
                        </h4>
                        <p className="text-xs text-[#A69D91]">
                          {perfume.audienceLabel} · {perfume.familyLabel}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span
                          className={`text-xs font-bold ${
                            isAvailable ? 'text-[#7CECC2]' : 'text-amber-300'
                          }`}
                        >
                          {isAvailable ? 'متوفر' : 'نفد من المخزون'}
                        </span>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={isAvailable}
                          aria-label={`تبديل توفر ${perfume.nameAr}`}
                          disabled={isUpdating}
                          onClick={async () => {
                            setTogglingId(perfume.id);
                            setStatusMessage(null);
                            playInteractiveSound('select');
                            try {
                              await onToggleStock(perfume.id, !isAvailable);
                            } catch (err) {
                              setStatusMessage({
                                type: 'error',
                                text:
                                  err instanceof Error
                                    ? err.message
                                    : 'تعذر تحديث حالة المخزون.',
                              });
                            } finally {
                              setTogglingId(null);
                            }
                          }}
                          className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border p-1 transition-colors disabled:opacity-50 ${
                            isAvailable
                              ? 'border-[#34D399] bg-[#147054]'
                              : 'border-amber-400/50 bg-[#3B1E10]'
                          }`}
                        >
                          <span
                            className={`inline-block h-6 w-6 rounded-full bg-white shadow transition-transform ${
                              isAvailable ? '-translate-x-6' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 4: WHATSAPP MARKETING LEADS */}
        {activeTab === 'leads' && (
          <div className="mt-4 flex flex-1 flex-col overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <input
                type="text"
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
                placeholder="بحث بالاسم أو الرقم أو العطر..."
                className="min-h-[40px] flex-1 select-text rounded-xl border border-[#D4AF37]/25 bg-[#0B0908] px-3.5 py-2 text-xs text-[#F5EFE6] placeholder:text-[#786F65] focus:border-[#D4AF37] focus:outline-none sm:min-w-[220px]"
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={filteredLeads.length === 0}
                  onClick={() => void handleCopyAllNumbers()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D4AF37]/30 px-3 py-2 text-xs font-semibold text-[#F3E5AB] transition-all hover:border-[#D4AF37] disabled:opacity-40"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copiedPhones ? 'تم النسخ' : 'نسخ الأرقام'}</span>
                </button>

                <button
                  type="button"
                  disabled={filteredLeads.length === 0}
                  onClick={handleExportLeadsCsv}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#FFD166] px-3.5 py-2 text-xs font-bold text-[#1A1002] transition-all hover:brightness-105 disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>تصدير CSV</span>
                </button>
              </div>
            </div>

            <div className="mt-4 flex-1 space-y-3 overflow-y-auto pl-1">
              {filteredLeads.length === 0 ? (
                <div className="rounded-2xl border border-[#D4AF37]/15 bg-[#0B0908] p-8 text-center">
                  <p className="font-display text-xl text-[#F3E5AB]">
                    {leads.length === 0
                      ? 'لا توجد أرقام محفوظة بعد'
                      : 'لا توجد نتائج مطابقة للبحث'}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A69D91]">
                    عند إدخال رقم واتساب الزبون في صفحة نتيجة الاستشارة، سيُحفظ هنا تلقائياً لمتابعة التسويق وإرسال العروض.
                  </p>
                </div>
              ) : (
                filteredLeads.map((lead) => {
                  const followUpMsg = [
                    `مرحباً ${lead.customerName}، معك ${branding.name} ✨`,
                    `يسعدنا متابعتك بخصوص توصيتك العطرية (${lead.primaryPerfumeName || lead.archetypeTitle})، ولدينا عرض خاص لك عند زيارتك القادمة أو للطلب عبر المتجر.`,
                  ].join('\n');

                  return (
                    <div
                      key={lead.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D4AF37]/20 bg-[#0B0908] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-lg font-bold text-[#F5EFE6]">
                            {lead.customerName}
                          </span>
                          <span className="text-[#D4AF37]/50">·</span>
                          <span
                            dir="ltr"
                            className="text-xs font-semibold tabular-nums text-[#7CECC2]"
                          >
                            {lead.displayPhone}
                          </span>
                        </div>
                        <p className="text-xs text-[#D4AF37]">
                          {lead.primaryPerfumeName} · {lead.archetypeTitle}
                        </p>
                        <p className="text-[11px] text-[#786F65]">
                          {new Date(lead.createdAt).toLocaleString('ar-SA')}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <a
                          href={`https://wa.me/${lead.whatsapp}?text=${encodeURIComponent(followUpMsg)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => playInteractiveSound('advance')}
                          className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#34D399]/40 bg-[#0F4232]/70 px-3 py-1.5 text-xs font-semibold text-[#7CECC2] transition-all hover:bg-[#34D399] hover:text-[#052118]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>مراسلة تسويقية</span>
                        </a>

                        <button
                          type="button"
                          disabled={deletingLeadId === lead.id}
                          aria-label="حذف الرقم"
                          onClick={async () => {
                            setDeletingLeadId(lead.id);
                            setStatusMessage(null);
                            playInteractiveSound('tap');
                            try {
                              await onDeleteLead(lead.id);
                            } catch (err) {
                              setStatusMessage({
                                type: 'error',
                                text:
                                  err instanceof Error
                                    ? err.message
                                    : 'تعذر حذف الرقم حالياً.',
                              });
                            } finally {
                              setDeletingLeadId(null);
                            }
                          }}
                          className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#D4AF37]/20 text-[#A69D91] transition-colors hover:border-amber-400/50 hover:text-amber-300 disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
