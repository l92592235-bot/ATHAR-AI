import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {GoogleGenAI, ThinkingLevel, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getOrCreateAdminSecret(): string {
  if (process.env.STORE_ADMIN_SECRET) {
    return process.env.STORE_ADMIN_SECRET;
  }
  const secretPath = path.resolve(__dirname, 'data', '.admin-secret');
  try {
    if (fs.existsSync(secretPath)) {
      const existing = fs.readFileSync(secretPath, 'utf-8').trim();
      if (existing.length >= 32) return existing;
    }
    const dir = path.dirname(secretPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, {recursive: true});
    }
    const generated = crypto.randomBytes(24).toString('hex');
    fs.writeFileSync(secretPath, generated, {encoding: 'utf-8', mode: 0o600});
    return generated;
  } catch {
    return crypto.randomBytes(24).toString('hex');
  }
}

const ADMIN_TOKEN_SECRET = getOrCreateAdminSecret();

interface ConsultCatalogItem {
  id: string;
  nameAr: string;
  audienceLabel: string;
  familyLabel: string;
  concentration: string;
  shortStory: string;
  notes: {
    top: string[];
    heart: string[];
    base: string[];
  };
  sillageLevel: string;
  bestTime: string;
  occasion?: string;
}

interface ConsultRequestBody {
  storeName?: string;
  selections?: {
    audience?: string;
    occasion?: string;
    family?: string | string[];
    intensity?: string;
    season?: string;
    personalNote?: string;
  };
  catalog?: ConsultCatalogItem[];
  unavailableNames?: string[];
}

interface CustomerLeadRecord {
  id: string;
  customerName: string;
  whatsapp: string;
  displayPhone: string;
  storeName: string;
  archetypeTitle: string;
  primaryPerfumeName: string;
  secondaryPerfumeName: string;
  audience: string;
  families: string[];
  createdAt: string;
}

interface StoreRecord {
  storeId: string;
  branding: {name: string; subtitle: string; logoUrl: string} | null;
  perfumes: unknown[] | null;
  leads: CustomerLeadRecord[];
  pinHash: string;
  updatedAt: string;
}

const LEADS_FILE_PATH = path.resolve(__dirname, 'data', 'whatsapp-leads.json');
const STORES_DIR_PATH = path.resolve(__dirname, 'data', 'stores');

