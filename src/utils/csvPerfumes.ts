import type {AudienceKey, Perfume, ScentFamilyKey} from '../types/fragrance';

export const PERFUME_CSV_HEADERS = [
  'اسم العطر',
  'الوصف',
  'رابط الصورة',
  'الفئة',
  'الوقت',
  'المناسبة',
  'النوتة الأساسية',
  'الحالة',
] as const;

export function downloadPerfumeCsvTemplate(): void {
  const sampleRows = [
    [
      'عود الأمراء الملكي',
      'توليفة فاخرة من العود الكمبودي المعتق مع الزعفران والعنبر الأسود لحضور مهيب.',
      '',
      'رجالي',
      'المساء والشتاء',
      'المناسبات الرسمية والسهرات',
      'عود كمبودي · عنبر · صندل',
      'متوفر',
    ],
    [
      'نسيم البرغموت والمسك',
      'عطر مشرق ومنعش يجمع بين الحمضيات الإيطالية وزهر البرتقال والمسك الأبيض النقي.',
      '',
      'للجنسين',
      'النهار والصيف',
      'الاستخدام اليومي واجتماعات العمل',
      'برغموت · ياسمين · مسك أبيض',
      'متوفر',
    ],
  ];

  const csvContent =
    '\uFEFF' +
    [PERFUME_CSV_HEADERS, ...sampleRows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','),
      )
      .join('\n');

  const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'perfumes-template.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function parseCsvRows(text: string): string[][] {
  const cleaned = text.replace(/^\uFEFF/, '');
  const firstLine = cleaned.split(/\r?\n/)[0] || '';
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;
  const delimiter = semiCount > commaCount ? ';' : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = '';
    } else if (ch !== '\r') {
      field += ch;
    }
  }

  row.push(field.trim());
  if (row.some((cell) => cell.length > 0)) {
    rows.push(row);
  }

  return rows;
}

export function sanitizeSafeImageUrl(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }
  return undefined;
}

function inferAudience(raw: string): {
  audienceKey: AudienceKey;
  audienceLabel: string;
} {
  const val = raw.trim();
  if (/نسائ|أنث|سيد|women|female/i.test(val)) {
    return {audienceKey: 'women', audienceLabel: 'نسائي'};
  }
  if (/رجال|ذكر|men|male/i.test(val)) {
    return {audienceKey: 'men', audienceLabel: 'رجالي'};
  }
  return {audienceKey: 'unisex', audienceLabel: 'للجنسين'};
}

function parseStockStatus(raw: string): boolean {
  const val = raw.trim().toLowerCase();
  if (!val) return true;
  if (/نفد|نافد|غير متوفر|غير موجود|out|unavailable|false|0|لا/.test(val)) {
    return false;
  }
  return true;
}

export function inferFamilyFromNotes(notesText: string): {
  familyKey: ScentFamilyKey;
  familyLabel: string;
  flaconTone: Perfume['flaconTone'];
} {
  const t = notesText.toLowerCase();
  if (/عود|صندل|خشب|أرز|باتشول|بخور|لبان|oud|wood/.test(t)) {
    return {familyKey: 'oud', familyLabel: 'عود وأخشاب', flaconTone: 'obsidian'};
  }
  if (/عنبر|زعفران|هيل|قرفة|توابل|قرنفل|فلفل|amber|spice/.test(t)) {
    return {familyKey: 'amber', familyLabel: 'عنبر وتوابل', flaconTone: 'amber'};
  }
  if (/برغموت|ليمون|يوسفي|نارنج|حمض|جريب|برتقال|citrus/.test(t)) {
    return {familyKey: 'citrus', familyLabel: 'حمضيات وانتعاش', flaconTone: 'citrus'};
  }
  if (/فانيليا|تونكا|عسل|كراميل|قهوة|شوكول|لوز|حلو|غورماند|vanilla|tonka/.test(t)) {
    return {familyKey: 'gourmand', familyLabel: 'فانيليا وغورماند', flaconTone: 'gourmand'};
  }
  if (/جلد|شمواه|تبغ|دخان|بتولا|لابدانوم|leather/.test(t)) {
    return {familyKey: 'leather', familyLabel: 'جلود ودخانية', flaconTone: 'copper'};
  }
  if (/ورد|ياسمين|زهر|فاوانيا|فل|سوسن|floral|rose/.test(t)) {
    return {familyKey: 'floral', familyLabel: 'زهور شرقية', flaconTone: 'crimson'};
  }
  if (/بحر|لافندر|نعناع|شاي|عشب|أخضر|تين|marine|fresh/.test(t)) {
    return {familyKey: 'fresh', familyLabel: 'أعشاب ونسائم بحرية', flaconTone: 'cobalt'};
  }
  return {familyKey: 'musk', familyLabel: 'مسك وبودرة', flaconTone: 'ivory'};
}

