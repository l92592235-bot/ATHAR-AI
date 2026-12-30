import type {
  AudienceKey,
  Perfume,
  ScentFamilyKey,
  StoreBranding,
} from '../types/fragrance';

export const DEFAULT_STORE_BRANDING: StoreBranding = {
  name: 'دار الجوهر للعطور',
  subtitle: 'مختبر العطور الشرقية الفاخرة',
  logoUrl: '/src/assets/images/dar_aljawhar_logo_hd_1796483004803.jpg',
};

export const BOUTIQUE_PERFUMES: Perfume[] = [
  {
    id: 'oud-malaki',
    nameAr: 'عود الملوك المعتق',
    nameEn: 'Oud Al-Muluk',
    audienceKey: 'men',
    audienceLabel: 'رجالي',
    familyKey: 'oud',
    familyLabel: 'عود وأخشاب',
    concentration: 'أو دو بارفان مركز',
    origin: 'كمبوديا ونجد',
    imagePath: '/src/assets/images/oud_royal_bottle_1796393869846.jpg',
    flaconTone: 'obsidian',
    shortStory:
      'توليفة مهيبة تجمع خشب العود الكمبودي المعتق مع دخان اللبان الحوجري ولمسة جلد مدخن تمنح حضوراً لا يُنسى.',
    notes: {
      top: ['الهيل الأخضر', 'الفلفل الوردي', 'برغموت كالابريا'],
      heart: ['خشب العود المعتق', 'اللبان الحوجري', 'الجلد المدخن'],
      base: ['خشب الصندل', 'الباتشولي الإندونيسي', 'العنبر الأسود'],
    },
    variants: [
      {sizeMl: 50, priceSar: 540},
      {sizeMl: 100, priceSar: 860},
    ],
    sillageLevel: 'فوحان عالٍ وثبات يتجاوز ١٢ ساعة',
    bestTime: 'المناسبات الرسمية والسهرات الشتوية',
    tag: 'إصدار خاص',
    inStock: true,
  },
  {
    id: 'amber-aurelia',
    nameAr: 'عنبر الليل المخملي',
    nameEn: 'Amber Velvet',
    audienceKey: 'women',
    audienceLabel: 'نسائي',
    familyKey: 'amber',
    familyLabel: 'عنبر وتوابل',
    concentration: 'إكستريت دو بارفان',
    origin: 'ظفار والأندلس',
    imagePath: '/src/assets/images/amber_velvet_bottle_1796393869001.jpg',
    flaconTone: 'amber',
    shortStory:
      'دفء العنبر الذهبي الممزوج بالقرفة السيلانية وحبوب التونكا المحمصة في توازن مخملي ناعم يلتف حول البشرة.',
    notes: {
      top: ['البرقوق الداكن', 'القرفة الدافئة', 'اليوسفي الأحمر'],
      heart: ['العنبر الذهبي', 'المر العربي', 'زهرة الإيلنغ'],
      base: ['حبوب التونكا', 'فانيليا مدغشقر', 'خشب الأرز'],
    },
    variants: [
      {sizeMl: 50, priceSar: 490},
      {sizeMl: 100, priceSar: 790},
    ],
    sillageLevel: 'فوحان متوسط دافئ وثبات ١٠ ساعات',
    bestTime: 'الأمسيات الخاصة وفصل الخريف والشتاء',
    tag: 'الأكثر طلباً',
  },
  {
    id: 'rose-taif-noir',
    nameAr: 'ورد الطائف القرمزي',
    nameEn: 'Crimson Taif Rose',
    audienceKey: 'women',
    audienceLabel: 'نسائي',
    familyKey: 'floral',
    familyLabel: 'زهور شرقية',
    concentration: 'أو دو بارفان',
    origin: 'مزارع الهدا · الطائف',
    imagePath: '/src/assets/images/rose_taif_bottle_1796393870034.jpg',
    flaconTone: 'crimson',
    shortStory:
      'قطاف الفجر من الورد الطائفي الصافي يمتزج بلمسة توت أحمر داكن وقاعدة مسكية مخملية تكسر حدة الأزهار الكلاسيكية.',
    notes: {
      top: ['توت العليق الأسود', 'الزعفران الأحمر', 'الكمثرى'],
      heart: ['ورد الطائف المقطر', 'الورد الدمشقي', 'الفاوانيا'],
      base: ['المسك المخملي', 'خشب الكشمير', 'عنبر أبيض'],
    },
    variants: [
      {sizeMl: 50, priceSar: 460},
      {sizeMl: 100, priceSar: 740},
    ],
    sillageLevel: 'فوحان متوازن وأنيق طوال اليوم',
    bestTime: 'الربيع والمناسبات الراقية',
  },
  {
    id: 'saffron-ivory-musk',
    nameAr: 'مسك الزعفران الملكي',
    nameEn: "Saffron D'Or Musk",
    audienceKey: 'unisex',
    audienceLabel: 'للجنسين',
    familyKey: 'musk',
    familyLabel: 'مسك وزعفران',
    concentration: 'أو دو بارفان',
    origin: 'غراس والرياض',
    imagePath: '/src/assets/images/musk_saffron_bottle_1796393869563.jpg',
    flaconTone: 'ivory',
    shortStory:
      'نقاء المسك الأبيض الصافي مضاء بخيوط الزعفران الفاخر وزهر السوسن، ليمنح هالة نظيفة ومشرقة تناسب كل الفصول.',
    notes: {
      top: ['زهر البرتقال', 'الزعفران الذهبي', 'الماندرين'],
      heart: ['السوسن الأبيض', 'الياسمين العربي', 'الشاي الأبيض'],
      base: ['المسك الأبيض النقي', 'خشب الصندل الأبيض', 'أمبروكسان'],
    },
    variants: [
      {sizeMl: 50, priceSar: 430},
      {sizeMl: 100, priceSar: 690},
    ],
    sillageLevel: 'فوحان قريب وراقٍ بامتداد هادئ',
    bestTime: 'الاستخدام اليومي واجتماعات النهار',
  },
  {
    id: 'bakhoor-sultan-elixir',
    nameAr: 'دهن سلطان البخور',
    nameEn: 'Sultan Bakhoor Elixir',
    audienceKey: 'men',
    audienceLabel: 'رجالي',
    familyKey: 'oud',
    familyLabel: 'عود وأخشاب',
    concentration: 'خلاصة عطرية نقية',
    origin: 'ترات ونجران',
    imagePath: '/src/assets/images/bakhoor_elixir_bottle_1796483849863.jpg',
    flaconTone: 'smoked',
    shortStory:
      'خلاصة زيتية مركزة تستحضر مجالس الضيافة العربية الأصيلة بنفحات خشب الصندل المعتق والعود الهندي المعتق بالزعفران.',
    notes: {
      top: ['جوزة الطيب', 'القرنفل الدافئ', 'زعفران'],
      heart: ['العود الهندي المعتق', 'بخور جاوي', 'الورد الجوري'],
      base: ['راتنج اللابدانوم', 'خشب الغاياك', 'مسك الغزال النباتي'],
    },
    variants: [
      {sizeMl: 30, priceSar: 620},
      {sizeMl: 50, priceSar: 940},
    ],
    sillageLevel: 'ثبات فائق وعمق فريد للتعطير الفردي أو التطييب المزدوج',
    bestTime: 'الأعياد والليالي الباردة',
    tag: 'خلاصة مركزة',
  },
  {
    id: 'oasis-neroli-musk',
    nameAr: 'نسيم الواحة والحمضيات',
    nameEn: 'Oasis Citrus & Neroli',
    audienceKey: 'unisex',
    audienceLabel: 'للجنسين',
    familyKey: 'citrus',
    familyLabel: 'حمضيات وانتعاش',
    concentration: 'أو دو بارفان',
    origin: 'العلا وساحل أمالفي',
    imagePath: '/src/assets/images/citrus_oasis_bottle_1796483850917.jpg',
    flaconTone: 'citrus',
    shortStory:
      'انتعاش البرغموت الإيطالي وزهر النارنج والليمون الأخضر مع لمسة تين بري وقاعدة مسك ناعم تمنح إشراقاً وحيوية في الأجواء الدافئة.',
    notes: {
      top: ['برغموت كالابريا', 'النارنج الطازج', 'الليمون الأخضر'],
      heart: ['أوراق التين', 'زهر البرتقال', 'الجريب فروت الأبيض'],
      base: ['المسك الشفاف', 'خشب الأرز الأبيض', 'نجيل الهند'],
    },
    variants: [
      {sizeMl: 50, priceSar: 395},
      {sizeMl: 100, priceSar: 640},
    ],
    sillageLevel: 'انتعاش متجدد بثبات يومي مريح',
    bestTime: 'نهار الصيف والرحلات اليومية',
  },
  {
    id: 'azure-sea-lavender',
    nameAr: 'نسيم الأفق البحري',
    nameEn: 'Azure Horizon Aromatic',
    audienceKey: 'men',
    audienceLabel: 'رجالي',
    familyKey: 'fresh',
    familyLabel: 'أعشاب ونسائم بحرية',
    concentration: 'أو دو بارفان',
    origin: 'بروفانس والبحر الأحمر',
    imagePath: '/src/assets/images/azure_horizon_bottle_1796483850695.jpg',
    flaconTone: 'cobalt',
    shortStory:
      'نفحة بحرية صافية تمتزج باللافندر الفرنسي والنعناع البري وأوراق المريمية لتمنح طاقة نظيفة وأناقة نهارية متجددة.',
    notes: {
      top: ['النعناع البري', 'نسيم البحر', 'المريمية الخضراء'],
      heart: ['اللافندر الفرنسي', 'الشاي الأبيض', 'إكليل الجبل'],
      base: ['خشب الأرز الأطلسي', 'الأمبروكسان المعدني', 'نجيل الهند'],
    },
    variants: [
      {sizeMl: 50, priceSar: 410},
      {sizeMl: 100, priceSar: 670},
    ],
    sillageLevel: 'فوحان منعش واضح ومثالي للعمل والنهار',
    bestTime: 'ساعات العمل، الربيع والصيف',
    tag: 'انتعاش بحري',
  },
  {
    id: 'tonka-vanilla-velvet',
    nameAr: 'سحر التونكا والفانيليا',
    nameEn: 'Velvet Tonka Gourmand',
    audienceKey: 'women',
    audienceLabel: 'نسائي',
    familyKey: 'gourmand',
    familyLabel: 'فانيليا وغورماند',
    concentration: 'إكستريت دو بارفان',
    origin: 'مدغشقر والرياض',
    imagePath: '/src/assets/images/tonka_vanilla_bottle_1796483851527.jpg',
    flaconTone: 'gourmand',
    shortStory:
      'توليفة حلوة آسرة تزاوج دفء فانيليا مدغشقر مع حبوب التونكا المحمصة وعسل السدر ولمسة قهوة عربية ناعمة.',
    notes: {
      top: ['اللوز المحمص', 'الهيل الأبيض', 'برغموت ناعم'],
      heart: ['عسل السدر', 'الكراميل المخملي', 'زهرة الفانيليا'],
      base: ['فانيليا مدغشقر', 'حبوب التونكا', 'خشب الصندل الكريمي'],
    },
    variants: [
      {sizeMl: 50, priceSar: 480},
      {sizeMl: 100, priceSar: 760},
    ],
    sillageLevel: 'فوحان دافئ جذّاب وثبات طويل على الملابس',
    bestTime: 'المساء والمناسبات الدافئة',
    tag: 'نفحات حلوة',
  },
  {
    id: 'royal-suede-leather',
    nameAr: 'جلد الملوك واللبان',
    nameEn: 'Royal Suede & Smoke',
    audienceKey: 'unisex',
    audienceLabel: 'للجنسين',
    familyKey: 'leather',
    familyLabel: 'جلود ودخانية',
    concentration: 'أو دو بارفان مركز',
    origin: 'فلورنسا والدرعية',
    imagePath: '/src/assets/images/royal_suede_bottle_1796483852160.jpg',
    flaconTone: 'copper',
    shortStory:
      'شخصية جريئة ومهيبة يلتقي فيها الجلد المدخن والشمواه الناعم مع أوراق التبغ الفاخر وراتنج اللابدانوم والزعفران.',
    notes: {
      top: ['الزعفران الأحمر', 'الفلفل الأسود', 'توت العرعر'],
      heart: ['الجلد المدخن', 'الشمواه الناعم', 'أوراق التبغ الفاخر'],
      base: ['راتنج اللابدانوم', 'خشب البتولا', 'العنبر الداكن'],
    },
    variants: [
      {sizeMl: 50, priceSar: 560},
      {sizeMl: 100, priceSar: 890},
    ],
    sillageLevel: 'حضور مَهيب وثبات عميق لساعات طويلة',
    bestTime: 'الأمسيات الباردة والمناسبات الرسمية',
    tag: 'جلود فاخرة',
  },
];