function sanitizeStoreId(raw: string | undefined): string {
  const cleaned = (raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return cleaned.length >= 2 ? cleaned : 'dar-aljawhar';
}

function hashPin(pin: string, storeId: string): string {
  return crypto
    .createHash('sha256')
    .update(`${storeId}::${pin}`)
    .digest('hex');
}

function createAdminToken(storeId: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 4;
  const payload = `${storeId}:${exp}`;
  const sig = crypto
    .createHmac('sha256', ADMIN_TOKEN_SECRET)
    .update(payload)
    .digest('hex');
  return `${payload}:${sig}`;
}

function isValidAdminToken(token: string | undefined, storeId: string): boolean {
  if (!token) return false;
  const parts = token.split(':');
  if (parts.length !== 3) return false;
  const [tokenStoreId, expStr, sig] = parts;
  if (tokenStoreId !== storeId) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const expected = crypto
    .createHmac('sha256', ADMIN_TOKEN_SECRET)
    .update(`${tokenStoreId}:${expStr}`)
    .digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

function readLeadsFile(): CustomerLeadRecord[] {
  try {
    if (!fs.existsSync(LEADS_FILE_PATH)) {
      return [];
    }
    const raw = fs.readFileSync(LEADS_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomerLeadRecord[]) : [];
  } catch {
    return [];
  }
}

function getStoreFilePath(storeId: string): string {
  return path.join(STORES_DIR_PATH, `${storeId}.json`);
}

function readStoreRecord(rawStoreId?: string): StoreRecord {
  const storeId = sanitizeStoreId(rawStoreId);
  const filePath = getStoreFilePath(storeId);
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Partial<StoreRecord>;
      return {
        storeId,
        branding: parsed.branding ?? null,
        perfumes: Array.isArray(parsed.perfumes) ? parsed.perfumes : null,
        leads: Array.isArray(parsed.leads) ? parsed.leads : [],
        pinHash: parsed.pinHash || hashPin('1234', storeId),
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
  } catch {
    // fallback below
  }

  const migratedLeads = storeId === 'dar-aljawhar' ? readLeadsFile() : [];
  return {
    storeId,
    branding: null,
    perfumes: null,
    leads: migratedLeads,
    pinHash: hashPin('1234', storeId),
    updatedAt: new Date().toISOString(),
  };
}

function writeStoreRecord(record: StoreRecord): StoreRecord {
  if (!fs.existsSync(STORES_DIR_PATH)) {
    fs.mkdirSync(STORES_DIR_PATH, {recursive: true});
  }
  const updated: StoreRecord = {
    ...record,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(
    getStoreFilePath(record.storeId),
    JSON.stringify(updated, null, 2),
    'utf-8',
  );
  return updated;
}

function normalizeWhatsappNumber(rawPhone: string): {
  whatsapp: string;
  displayPhone: string;
} | null {
  const trimmed = rawPhone.trim();
  const arabicToWestern = trimmed.replace(/[٠-٩]/g, (d) =>
    String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)),
  );
  let digits = arabicToWestern.replace(/\D/g, '');
  if (!digits) return null;

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  // Convert Saudi local mobile format (05xxxxxxxx -> 9665xxxxxxxx, 5xxxxxxxx -> 9665xxxxxxxx)
  if (digits.length === 10 && digits.startsWith('05')) {
    digits = `966${digits.slice(1)}`;
  } else if (digits.length === 9 && digits.startsWith('5')) {
    digits = `966${digits}`;
  } else if (digits.startsWith('0') && digits.length >= 9) {
    digits = digits.replace(/^0+/, '');
  }

  if (digits.length < 8 || digits.length > 15) {
    return null;
  }

  return {
    whatsapp: digits,
    displayPhone: `+${digits}`,
  };
}

let cachedClient: GoogleGenAI | null = null;
const consultCache = new Map<string, string>();
const MAX_CACHE_SIZE = 100;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '8mb'}));

  app.get('/api/stores/:storeId', (req: Request, res: Response) => {
    const store = readStoreRecord(req.params.storeId);
    res.json({
      storeId: store.storeId,
      branding: store.branding,
      perfumes: store.perfumes,
      leads: store.leads,
      updatedAt: store.updatedAt,
    });
  });

  app.post('/api/stores/:storeId/verify-pin', (req: Request, res: Response) => {
    const store = readStoreRecord(req.params.storeId);
    const pin = String((req.body as {pin?: string})?.pin || '').trim();
    if (!/^\d{4,6}$/.test(pin)) {
      res.status(400).json({ok: false, error: 'الرمز السري يجب أن يتكون من ٤ إلى ٦ أرقام.'});
      return;
    }

    if (hashPin(pin, store.storeId) !== store.pinHash) {
      res.status(401).json({ok: false, error: 'الرمز السري غير صحيح.'});
      return;
    }

    res.json({ok: true, adminToken: createAdminToken(store.storeId)});
  });

  app.put('/api/stores/:storeId/branding', (req: Request, res: Response) => {
    const storeId = sanitizeStoreId(req.params.storeId);
    const token = req.header('x-admin-token');
    if (!isValidAdminToken(token, storeId)) {
      res.status(401).json({error: 'يلزم التحقق بالرمز السري أولاً.'});
      return;
    }

    const store = readStoreRecord(storeId);
    const body = (req.body || {}) as {
      branding?: {name: string; subtitle: string; logoUrl: string};
      newPin?: string;
    };

    if (body.branding) {
      store.branding = {
        name: String(body.branding.name || '').trim().slice(0, 80),
        subtitle: String(body.branding.subtitle || '').trim().slice(0, 120),
        logoUrl: String(body.branding.logoUrl || '').trim(),
      };
    }

    if (body.newPin) {
      const nextPin = body.newPin.trim();
      if (!/^\d{4,6}$/.test(nextPin)) {
        res.status(400).json({error: 'الرمز السري الجديد يجب أن يكون من ٤ إلى ٦ أرقام.'});
        return;
      }
      store.pinHash = hashPin(nextPin, store.storeId);
    }

    const saved = writeStoreRecord(store);
    res.json({
      storeId: saved.storeId,
      branding: saved.branding,
      updatedAt: saved.updatedAt,
    });
  });

  app.put('/api/stores/:storeId/perfumes', (req: Request, res: Response) => {
    const storeId = sanitizeStoreId(req.params.storeId);
    const token = req.header('x-admin-token');
    if (!isValidAdminToken(token, storeId)) {
      res.status(401).json({error: 'يلزم التحقق بالرمز السري أولاً.'});
      return;
    }

    const store = readStoreRecord(storeId);
    const body = (req.body || {}) as {perfumes?: unknown[]};
    if (!Array.isArray(body.perfumes)) {
      res.status(400).json({error: 'قائمة العطور غير صالحة.'});
      return;
    }

    store.perfumes = body.perfumes.slice(0, 200);
    const saved = writeStoreRecord(store);
    res.json({
      storeId: saved.storeId,
      perfumes: saved.perfumes,
      updatedAt: saved.updatedAt,
    });
  });

  app.patch('/api/stores/:storeId/perfumes/:perfumeId/stock', (req: Request, res: Response) => {
    const storeId = sanitizeStoreId(req.params.storeId);
    const token = req.header('x-admin-token');
    if (!isValidAdminToken(token, storeId)) {
      res.status(401).json({error: 'يلزم التحقق بالرمز السري أولاً.'});
      return;
    }

    const store = readStoreRecord(storeId);
    const perfumeId = req.params.perfumeId;
    const body = (req.body || {}) as {inStock?: boolean; fallbackPerfumes?: unknown[]};
    const basePerfumes =
      store.perfumes || (Array.isArray(body.fallbackPerfumes) ? body.fallbackPerfumes : []);

    store.perfumes = (basePerfumes as Array<{id?: string; inStock?: boolean}>).map((item) =>
      item.id === perfumeId ? {...item, inStock: Boolean(body.inStock)} : item,
    );

    const saved = writeStoreRecord(store);
    res.json({
      storeId: saved.storeId,
      perfumes: saved.perfumes,
      updatedAt: saved.updatedAt,
    });
  });

  app.post('/api/stores/:storeId/leads', (req: Request, res: Response) => {
    const store = readStoreRecord(req.params.storeId);
    const body = (req.body || {}) as {
      rawPhone?: string;
      customerName?: string;
      storeName?: string;
      archetypeTitle?: string;
      primaryPerfumeName?: string;
      secondaryPerfumeName?: string;
      audience?: string;
      families?: string[];
    };

    const normalized = normalizeWhatsappNumber(body.rawPhone || '');
    if (!normalized) {
      res.status(400).json({
        error: 'يرجى إدخال رقم واتساب صحيح (مثال: 05xxxxxxxx أو +9665xxxxxxxx).',
      });
      return;
    }

    const newRecord: CustomerLeadRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      customerName: (body.customerName || '').trim() || 'عميل مميز',
      whatsapp: normalized.whatsapp,
      displayPhone: normalized.displayPhone,
      storeName: (body.storeName || store.branding?.name || 'دار الجوهر للعطور').trim(),
      archetypeTitle: (body.archetypeTitle || '').trim(),
      primaryPerfumeName: (body.primaryPerfumeName || '').trim(),
      secondaryPerfumeName: (body.secondaryPerfumeName || '').trim(),
      audience: (body.audience || '').trim(),
      families: Array.isArray(body.families) ? body.families : [],
      createdAt: new Date().toISOString(),
    };

    store.leads = [
      newRecord,
      ...store.leads.filter((item) => item.whatsapp !== normalized.whatsapp),
    ];
    const saved = writeStoreRecord(store);
    res.status(201).json({lead: newRecord, leads: saved.leads});
  });

  app.delete('/api/stores/:storeId/leads/:leadId', (req: Request, res: Response) => {
    const storeId = sanitizeStoreId(req.params.storeId);
    const token = req.header('x-admin-token');
    if (!isValidAdminToken(token, storeId)) {
      res.status(401).json({error: 'يلزم التحقق بالرمز السري أولاً.'});
      return;
    }

    const store = readStoreRecord(storeId);
    store.leads = store.leads.filter((item) => item.id !== req.params.leadId);
    const saved = writeStoreRecord(store);
    res.json({leads: saved.leads});
  });

  app.get('/api/leads', (_req: Request, res: Response) => {
    const store = readStoreRecord('dar-aljawhar');
    res.json({leads: store.leads});
  });

  app.post('/api/consult', async (req: Request, res: Response) => {
    const body = (req.body || {}) as ConsultRequestBody;
    const selections = body.selections;
    const catalog = Array.isArray(body.catalog) ? body.catalog : [];
    const storeName = (body.storeName || 'دار الجوهر للعطور').trim();

    const familyText = Array.isArray(selections?.family)
      ? selections.family.map((item) => item.trim()).filter(Boolean).join(' + ')
      : (selections?.family || '').trim();

    if (
      !selections?.audience ||
      !selections?.occasion ||
      !familyText ||
      !selections?.intensity ||
      !selections?.season ||
      catalog.length === 0
    ) {
      res.status(400).json({
        error: 'يرجى استكمال جميع خطوات الاستشارة العطرية قبل التحليل.',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'مفتاح Gemini API غير مهيأ في الخادم. يرجى إضافته في إعدادات الأسرار (Secrets) لتفعيل الاستشارة الذكية.',
      });
      return;
    }

    const unavailableNames = Array.isArray(body.unavailableNames)
      ? body.unavailableNames.map((n) => String(n).trim()).filter(Boolean)
      : [];

    const cacheKey = JSON.stringify({
      storeName,
      audience: selections.audience,
      occasion: selections.occasion,
      family: familyText,
      intensity: selections.intensity,
      season: selections.season,
      personalNote: (selections.personalNote || '').trim(),
      catalogIds: catalog.map((c) => c.id),
      unavailableCount: unavailableNames.length,
    });

    const cachedPayload = consultCache.get(cacheKey);
    if (cachedPayload) {
      res.type('application/json').send(cachedPayload);
      return;
    }

    const validIds = new Set(catalog.map((item) => item.id));
    const compactCatalog = catalog
      .map(
        (c) =>
          `${c.id} | ${c.nameAr} | ${c.audienceLabel} | ${c.familyLabel} | ${c.notes.top.join('،')}; ${c.notes.heart.join('،')}; ${c.notes.base.join('،')} | ${c.bestTime}${c.occasion ? ` · ${c.occasion}` : ''}`,
      )
      .join('\n');

    const unavailableContext =
      unavailableNames.length > 0
        ? `\nعطور غير متوفرة حالياً في المخزون (لا ترشحها أبداً، وإذا كان الأنسب منها فاختر أقرب بديل متوفر من القائمة أعلاه): ${unavailableNames.join('، ')}.`
        : '';

    const prompt = `متجر: "${storeName}"
العميل: الفئة المطلوبة: ${selections.audience} | ${selections.occasion} | النفحات المفضلة: ${familyText} | ${selections.intensity} | ${selections.season}${selections.personalNote?.trim() ? ` | ملاحظة: ${selections.personalNote.trim()}` : ''}

العطور المتوفرة حالياً فقط (id | الاسم | الفئة | العائلة | النوتات | التوقيت والمناسبة):
${compactCatalog}${unavailableContext}

اختر أنسب عطرين متوفرين بالترتيب من القائمة أعلاه مع إعطاء الأولوية للفئة المطلوبة (وتصلح فئة للجنسين للجميع) والجمع بين النفحات المختارة قدر الإمكان، وأجب باختصار وأناقة عربية فصيحة.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
        config: {
          systemInstruction:
            'أنت خبير عطور فاخرة. أجب بسرعة وإيجاز وأناقة عربية فصيحة: عنوان شاعري (2-4 كلمات)، استشارة من جملتين، معرفان موجودان في القائمة، سبب ومزج من جملة واحدة لكل عطر، وطقس تعطير من جملة واحدة.',
          thinkingConfig: {thinkingLevel: ThinkingLevel.MINIMAL},
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              archetypeTitle: {
                type: Type.STRING,
                description: 'عنوان قصير شاعري (2-4 كلمات) لهالة العميل العطرية.',
              },
              consultationNote: {
                type: Type.STRING,
                description: 'فقرة استشارة موجزة من جملتين.',
              },
              recommendedIds: {
                type: Type.ARRAY,
                items: {type: Type.STRING},
                description: 'معرفا العطرين المرشحين من القائمة.',
              },
              matchReasons: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: {type: Type.STRING},
                    reason: {type: Type.STRING},
                    layeringTip: {type: Type.STRING},
                  },
                  required: ['id', 'reason', 'layeringTip'],
                },
              },
              customLayeringRitual: {
                type: Type.STRING,
                description: 'نصيحة موجزة لطقس التعطير.',
              },
            },
            required: [
              'archetypeTitle',
              'consultationNote',
              'recommendedIds',
              'matchReasons',
              'customLayeringRitual',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Empty response from Gemini');
      }

      const parsed = JSON.parse(rawText) as {
        archetypeTitle: string;
        consultationNote: string;
        recommendedIds: string[];
        matchReasons: {id: string; reason: string; layeringTip: string}[];
        customLayeringRitual: string;
      };

      const filteredIds = (parsed.recommendedIds || []).filter((id) => validIds.has(id));
      const fallbackIds = catalog.map((item) => item.id).filter((id) => !filteredIds.includes(id));
      const finalIds = [...filteredIds, ...fallbackIds].slice(0, 2);

      const resultPayload = JSON.stringify({
        archetypeTitle: parsed.archetypeTitle,
        consultationNote: parsed.consultationNote,
        recommendedIds: finalIds,
        matchReasons: parsed.matchReasons || [],
        customLayeringRitual: parsed.customLayeringRitual,
      });

      if (consultCache.size >= MAX_CACHE_SIZE) {
        const firstKey = consultCache.keys().next().value;
        if (firstKey) consultCache.delete(firstKey);
      }
      consultCache.set(cacheKey, resultPayload);

      res.type('application/json').send(resultPayload);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('Gemini consult error:', message);
      const status =
        message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')
          ? 401
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
            ? 429
            : 500;
      res.status(status).json({
        error:
          status === 401
            ? 'تعذر التحقق من مفتاح Gemini API. يرجى مراجعته في لوحة الأسرار (Settings > Secrets).'
            : status === 429
              ? 'تم تجاوز حد الطلبات المؤقت لخدمة الذكاء الاصطناعي. يرجى المحاولة بعد قليل.'
              : 'حدث خطأ أثناء تحليل ذوقك العطري عبر المستشار الذكي. يرجى المحاولة مجدداً.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ATHAR AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