export function parseNotesPyramid(notesRaw: string): Perfume['notes'] {
  const cleaned = notesRaw.trim();
  if (!cleaned) {
    return {
      top: ['برغموت ناعم'],
      heart: ['نفحات شرقية مختارة'],
      base: ['مسك أبيض وخشب الصندل'],
    };
  }

  if (cleaned.includes('|')) {
    const sections = cleaned.split('|').map((part) =>
      part
        .split(/[،,·]+/)
        .map((n) => n.trim())
        .filter(Boolean),
    );
    return {
      top: sections[0]?.length ? sections[0] : ['برغموت ناعم'],
      heart: sections[1]?.length ? sections[1] : sections[0] || ['نفحات قلب العطر'],
      base: sections[2]?.length
        ? sections[2]
        : sections[1] || sections[0] || ['قاعدة ثابتة'],
    };
  }

  const all = cleaned
    .split(/[،,·/]+/)
    .map((n) => n.trim())
    .filter(Boolean);

  if (all.length <= 2) {
    return {
      top: all.slice(0, 1),
      heart: all,
      base: all.slice(-1),
    };
  }

  const chunk = Math.ceil(all.length / 3);
  return {
    top: all.slice(0, chunk),
    heart: all.slice(chunk, chunk * 2),
    base: all.slice(chunk * 2),
  };
}

export function parsePerfumesCsv(csvText: string): Perfume[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error('الملف فارغ أو لا يحتوي على صفوف عطور بعد سطر العناوين.');
  }

  const header = rows[0].map((h) => h.trim());
  const findCol = (keywords: string[], fallbackIndex: number) => {
    const idx = header.findIndex((col) =>
      keywords.some((kw) => col.includes(kw)),
    );
    return idx >= 0 ? idx : fallbackIndex;
  };

  const nameIdx = findCol(['اسم العطر', 'الاسم', 'name'], 0);
  const descIdx = findCol(['الوصف', 'القصة', 'description'], 1);
  const imgIdx = findCol(['رابط الصورة', 'الصورة', 'رابط', 'image'], 2);
  const categoryIdx = findCol(['الفئة', 'الجنس', 'category', 'gender'], 3);
  const timeIdx = findCol(['الوقت', 'time'], 4);
  const occasionIdx = findCol(['المناسبة', 'occasion'], 5);
  const notesIdx = findCol(
    ['النوتة الأساسية', 'النوتات العطرية', 'النوتات', 'النوتة', 'النفحات', 'notes'],
    6,
  );
  const statusIdx = findCol(['الحالة', 'المخزون', 'التوفر', 'status', 'stock'], 7);
  const concIdx = findCol(['التركيز', 'concentration'], -1);

  const imported: Perfume[] = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const nameAr = (row[nameIdx] || '').trim();
    if (!nameAr) continue;

    const shortStory =
      (row[descIdx] || '').trim() ||
      'توليفة عطرية فاخرة من مختارات المتجر الحصرية.';
    const imagePath = sanitizeSafeImageUrl(row[imgIdx] || '');
    const {audienceKey, audienceLabel} = inferAudience(row[categoryIdx] || '');
    const timeVal = (row[timeIdx] || '').trim();
    const occasionVal = (row[occasionIdx] || '').trim();
    const bestTime =
      [timeVal, occasionVal].filter(Boolean).join(' · ') ||
      'جميع الأوقات والمناسبات';
    const notesRaw = (row[notesIdx] || '').trim();
    const statusRaw = statusIdx >= 0 ? (row[statusIdx] || '').trim() : '';
    const inStock = parseStockStatus(statusRaw);
    const concentration =
      (concIdx >= 0 ? row[concIdx] : '')?.trim() || 'أو دو بارفان';

    const {familyKey, familyLabel, flaconTone} = inferFamilyFromNotes(
      `${nameAr} ${shortStory} ${notesRaw}`,
    );

    const slug =
      nameAr
        .replace(/\s+/g, '-')
        .replace(/[^\u0600-\u06FFa-zA-Z0-9-]/g, '')
        .slice(0, 28) || `perfume-${i}`;

    imported.push({
      id: `csv-${slug}-${i}`,
      nameAr,
      nameEn: nameAr,
      audienceKey,
      audienceLabel,
      familyKey,
      familyLabel,
      concentration,
      origin: 'إصدار خاص للمتجر',
      imagePath,
      flaconTone,
      shortStory,
      notes: parseNotesPyramid(notesRaw),
      variants: [
        {sizeMl: 50, priceSar: 450},
        {sizeMl: 100, priceSar: 720},
      ],
      sillageLevel: 'فوحان متوازن وثبات يدوم طوال اليوم',
      bestTime,
      occasion: occasionVal || undefined,
      inStock,
    });
  }

  if (imported.length === 0) {
    throw new Error('لم يتم العثور على أي عطر صالح داخل ملف CSV.');
  }

  return imported;
}
