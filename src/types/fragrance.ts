export type ScentFamilyKey =
  | 'citrus'
  | 'fresh'
  | 'floral'
  | 'musk'
  | 'oud'
  | 'amber'
  | 'gourmand'
  | 'leather';
export type AudienceKey = 'men' | 'women' | 'unisex';

export interface OlfactoryNotes {
  top: string[];
  heart: string[];
  base: string[];
}

export interface PerfumeVariant {
  sizeMl: number;
  priceSar: number;
}

export interface Perfume {
  id: string;
  nameAr: string;
  nameEn: string;
  audienceKey: AudienceKey;
  audienceLabel: string;
  familyKey: ScentFamilyKey;
  familyLabel: string;
  concentration: string;
  origin: string;
  imagePath?: string;
  flaconTone:
    | 'obsidian'
    | 'amber'
    | 'crimson'
    | 'ivory'
    | 'emerald'
    | 'smoked'
    | 'citrus'
    | 'cobalt'
    | 'gourmand'
    | 'copper';
  shortStory: string;
  notes: OlfactoryNotes;
  variants: PerfumeVariant[];
  sillageLevel: string;
  bestTime: string;
  occasion?: string;
  tag?: string;
  inStock?: boolean;
}

export interface ConsultationSelections {
  audience: string;
  occasion: string;
  family: string[];
  intensity: string;
  season: string;
  personalNote: string;
}

export interface MatchReason {
  id: string;
  reason: string;
  layeringTip: string;
}

export interface ConsultationResult {
  archetypeTitle: string;
  consultationNote: string;
  recommendedIds: string[];
  matchReasons: MatchReason[];
  customLayeringRitual: string;
}

export interface StoreBranding {
  name: string;
  subtitle: string;
  logoUrl: string;
}

export interface CartItem {
  perfumeId: string;
  sizeMl: number;
  priceSar: number;
  quantity: number;
}

export interface CustomerLead {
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