export const AUDIENCE_FILTERS: {key: 'all' | AudienceKey; label: string}[] = [
  {key: 'all', label: 'الجميع'},
  {key: 'men', label: 'رجالي'},
  {key: 'women', label: 'نسائي'},
  {key: 'unisex', label: 'للجنسين'},
];

export const FAMILY_FILTERS: {key: 'all' | ScentFamilyKey; label: string}[] = [
  {key: 'all', label: 'جميع النفحات'},
  {key: 'citrus', label: 'حمضيات وانتعاش'},
  {key: 'fresh', label: 'أعشاب وبحرية'},
  {key: 'floral', label: 'زهور شرقية'},
  {key: 'musk', label: 'مسك وبودرة'},
  {key: 'oud', label: 'عود وأخشاب'},
  {key: 'amber', label: 'عنبر وتوابل'},
  {key: 'gourmand', label: 'فانيليا وغورماند'},
  {key: 'leather', label: 'جلود ودخانية'},
];

export type CardToneKey =
  | 'amber'
  | 'sapphire'
  | 'crimson'
  | 'emerald'
  | 'amethyst'
  | 'copper';

export type CardIconKey =
  | 'user'
  | 'moon'
  | 'briefcase'
  | 'sun'
  | 'crown'
  | 'flame'
  | 'sparkles'
  | 'flower'
  | 'droplets'
  | 'wind'
  | 'feather'
  | 'snowflake'
  | 'leaf'
  | 'compass'
  | 'citrus'
  | 'waves'
  | 'trees'
  | 'coffee'
  | 'shield';

export interface ConsultationStepOption {
  value: string;
  title: string;
  description: string;
  tone: CardToneKey;
  iconKey: CardIconKey;
  group?: string;
}

export interface ConsultationStep {
  id: 'audience' | 'occasion' | 'family' | 'intensity' | 'season';
  stepNumber: string;
  question: string;
  helperText: string;
  allowMultiple?: boolean;
  options: ConsultationStepOption[];
}

export const CONSULTATION_STEPS: ConsultationStep[] = [
  {
    id: 'audience',
    stepNumber: '01',
    question: 'اكتشف عطرك المناسب',
    helperText: 'اختر الفئة المناسبة لك لنبدأ ترشيح العطر المثالي',
    options: [
      {
        value: 'عطور رجالية (رجالي)',
        title: 'رجالي',
        description: 'توليفات رجالية فاخرة بحضور واثق وثبات عالٍ',
        tone: 'sapphire',
        iconKey: 'user',
      },
      {
        value: 'عطور نسائية (نسائي)',
        title: 'نسائي',
        description: 'روائح نسائية ساحرة تجمع الرقة والأناقة والجاذبية',
        tone: 'crimson',
        iconKey: 'flower',
      },
      {
        value: 'عطور مشتركة للجنسين (للجنسين)',
        title: 'للجنسين',
        description: 'توازنات عطرية راقية تلائم جميع الأذواق بأسلوب فاخر',
        tone: 'amber',
        iconKey: 'sparkles',
      },
    ],
  },
  {
    id: 'occasion',
    stepNumber: '02',
    question: 'ما المناسبة أو الانطباع الذي تبحث عنه اليوم؟',
    helperText: 'اختر الأجواء أو المناسبة الأقرب إلى شخصيتك وحضورك المطلوب',
    options: [
      {
        value: 'حضور مسائي فاخر ومجالس رسمية',
        title: 'حضور مسائي فاخر',
        description: 'إطلالة مهيبة تترك أثراً لافتاً في السهرات والمجالس',
        tone: 'amethyst',
        iconKey: 'moon',
      },
      {
        value: 'اجتماعات العمل واللقاءات الراقية',
        title: 'إطلالة عمل أنيقة',
        description: 'ثقة متزنة ونظافة فاخرة تدوم طوال ساعات الدوام',
        tone: 'sapphire',
        iconKey: 'briefcase',
      },
      {
        value: 'استخدام يومي هادئ ومريح',
        title: 'رفاهية يومية ناعمة',
        description: 'عطر قريب من البشرة يمنحك هدوءاً وإشراقاً متجدداً',
        tone: 'emerald',
        iconKey: 'sun',
      },
      {
        value: 'مناسبة احتفالية خاصة وذكرى لا تُنسى',
        title: 'مناسبة استثنائية',
        description: 'توقيع عطري خاص يلفت الأنظار في اللحظات المهمة',
        tone: 'crimson',
        iconKey: 'crown',
      },
    ],
  },
  {
    id: 'family',
    stepNumber: '03',
    question: 'أي النفحات العطرية تميل إليها ذائقتك؟',
    helperText: 'يمكنك اختيار نفحة واحدة أو أكثر حسب ذائقتك، ثم اضغط «التالي»',
    allowMultiple: true,
    options: [
      {
        value: 'الحمضيات المنعشة (البرغموت، الليمون، اليوسفي، زهر النارنج والجريب فروت)',
        title: 'الحمضيات المنعشة',
        description: 'برغموت، ليمون، يوسفي، نارنج وجريب فروت',
        tone: 'amber',
        iconKey: 'citrus',
        group: 'النفحات المشرقة والمنعشة',
      },
      {
        value: 'الأعشاب العطرية والنسائم البحرية (اللافندر، النعناع، أوراق التين والشاي الأبيض)',
        title: 'الأعشاب والنسائم البحرية',
        description: 'نسيم بحري، لافندر، نعناع بري وأوراق التين',
        tone: 'emerald',
        iconKey: 'waves',
        group: 'النفحات المشرقة والمنعشة',
      },
      {
        value: 'الورد الطائفي والأزهار الشرقية والناعمة (الياسمين، السوسن والفاوانيا)',
        title: 'الزهور الشرقية والناعمة',
        description: 'ورد طائفي، ياسمين عربي، سوسن وفاوانيا',
        tone: 'crimson',
        iconKey: 'flower',
        group: 'النفحات المشرقة والمنعشة',
      },
      {
        value: 'المسك الأبيض النقي والبودرة الناعمة وخشب الكشمير',
        title: 'المسك الأبيض والبودرة',
        description: 'مسك أبيض نقي، كشمير وأمبروكسان نظيف',
        tone: 'sapphire',
        iconKey: 'droplets',
        group: 'النفحات المشرقة والمنعشة',
      },
      {
        value: 'العود المعتق والأخشاب الفاخرة (الصندل، الأرز، الباتشولي والبخور)',
        title: 'العود والأخشاب المعتقة',
        description: 'عود كمبودي وهندي، صندل، أرز وبخور',
        tone: 'copper',
        iconKey: 'trees',
        group: 'النفحات الدافئة والشرقية العميقة',
      },
      {
        value: 'العنبر الذهبي والتوابل الدافئة (الزعفران، الهيل، القرفة واللبان)',
        title: 'العنبر والتوابل الدافئة',
        description: 'عنبر ذهبي، زعفران، هيل، قرفة ولبان',
        tone: 'amber',
        iconKey: 'sparkles',
        group: 'النفحات الدافئة والشرقية العميقة',
      },
      {
        value: 'النفحات الحلوة الغورماند (الفانيليا، حبوب التونكا، العسل، الكراميل والقهوة)',
        title: 'الفانيليا والغورماند',
        description: 'فانيليا مدغشقر، تونكا، عسل، قهوة وكراميل',
        tone: 'amethyst',
        iconKey: 'coffee',
        group: 'النفحات الدافئة والشرقية العميقة',
      },
      {
        value: 'الجلود الفاخرة والنفحات الدخانية (الجلد المدخن، الشمواه، التبغ واللابدانوم)',
        title: 'الجلود والدخانية',
        description: 'جلد مدخن، شمواه ناعم، تبغ فاخر ولابدانوم',
        tone: 'crimson',
        iconKey: 'shield',
        group: 'النفحات الدافئة والشرقية العميقة',
      },
    ],
  },
  {
    id: 'intensity',
    stepNumber: '04',
    question: 'ما درجة الفوحان والثبات التي تفضلها؟',
    helperText: 'يساعدنا هذا الاختيار في تحديد التركيز العطري المناسب لك',
    options: [
      {
        value: 'فوحان قوي وجريء يملأ المكان',
        title: 'فوحان جريء وملفت',
        description: 'انتشار واسع وثبات عالٍ يسبق خطواتك',
        tone: 'crimson',
        iconKey: 'flame',
      },
      {
        value: 'توازن متوسط وأنيق دون مبالغة',
        title: 'توازن معتدل وأنيق',
        description: 'هالة واضحة ومريحة تناسب القريب والبعيد',
        tone: 'amber',
        iconKey: 'wind',
      },
      {
        value: 'أثر هادئ وقريب من الجلد',
        title: 'أثر ناعم وهادئ',
        description: 'لمسة شخصية راقية لا تشعر بها إلا عن قرب',
        tone: 'emerald',
        iconKey: 'feather',
      },
    ],
  },
  {
    id: 'season',
    stepNumber: '05',
    question: 'في أي الأوقات والأجواء ستتألق بهذا العطر؟',
    helperText: 'اختر التوقيت المعتاد ويمكنك إضافة ملاحظة خاصة لذائقتك',
    options: [
      {
        value: 'الأجواء الباردة وليالي الشتاء',
        title: 'ليالي الشتاء والبرد',
        description: 'نفحات غنية دافئة تزدهر في الهواء البارد',
        tone: 'sapphire',
        iconKey: 'snowflake',
      },
      {
        value: 'الأمسيات المعتدلة والربيع',
        title: 'أمسيات الربيع المعتدلة',
        description: 'توليفة مرنة بين العمق الشرقي والنعومة',
        tone: 'emerald',
        iconKey: 'leaf',
      },
      {
        value: 'أيام الصيف الحارة ونهار الشمس',
        title: 'نهار الصيف المنعش',
        description: 'تركيبة متزنة تمنح برودة وأناقة تحت الشمس',
        tone: 'amber',
        iconKey: 'sun',
      },
      {
        value: 'عطر توقيع يومي لكل الفصول',
        title: 'توقيع لكل الفصول',
        description: 'عطر متعدد الاستخدامات يناسب جميع الأوقات',
        tone: 'amethyst',
        iconKey: 'compass',
      },
    ],
  },
];
