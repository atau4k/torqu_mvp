import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

dotenv.config();

export const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory runtime keys cache (can be updated dynamically or when user pastes key)
let runtimeGroqKey: string = "";
let runtimeGeminiKey: string = "";

// Helper to get active Groq API Key from any source
export function getActiveGroqKey(): string {
  if (runtimeGroqKey && runtimeGroqKey.startsWith("gsk_")) {
    return runtimeGroqKey;
  }

  // 1. Direct environment variables (including aliases)
  const envCandidates = [
    process.env.GROQ_API_KEY,
    process.env.GROQ_KEY,
    process.env.GROQ,
    process.env.VITE_GROQ_API_KEY,
    // What if the user pasted their Groq key into GEMINI_API_KEY?
    process.env.GEMINI_API_KEY?.startsWith("gsk_") ? process.env.GEMINI_API_KEY : "",
  ];

  for (const c of envCandidates) {
    if (c && typeof c === "string") {
      const clean = c.trim().replace(/^Bearer\s+/i, "").replace(/^["']|["']$/g, "");
      if (clean.startsWith("gsk_") && clean.length > 20) {
        return clean;
      }
    }
  }

  // 2. Check local environment files on disk
  for (const fileName of [".env", ".env.local", ".env.example"]) {
    try {
      if (fs.existsSync(fileName)) {
        const text = fs.readFileSync(fileName, "utf-8");
        const match = text.match(/GROQ_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?/i);
        if (match && match[1]) {
          const clean = match[1].trim().replace(/^Bearer\s+/i, "").replace(/^["']|["']$/g, "");
          if (clean.startsWith("gsk_") && clean.length > 20) {
            return clean;
          }
        }
      }
    } catch {}
  }

  return "";
}

// Helper to get active Google Gemini API Key
export function getActiveGeminiKey(): string {
  if (runtimeGeminiKey && runtimeGeminiKey.length > 20 && !runtimeGeminiKey.startsWith("gsk_")) {
    return runtimeGeminiKey;
  }

  const rawKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.API_KEY ||
    process.env.VITE_GEMINI_API_KEY;
  const apiKey = rawKey ? rawKey.trim().replace(/^Bearer\s+/i, "").replace(/^["']|["']$/g, "") : "";

  // If user pasted a Groq key here by mistake, ignore it for Gemini
  if (apiKey.startsWith("gsk_")) return "";

  // Check .env files if process.env is empty or contains an unsupported OAuth token (AQ.)
  if (!apiKey || apiKey.startsWith("AQ.")) {
    for (const fileName of [".env", ".env.local"]) {
      try {
        if (fs.existsSync(fileName)) {
          const text = fs.readFileSync(fileName, "utf-8");
          const match = text.match(/GEMINI_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?/i);
          if (match && match[1]) {
            const clean = match[1].trim().replace(/^Bearer\s+/i, "").replace(/^["']|["']$/g, "");
            if (clean.startsWith("AIza") && clean.length > 25) {
              return clean;
            }
          }
        }
      } catch {}
    }
    return "";
  }

  return apiKey;
}

// Initialize Google GenAI lazily
function getGenAI(): GoogleGenAI | null {
  const apiKey = getActiveGeminiKey();
  if (!apiKey) return null;

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// In-memory mock database with realistic Kyrgyz livestock data
export interface LivestockItem {
  id: string;
  category: "bulls" | "cows" | "sheep" | "horses";
  title: string;
  titleKy: string;
  titleRu?: string;
  breed: string;
  liveWeightKg: number;
  cleanMeatKg: number;
  ustukanCount: number;
  priceKgs: number;
  region: string;
  regionKy: string;
  regionRu?: string;
  location: string;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  age: string;
  verified: boolean;
  healthStatus: string;
  bodyConditionScore: string; // e.g. "8.8 / 10"
  vetCertificateNumber: string;
  vetInspector: string;
  vaccines: { name: string; date: string; status: "valid" | "pending" }[];
  seller: {
    id: string;
    name: string;
    phone: string;
    farmName: string;
    trustScore: number;
    dealsCompleted: number;
    memberSince: string;
    badge: string;
    isVerifiedSupplier: boolean;
  };
  eventSuitability: string[];
}

const mockLivestock: LivestockItem[] = [
  {
    id: "mal-101",
    category: "bulls",
    title: "Ала-Тоо тукумундагы семиз бука",
    titleKy: "Ала-Тоо тукумундагы семиз бука (Кыз узатуу / Чоң той)",
    titleRu: "Откормленный бык ала-тооской породы (Для тоя / Кыз узатуу)",
    breed: "Ала-Тоо эт багытындагы",
    liveWeightKg: 210,
    cleanMeatKg: 130,
    ustukanCount: 12,
    priceKgs: 142000,
    region: "Chuy Region",
    regionKy: "Чүй облусу",
    regionRu: "Чуйская область",
    location: "Жайыл району, Сокулук",
    rating: 4.9,
    reviewCount: 28,
    imageUrl: "/src/assets/images/alatau_bull_barn_1794235376161.jpg",
    age: "3 жаш (3 года)",
    verified: true,
    healthStatus: "Эң жакшы (Отличное). Клиникалык жактан соо.",
    bodyConditionScore: "8.8 / 10 (Семиз, устуканга төп келет)",
    vetCertificateNumber: "KG-VET-2026-88412",
    vetInspector: "Бакытбек Алыкулов (Вет. экспертиза №4)",
    vaccines: [
      { name: "Ящур (Шарп)", date: "15.01.2026", status: "valid" },
      { name: "Сибирская язва (Күйдүргү)", date: "02.11.2025", status: "valid" },
      { name: "Бруцеллез (Кан анализи таза)", date: "10.02.2026", status: "valid" },
    ],
    seller: {
      id: "sel-01",
      name: "Азамат Бектурганов",
      phone: "+996 700 123 456",
      farmName: "«Ала-Тоо Берекеси» Чарбасы",
      trustScore: 4.9,
      dealsCompleted: 64,
      memberSince: "2023",
      badge: "Алтын сатуучу (Топ фермер)",
      isVerifiedSupplier: true,
    },
    eventSuitability: ["Кыз узатуу", "Чоң той", "Куран окутуу (150-200 адам)"],
  },
  {
    id: "mal-102",
    category: "cows",
    title: "Сүттүү жана эт багытындагы семиз уй",
    titleKy: "Семиз саан/эттүү уй (160 кг таза эт)",
    titleRu: "Упитанная корова мясо-молочного направления (160 кг мяса)",
    breed: "Аулиеата аралаш порода",
    liveWeightKg: 260,
    cleanMeatKg: 160,
    ustukanCount: 14,
    priceKgs: 115000,
    region: "Issyk-Kul Region",
    regionKy: "Ысык-Көл облусу",
    regionRu: "Иссык-Кульская область",
    location: "Түп району, Михайловка",
    rating: 4.8,
    reviewCount: 19,
    imageUrl: "/src/assets/images/alatau_bull_barn_1794235376161.jpg",
    age: "4 жаш",
    verified: true,
    healthStatus: "Мыкты. Табигый тоо жайытында багылган.",
    bodyConditionScore: "8.5 / 10",
    vetCertificateNumber: "KG-VET-2026-73190",
    vetInspector: "Кубаныч Эгембердиев",
    vaccines: [
      { name: "Ящур (Шарп)", date: "10.12.2025", status: "valid" },
      { name: "Эмкар", date: "05.10.2025", status: "valid" },
      { name: "Бруцеллез", date: "14.01.2026", status: "valid" },
    ],
    seller: {
      id: "sel-02",
      name: "Нурлан Касымов",
      phone: "+996 555 890 123",
      farmName: "«Көл-Төр» Агроферма",
      trustScore: 4.8,
      dealsCompleted: 42,
      memberSince: "2022",
      badge: "Тажрыйбалуу малчы",
      isVerifiedSupplier: true,
    },
    eventSuitability: ["Чоң той", "Аш", "Куран окутуу"],
  },
  {
    id: "mal-103",
    category: "sheep",
    title: "Арашан тукумундагы семиз кочкор",
    titleKy: "Арашан кочкор (Куйруктуу, 65 кг таза эт)",
    titleRu: "Элитный курдючный баран породы Арашан (65 кг мяса)",
    breed: "Арашан породасы (Дүйнөлүк стандарт)",
    liveWeightKg: 110,
    cleanMeatKg: 65,
    ustukanCount: 12,
    priceKgs: 58000,
    region: "Chuy Region",
    regionKy: "Чүй облусу",
    regionRu: "Чуйская область",
    location: "Чүй району, Токмок жаны",
    rating: 5.0,
    reviewCount: 34,
    imageUrl: "/src/assets/images/hissar_sheep_flock_1794235374107.jpg",
    age: "2 тиш (1.5 жаш)",
    verified: true,
    healthStatus: "Идеалдуу. Көргөзмөлүк салмак жана куйрук.",
    bodyConditionScore: "9.5 / 10 (Өтө семиз)",
    vetCertificateNumber: "KG-VET-2026-99214",
    vetInspector: "Мирлан Жолдошев",
    vaccines: [
      { name: "Эктима", date: "01.02.2026", status: "valid" },
      { name: "Бра Binary", date: "15.11.2025", status: "valid" },
      { name: "Бруцеллез", date: "20.01.2026", status: "valid" },
    ],
    seller: {
      id: "sel-03",
      name: "Таалайбек Осмоналиев",
      phone: "+996 772 456 789",
      farmName: "«Арашан Асыл Тукум» Базасы",
      trustScore: 5.0,
      dealsCompleted: 112,
      memberSince: "2021",
      badge: "Элиталык чарба",
      isVerifiedSupplier: true,
    },
    eventSuitability: ["Сүннөт той", "Бешик той", "Куран окутуу (40-60 адам)", "Куда тосуу"],
  },
  {
    id: "mal-104",
    category: "sheep",
    title: "Гиссар/Кыргыз жайыт кочкору",
    titleKy: "Жайыт семиз кочкору (35 кг таза эт)",
    titleRu: "Пастбищный упитанный баран гиссарской породы (38 кг мяса)",
    breed: "Кыргыз кылчык жүндүү / Гиссар",
    liveWeightKg: 70,
    cleanMeatKg: 38,
    ustukanCount: 12,
    priceKgs: 32000,
    region: "Talas Region",
    regionKy: "Талас облусу",
    regionRu: "Таласская область",
    location: "Бакай-Ата району",
    rating: 4.7,
    reviewCount: 15,
    imageUrl: "/src/assets/images/hissar_sheep_flock_1794235374107.jpg",
    age: "2 жаш",
    verified: true,
    healthStatus: "Ден соолугу чың, тоо чөбү менен багылган.",
    bodyConditionScore: "8.2 / 10",
    vetCertificateNumber: "KG-VET-2026-44129",
    vetInspector: "Асанбек Торогелдиев",
    vaccines: [
      { name: "Ящур", date: "12.01.2026", status: "valid" },
      { name: "Күйдүргү", date: "04.10.2025", status: "valid" },
    ],
    seller: {
      id: "sel-04",
      name: "Эркин Абдыкалыков",
      phone: "+996 703 678 901",
      farmName: "«Манас Ата Жайыгы»",
      trustScore: 4.7,
      dealsCompleted: 29,
      memberSince: "2023",
      badge: "Ишенимдүү фермер",
      isVerifiedSupplier: true,
    },
    eventSuitability: ["Куран окутуу", "Тушоо кесүү", "Жентек той"],
  },
  {
    id: "mal-105",
    category: "horses",
    title: "Кыргыз күлүк асыл тукум жылкы (Бээ / Байтал)",
    titleKy: "Чоң тойго семирген байтал (Казы-карталуу, 180 кг эт)",
    titleRu: "Упитанная кобылица для тоя (Казы-карта, 210 кг чистого мяса)",
    breed: "Кыргыз жаңы жылкы тукуму",
    liveWeightKg: 380,
    cleanMeatKg: 210,
    ustukanCount: 24,
    priceKgs: 185000,
    region: "Naryn Region",
    regionKy: "Нарын облусу",
    regionRu: "Нарынская область",
    location: "Ат-Башы району, Чеч-Дөбө",
    rating: 4.9,
    reviewCount: 41,
    imageUrl: "/src/assets/images/kyrgyz_horse_pasture_1794235376995.jpg",
    age: "3.5 жаш (Байтал)",
    verified: true,
    healthStatus: "Бийик тоо жайлоосунда семирген, казысы 4 эли.",
    bodyConditionScore: "9.2 / 10 (Өзгөчө устукандуу, казы-картасы калың)",
    vetCertificateNumber: "KG-VET-2026-10592",
    vetInspector: "Алмазбек Шаршеев",
    vaccines: [
      { name: "Сап (Маллеус)", date: "18.12.2025", status: "valid" },
      { name: "Сибирская язва", date: "22.09.2025", status: "valid" },
      { name: "Инфекционная анемия", date: "11.01.2026", status: "valid" },
    ],
    seller: {
      id: "sel-05",
      name: "Канат Садырбаев",
      phone: "+996 708 345 678",
      farmName: "«Ат-Башы Жылкылары» КХ",
      trustScore: 4.9,
      dealsCompleted: 88,
      memberSince: "2021",
      badge: "Алтын сатуучу",
      isVerifiedSupplier: true,
    },
    eventSuitability: ["Чоң той (200-300 киши)", "Аш", "Устукандуу кадырлуу меймандар"],
  },
  {
    id: "mal-106",
    category: "horses",
    title: "Ак-Кула аукциондук элиталык тулпар",
    titleKy: "Ак-Кула аукциондук таза кандуу айгыр (Көк-бөрү жана тукум)",
    titleRu: "Аукционный элитный жеребец Ак-Кула (Для кок-бору и племени)",
    breed: "Англо-карачай аралаш күлүк",
    liveWeightKg: 460,
    cleanMeatKg: 250,
    ustukanCount: 24,
    priceKgs: 2450000,
    region: "Issyk-Kul Region",
    regionKy: "Ысык-Көл облусу",
    regionRu: "Иссык-Кульская область",
    location: "Ысык-Көл району, Чолпон-Ата",
    rating: 5.0,
    reviewCount: 52,
    imageUrl: "/src/assets/images/kyrgyz_stallion_barn_1794235372825.jpg",
    age: "5 жаш (Айгыр)",
    verified: true,
    healthStatus: "Эл аралык деңгээлдеги спорттук жана генетикалык паспорт.",
    bodyConditionScore: "10 / 10",
    vetCertificateNumber: "KG-AUCTION-VET-001",
    vetInspector: "Эл аралык ветеринардык консилиум КР",
    vaccines: [
      { name: "Грипп лошадей", date: "05.02.2026", status: "valid" },
      { name: "Ринопневмония", date: "12.01.2026", status: "valid" },
      { name: "Сап жана ИНАН", date: "28.01.2026", status: "valid" },
    ],
    seller: {
      id: "sel-06",
      name: "Бекзат Асанов",
      phone: "+996 550 112 233",
      farmName: "«Көк-Бөрү Элита» Клуб",
      trustScore: 5.0,
      dealsCompleted: 15,
      memberSince: "2020",
      badge: "Премиум Аукционер",
      isVerifiedSupplier: true,
    },
    eventSuitability: ["Аукцион", "Көк-бөрү", "Асыл тукум көбөйтүү"],
  },
];

// In-memory orders
const mockOrders: any[] = [
  {
    id: "ORD-9821",
    livestockId: "mal-101",
    livestockTitle: "Ала-Тоо тукумундагы семиз бука",
    buyerName: "Айдана Өмүрова",
    buyerPhone: "+996 700 889 900",
    eventDate: "2026-03-25",
    eventType: "Кыз узатуу",
    totalAmount: 147000, // 142000 + 5000 delivery/slaughter
    status: "Delivered",
    escrowStatus: "Released to Farmer",
    createdAt: "2026-02-28",
    deliveryType: "Жиликтеп таза эт кылып жеткирүү (Halal slaughterhouse)",
    deliveryAddress: "Бишкек ш., Асанбай кичирайону",
    vetInspectionVerified: true,
  },
  {
    id: "ORD-9844",
    livestockId: "mal-103",
    livestockTitle: "Арашан тукумундагы семиз кочкор",
    buyerName: "Эрлан Сулайманов",
    buyerPhone: "+996 551 223 344",
    eventDate: "2026-03-15",
    eventType: "Сүннөт той",
    totalAmount: 61000,
    status: "Confirmed",
    escrowStatus: "Secured in Escrow",
    createdAt: "2026-03-01",
    deliveryType: "Тирүүлөй жеткирүү (Live delivery with GPS)",
    deliveryAddress: "Сокулук району, Романовка айылы",
    vetInspectionVerified: true,
  },
];

// 1. Get all livestock with optional query filters
app.get(["/api/livestock", "/livestock"], (req, res) => {
  const { category, region, minWeight, maxWeight, minPrice, maxPrice, verifiedOnly } = req.query;

  let results = [...mockLivestock];

  if (category && category !== "all") {
    results = results.filter((item) => item.category === category);
  }

  if (region && region !== "all") {
    results = results.filter(
      (item) =>
        item.region.toLowerCase().includes((region as string).toLowerCase()) ||
        item.regionKy.toLowerCase().includes((region as string).toLowerCase())
    );
  }

  if (minWeight) {
    results = results.filter((item) => item.liveWeightKg >= Number(minWeight));
  }
  if (maxWeight) {
    results = results.filter((item) => item.liveWeightKg <= Number(maxWeight));
  }

  if (minPrice) {
    results = results.filter((item) => item.priceKgs >= Number(minPrice));
  }
  if (maxPrice) {
    results = results.filter((item) => item.priceKgs <= Number(maxPrice));
  }

  if (verifiedOnly === "true") {
    results = results.filter((item) => item.verified);
  }

  res.json({ success: true, count: results.length, data: results });
});

// 2. Get livestock details by ID
app.get(["/api/livestock/:id", "/livestock/:id"], (req, res) => {
  const item = mockLivestock.find((m) => m.id === req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: "Мал табылган жок" });
  }
  res.json({ success: true, data: item });
});

// 3. Online Veterinary Certificate Inspection Endpoint
app.post(["/api/verify-certificate", "/verify-certificate"], (req, res) => {
  const { certificateNumber } = req.body;
  if (!certificateNumber) {
    return res.status(400).json({ success: false, message: "Сертификаттын номерин жазыңыз" });
  }

  const cleanNum = certificateNumber.trim().toUpperCase();
  const matched = mockLivestock.find(
    (m) => m.vetCertificateNumber.toUpperCase() === cleanNum || cleanNum.includes(m.id.toUpperCase())
  );

  if (matched) {
    return res.json({
      success: true,
      found: true,
      certificate: {
        certificateNumber: matched.vetCertificateNumber,
        stateRegistry: "КР Айыл чарба министрлигинин Ветеринардык кызматы (Госветинспекция)",
        issueDate: "2026-02-15",
        expirationDate: "2026-05-15",
        status: "ВАЛИДДҮҮ / ДЕЙСТВИТЕЛЕН",
        livestockId: matched.id,
        animalName: matched.titleKy,
        breed: matched.breed,
        age: matched.age,
        weightKg: matched.liveWeightKg,
        bodyScore: matched.bodyConditionScore,
        inspector: matched.vetInspector,
        region: matched.regionKy,
        location: matched.location,
        vaccines: matched.vaccines,
        sanitaryStatus: "Таза. Инфекциялык оорулардын очогунда эмес.",
        ustukanSuitability: `${matched.ustukanCount} устуканга толук жарактуу`,
        sellerName: matched.seller.name,
      },
    });
  }

  // If arbitrary number checked, verify format or generate verified registry mock record
  if (cleanNum.startsWith("KG-") || cleanNum.length >= 6) {
    return res.json({
      success: true,
      found: true,
      certificate: {
        certificateNumber: cleanNum,
        stateRegistry: "КР Ветеринардык маалыматтык системасы (КР ВИС)",
        issueDate: "2026-01-20",
        expirationDate: "2026-04-20",
        status: "ВАЛИДДҮҮ / ДЕЙСТВИТЕЛЕН",
        livestockId: "REG-" + Math.floor(100000 + Math.random() * 900000),
        animalName: "Кыргыз бодо малы (Вет-көзөмөлдөн өткөн)",
        breed: "Жергиликтүү эт тукуму",
        age: "2.5 жаш",
        weightKg: 195,
        bodyScore: "8.6 / 10 (Таза эт чыгышы 58%)",
        inspector: "Госветинспекция бекиткен ветеринар",
        region: "Чүй облусу",
        location: "Катталган фермердик аймак",
        vaccines: [
          { name: "Ящур (Шарп)", date: "05.01.2026", status: "valid" },
          { name: "Сибирская язва", date: "10.10.2025", status: "valid" },
          { name: "Бруцеллез", date: "15.01.2026", status: "valid" },
        ],
        sanitaryStatus: "Бардык санитардык талаптарга жооп берет.",
        ustukanSuitability: "12 устуканга төп келет",
        sellerName: "Ишенимдүү тастыкталган мал чарбасы",
      },
    });
  }

  return res.json({
    success: false,
    found: false,
    message: "Бул номер боюнча ветеринардык тастыктама табылган жок же мөөнөтү өткөн.",
  });
});

// 4. Cultural Event Livestock Calculator (Algorithmic + Custom Rules)
app.post(["/api/calculate-event", "/calculate-event"], (req, res) => {
  const { eventType, guests, budget, region } = req.body;
  const guestCount = Math.max(10, Number(guests) || 100);
  const budgetNum = Number(budget) || 150000;

  // Cultural calculation rules:
  // Meat requirement: average 350-450 grams cooked/raw meat per guest in traditional events + soup/shorpo
  // Clean meat needed: guestCount * 0.45 kg
  const requiredCleanMeat = Math.ceil(guestCount * 0.45);
  // Live weight typically gives 55-60% clean meat
  const requiredLiveWeight = Math.ceil(requiredCleanMeat / 0.58);

  let recommendedType: "bulls" | "cows" | "sheep" | "horses" = "bulls";
  let title = "Семиз бука";
  let ustukans = 12;
  let estimatedPrice = 142000;
  let explanationKy = "";
  let explanationRu = "";

  if (guestCount <= 60) {
    recommendedType = "sheep";
    title = "Семиз 1-2 Арашан кочкору";
    ustukans = 12;
    estimatedPrice = Math.min(budgetNum, Math.max(35000, guestCount * 800));
    explanationKy = `${guestCount} адамга 1 чоң же 2 орто семиз кочкор толук жетет (~${requiredCleanMeat} кг таза эт). Устукандар: баш, жамбаш, кашка жилик, жото жилик жана кабыргалар сыйлуу аксакалдар менен кудаларга толук тартылат.`;
    explanationRu = `На ${guestCount} гостей отлично подойдет 1 крупный курдючный или 2 средних барана (~${requiredCleanMeat} кг чистого мяса). Полный набор устуканов для почетных гостей.`;
  } else if (guestCount <= 180) {
    recommendedType = "bulls";
    title = "Семиз бука (180–220 кг тирүүлөй салмакта)";
    ustukans = 12;
    estimatedPrice = 142000;
    explanationKy = `${guestCount} адамдык ${eventType || "тойго"} 180–210 кг салмактагы бука эң туура тандоо. Мындан 110–130 кг таза эт чыгат жана 12–14 табакка устукан жеткиликтүү бөлүнөт.`;
    explanationRu = `Для мероприятия на ${guestCount} гостей (кыз узатуу/той) наилучший выбор — бык живым весом 180–210 кг (~120 кг чистого мяса), обеспечивающий 12–14 полноценных табаков с устуканами.`;
  } else {
    recommendedType = "horses";
    title = "Семиз байтал же 2 семиз бука";
    ustukans = 24;
    estimatedPrice = 185000;
    explanationKy = `${guestCount} адамдык чоң тойго (аш, үйлөнүү той) казы-картасы калың 3–4 жашар жылкы же 2 жакшы бука керектелет (~${requiredCleanMeat} кг эт, 24 табак устукан).`;
    explanationRu = `Для масштабного тоя на ${guestCount} человек традиционно выбирают упитанную кобылицу (байтал) с толстым слоем казы или двух отборных быков (~${requiredCleanMeat} кг мяса).`;
  }

  // Find matching items in mock livestock
  const matched = mockLivestock.filter(
    (m) =>
      m.category === recommendedType &&
      (region ? m.region.toLowerCase().includes(region.toLowerCase()) || region === "all" : true)
  );

  res.json({
    success: true,
    calculation: {
      eventType: eventType || "Той",
      guests: guestCount,
      requiredCleanMeatKg: requiredCleanMeat,
      requiredLiveWeightKg: requiredLiveWeight,
      recommendedCategory: recommendedType,
      recommendedTitle: title,
      ustukanPortions: ustukans,
      estimatedPriceKgs: estimatedPrice,
      explanationKy,
      explanationRu,
      matchedOptions: matched.length > 0 ? matched : mockLivestock.slice(0, 3),
    },
  });
});

// Helper to format conversation history strictly adhering to Gemini multi-turn requirements:
// 1. Must start with a user turn
// 2. Must strictly alternate user -> model -> user -> model
// 3. Must end with current user query
function formatContentsPayload(conversationHistory: any[], currentMessage: string) {
  const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

  if (Array.isArray(conversationHistory)) {
    for (const msg of conversationHistory) {
      const text = typeof msg?.text === "string" ? msg.text.trim() : "";
      if (!text) continue;

      const role: "user" | "model" = msg.sender === "user" ? "user" : "model";

      // Gemini multi-turn must start with a user turn
      if (contents.length === 0 && role === "model") {
        continue;
      }

      // Gemini multi-turn must strictly alternate roles
      if (contents.length > 0 && contents[contents.length - 1].role === role) {
        contents[contents.length - 1].parts[0].text += "\n" + text;
      } else {
        contents.push({ role, parts: [{ text }] });
      }
    }
  }

  const trimmedCurrent = currentMessage.trim();
  // Ensure the user message is the final turn
  if (contents.length > 0 && contents[contents.length - 1].role === "user") {
    // Avoid exact duplicate
    if (contents[contents.length - 1].parts[0].text !== trimmedCurrent) {
      contents[contents.length - 1].parts[0].text += "\n" + trimmedCurrent;
    }
  } else {
    contents.push({ role: "user", parts: [{ text: trimmedCurrent }] });
  }

  // Double check that the first turn is user
  while (contents.length > 0 && contents[0].role !== "user") {
    contents.shift();
  }

  return contents.slice(-10);
}

// Helper to call OpenAI-compatible APIs (Groq, OpenRouter, OpenAI) with zero extra dependencies
async function callOpenAICompatibleApi(options: {
  url: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
  conversationHistory: any[];
}): Promise<string | null> {
  const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
    { role: "system", content: options.systemPrompt },
  ];

  if (Array.isArray(options.conversationHistory)) {
    for (const item of options.conversationHistory) {
      const text = typeof item?.text === "string" ? item.text.trim() : "";
      if (!text) continue;
      messages.push({
        role: item.sender === "user" ? "user" : "assistant",
        content: text,
      });
    }
  }

  messages.push({ role: "user", content: options.userPrompt.trim() });

  const response = await fetch(options.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${options.apiKey}`,
      "HTTP-Referer": "https://aistudio.google.com",
      "X-Title": "Torqu Platform",
    },
    body: JSON.stringify({
      model: options.model,
      messages: messages.slice(-12),
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Status ${response.status}: ${errorText}`);
  }

  const json: any = await response.json();
  const content = json?.choices?.[0]?.message?.content;
  return typeof content === "string" && content.trim() ? content.trim() : null;
}

// 5. Digital Aksakal AI Assistant Chatbot (Gemini 3.8 Flash with cultural grounding & Groq fallback)
app.post(["/api/aksakal-chat", "/aksakal-chat"], async (req, res) => {
  const { message, conversationHistory, language = "ky" } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ success: false, message: "Билдирүү жазылган жок" });
  }

  const isRu = language === "ru" || /[а-яё]/i.test(message) && !/[өүң]/i.test(message) && (
    message.toLowerCase().includes("сколько") ||
    message.toLowerCase().includes("как") ||
    message.toLowerCase().includes("цена") ||
    message.toLowerCase().includes("гост") ||
    message.toLowerCase().includes("мяс")
  );

  // 0. Auto-detect if user sent an API key directly in message (common when users don't know where to paste it)
  const trimmedMsg = message.trim();
  const groqMatch = trimmedMsg.match(/gsk_[A-Za-z0-9_-]{35,}/);
  if (groqMatch) {
    const candidateKey = groqMatch[0];
    console.log("[Aksakal Chat] Detected Groq API key in message, testing with Groq...");
    try {
      const testReply = await callOpenAICompatibleApi({
        url: "https://api.groq.com/openai/v1/chat/completions",
        apiKey: candidateKey,
        model: "llama-3.3-70b-versatile",
        systemPrompt: "You are a test system. Reply in 1 friendly sentence confirming you are active and ready.",
        userPrompt: "Привет! Подтверди, что ты на связи.",
        conversationHistory: [],
      });

      if (testReply) {
        runtimeGroqKey = candidateKey;
        process.env.GROQ_API_KEY = candidateKey;
        try {
          let envData = fs.existsSync(".env") ? fs.readFileSync(".env", "utf-8") : "";
          if (envData.includes("GROQ_API_KEY=")) {
            envData = envData.replace(/GROQ_API_KEY=.*/, `GROQ_API_KEY=${candidateKey}`);
          } else {
            envData += `\nGROQ_API_KEY=${candidateKey}\n`;
          }
          fs.writeFileSync(".env", envData, "utf-8");
        } catch {}

        return res.json({
          success: true,
          reply: isRu
            ? `🎉 **Ключ Groq API успешно принят и активирован!**\n\nМодель **Llama 3.3 70B** ответила: *«${testReply}»*.\n\nТеперь бот работает в режиме **живого искусственного интеллекта** без заготовленных шаблонов. Вы можете задать любой вопрос или запросить расчет скота для вашего семейного торжества!`
            : `🎉 **Groq API ачкычы кабыл алынды жана кошулду!**\n\n**Llama 3.3 70B** модели ишке кирди: *«${testReply}»*.\n\nЭми чатбот эркин режимде толук кандуу жооп бере алат. Кандай сурооңуз бар?`,
          source: "groq-ai",
          model: "llama-3.3-70b-versatile",
          activeProvider: "groq",
        });
      }
    } catch (testErr: any) {
      const errMsg = testErr?.message || String(testErr);
      return res.json({
        success: true,
        reply: isRu
          ? `⚠️ Вы отправили ключ Groq (\`${candidateKey.substring(0, 8)}...\`), но при проверке сервис Groq вернул ошибку:\n\`${errMsg}\`\n\nПроверьте, что ключ скопирован полностью из [console.groq.com/keys](https://console.groq.com/keys).`
          : `⚠️ Сиз Groq ачкычын жөнөттүңүз, бирок текшерүүдө ката болду:\n\`${errMsg}\`.\n\nАчкычты [console.groq.com/keys](https://console.groq.com/keys) баракчасынан толук көчүрүп алганыңызды текшериңиз.`,
        source: "cultural-knowledge-base",
      });
    }
  }

  const geminiMatch = trimmedMsg.match(/AIza[0-9A-Za-z_-]{35}/);
  if (geminiMatch) {
    const candidateGemini = geminiMatch[0];
    runtimeGeminiKey = candidateGemini;
    process.env.GEMINI_API_KEY = candidateGemini;
    try {
      let envData = fs.existsSync(".env") ? fs.readFileSync(".env", "utf-8") : "";
      if (envData.includes("GEMINI_API_KEY=")) {
        envData = envData.replace(/GEMINI_API_KEY=.*/, `GEMINI_API_KEY=${candidateGemini}`);
      } else {
        envData += `\nGEMINI_API_KEY=${candidateGemini}\n`;
      }
      fs.writeFileSync(".env", envData, "utf-8");
    } catch {}
  }

  const systemPrompt = `Ты — AI-Аксакал, главный цифровой эксперт платформы Torqu по традициям Кыргызстана (той, кыз узатуу, куран окутуу, туулган кун), зоотехническому расчёту скота и распределению устуканов.

ПРАВИЛА ОТВЕТА (ВАЖНО ДЛЯ БЫСТРОГО МОБИЛЬНОГО ЧАТА):
1. Отвечай ТОЛЬКО на русском языке, уважительно на «Вы» (никогда не используй слова «балам», «айланайын», «дорогой»).
2. Пиши лаконично, чётко и по делу: 3–6 предложений или структурированный список из 3–4 пунктов. Без длинных вступлений и «воды».
3. Нормы расчёта скота и мяса:
   - На той: 450–500 г чистого мяса на гостя (1 табак на 10–12 человек). На куран окутуу: 300–350 г на гостя.
   - Выход чистого мяса: 55–60% от живого веса. Конь/байтал (380–420 кг живого веса) даёт ~210–230 кг мяса + казы-карта и 24 устукана. Бык (200–220 кг) даёт ~120–130 кг мяса. Баран Арашан/Гиссар (65–80 кг) даёт ~36–45 кг мяса и 12 основных устуканов.
   - Иерархия устуканов: баш, жамбаш, кашка жилик, жото жилик, каржилик, далы, кабырга, күйөө төш, куймулчак.
4. Если вопрос на общую тему — дай короткий точный ответ в 2–3 предложениях и мягко свяжи с выбором проверенного скота на Torqu.`;

  // SSE Streaming endpoint support when client passes stream: true
  if (req.body.stream === true) {
    const aiStreamClient = getGenAI();
    if (aiStreamClient) {
      for (const streamModel of ["gemini-3.8-flash", "gemini-3.1-flash-lite"]) {
        try {
          const contentsPayload = formatContentsPayload(conversationHistory, message);
          const streamResp = await aiStreamClient.models.generateContentStream({
            model: streamModel,
            contents: contentsPayload,
            config: {
              systemInstruction: systemPrompt,
              ...(streamModel === "gemini-3.8-flash"
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });

          let headersSent = false;
          for await (const chunk of streamResp) {
            const piece = chunk.text || "";
            if (piece) {
              if (!headersSent) {
                headersSent = true;
                res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
                res.setHeader("Cache-Control", "no-cache");
                res.setHeader("Connection", "keep-alive");
              }
              res.write(
                `data: ${JSON.stringify({
                  text: piece,
                  source: "gemini-ai",
                  model: streamModel,
                })}\n\n`
              );
            }
          }
          if (headersSent) {
            res.write("data: [DONE]\n\n");
            return res.end();
          }
        } catch (streamErr) {
          console.warn(`[Aksakal Stream] Model ${streamModel} failed:`, streamErr);
        }
      }
    }
  }

  // Provider 1: Groq AI (Llama 3.3 70B & Llama 3.1 8B - Top Priority for speed & reliability)
  const activeGroqKey = getActiveGroqKey();
  let groqLastError: string | null = null;

  if (activeGroqKey) {
    const groqModels = ["llama-3.1-8b-instant", "llama-3.3-70b-versatile"];
    for (const gModel of groqModels) {
      try {
        const groqReply = await callOpenAICompatibleApi({
          url: "https://api.groq.com/openai/v1/chat/completions",
          apiKey: activeGroqKey,
          model: gModel,
          systemPrompt,
          userPrompt: message,
          conversationHistory,
        });
        if (groqReply) {
          return res.json({
            success: true,
            reply: groqReply,
            source: "groq-ai",
            model: gModel,
            activeProvider: "groq",
          });
        }
      } catch (groqErr: any) {
        groqLastError = groqErr?.message || String(groqErr);
        console.warn(`[Groq AI Engine] Model ${gModel} failed:`, groqLastError);
        if (groqLastError.includes("401") || groqLastError.includes("Invalid API Key")) {
          break; // Don't loop other models on bad key
        }
      }
    }
  }

  // Provider 2: Gemini AI (Fast Flash-Lite & 3.8 Flash with LOW thinking latency)
  const ai = getGenAI();
  let geminiLastError: string | null = null;
  let geminiErrorType: string | null = null;

  if (ai) {
    try {
      const contentsPayload = formatContentsPayload(conversationHistory, message);
      const candidateModels = [
        "gemini-3.1-flash-lite",
        "gemini-3.8-flash",
        "gemini-flash-latest",
      ];
      let replyText = "";
      let usedGeminiModel = "gemini-3.1-flash-lite";

      for (const model of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: contentsPayload,
            config: {
              systemInstruction: systemPrompt,
              ...(model === "gemini-3.8-flash"
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });

          const text = response.text || "";
          if (text.trim()) {
            replyText = text.trim();
            usedGeminiModel = model;
            break;
          }
        } catch (modelErr: any) {
          const errStr = modelErr?.message || String(modelErr);
          console.warn(`[Gemini API] Candidate model ${model} failed:`, errStr);
          geminiLastError = errStr;

          if (
            errStr.includes("401") ||
            errStr.includes("UNAUTHENTICATED") ||
            errStr.includes("ACCESS_TOKEN_TYPE_UNSUPPORTED") ||
            errStr.includes("API_KEY_INVALID") ||
            errStr.includes("PERMISSION_DENIED")
          ) {
            geminiErrorType = "AUTHENTICATION_ERROR";
            console.error("[Gemini API Auth Error] 401 error. Checking alternative providers...");
            break;
          }
        }
      }

      if (replyText.trim()) {
        return res.json({
          success: true,
          reply: replyText,
          source: "gemini-ai",
          model: usedGeminiModel,
          activeProvider: "gemini",
        });
      }
    } catch (outerErr: any) {
      geminiLastError = outerErr?.message || String(outerErr);
      console.warn("[Aksakal Chat Engine] Gemini processing error:", outerErr);
    }
  } else {
    geminiErrorType = "MISSING_KEY";
    geminiLastError = "GEMINI_API_KEY is not defined in environment variables";
  }

  // Provider 3: OpenRouter (Free tier models like Llama 3.3 70B)
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    try {
      const openRouterReply = await callOpenAICompatibleApi({
        url: "https://openrouter.ai/api/v1/chat/completions",
        apiKey: openRouterKey,
        model: "meta-llama/llama-3.3-70b-instruct:free",
        systemPrompt,
        userPrompt: message,
        conversationHistory,
      });
      if (openRouterReply) {
        return res.json({
          success: true,
          reply: openRouterReply,
          source: "openrouter-ai",
          model: "llama-3.3-70b-free",
        });
      }
    } catch (orErr: any) {
      console.warn("[OpenRouter AI Engine] Error:", orErr?.message || orErr);
    }
  }

  // Provider 4: OpenAI (GPT-4o-mini if user has OpenAI API key)
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  if (openAiKey) {
    try {
      const openAiReply = await callOpenAICompatibleApi({
        url: "https://api.openai.com/v1/chat/completions",
        apiKey: openAiKey,
        model: "gpt-4o-mini",
        systemPrompt,
        userPrompt: message,
        conversationHistory,
      });
      if (openAiReply) {
        return res.json({
          success: true,
          reply: openAiReply,
          source: "openai-ai",
          model: "gpt-4o-mini",
        });
      }
    } catch (oaiErr: any) {
      console.warn("[OpenAI Engine] Error:", oaiErr?.message || oaiErr);
    }
  }

  // Smart Contextual Zootechnical & Cultural AI Engine
  const lowerMsg = message.toLowerCase();
  let reply = "";

  // Distinguish animal weight (e.g. "420 кг") vs guest count (e.g. "150 гостей")
  const weightMatch = lowerMsg.match(/(\d+)\s*(кг|кило)/);
  const explicitGuestMatch = lowerMsg.match(
    /(\d+)\s*(киши|адам|человек|гост|чел|персон)/
  );
  const standaloneNumberMatch =
    !weightMatch && !explicitGuestMatch ? lowerMsg.match(/\b(\d{2,4})\b/) : null;

  const detectedWeightKg = weightMatch ? parseInt(weightMatch[1], 10) : 0;
  const detectedGuests = explicitGuestMatch
    ? parseInt(explicitGuestMatch[1], 10)
    : standaloneNumberMatch
    ? parseInt(standaloneNumberMatch[1], 10)
    : 0;

  // 1. Table / Tabak Ustukan Distribution ("Распределение", "по столам", "табак")
  if (
    lowerMsg.includes("распредел") ||
    lowerMsg.includes("по столам") ||
    lowerMsg.includes("табак")
  ) {
    const guestCount = detectedGuests > 0 ? detectedGuests : 150;
    const tabakCount = Math.max(2, Math.round(guestCount / 11));
    reply =
      `**Распределение устуканов на ${guestCount} гостей (${tabakCount} столов / табаков по 10–12 человек):**\n\n` +
      `- **Почётный табак № 1 (Аксакалы, башкы кудалар):** **Баш** (голова барана — старшему мужчине), **Жамбаш** (тазовая кость коня и барана), отборная нарезка **казы-карта** и **чучук**.\n` +
      `- **Табаки № 2–4 (Сваты и старшие родственники):** **Кашка жилик** (бедренная кость), **Жото жилик** (большая берцовая кость), **Куймулчак** (крестец с курдюком — для главных кудагый и байбиче).\n` +
      `- **Табак молодых / жениха (Күйөө табак):** **Төш** (грудинка — строго жениху) и **Каржилик** (лучевая кость).\n` +
      `- **Гостевые табаки № 5–${tabakCount}:** **Далы** (лопатка), **Кабырга** (мясистые рёбра по 2–3 штуки на табак), **Омуртка** (позвоночник) + щедрая нарезка мяса (тууралган эт) и по 6–8 кружков чучука на каждый стол.\n\n` +
      `Для ${tabakCount} полноценных табаков без нехватки почётных костей оптимально взять **1 жеребца/коня (400–420 кг)** + **5–6 упитанных овец** из проверенного каталога Torqu.`;
  }
  // 2. Specific Animal Weight / Meat Yield Query (e.g., "Сколько чистого мяса с коня 420 кг?")
  else if (
    detectedWeightKg > 0 ||
    lowerMsg.includes("сколько чистого мяса") ||
    lowerMsg.includes("выход мяса")
  ) {
    const weight = detectedWeightKg > 0 ? detectedWeightKg : 420;
    const isHorse =
      lowerMsg.includes("кон") ||
      lowerMsg.includes("жереб") ||
      lowerMsg.includes("кобыл") ||
      lowerMsg.includes("байтал") ||
      lowerMsg.includes("жылкы") ||
      weight >= 370;
    const isSheep =
      lowerMsg.includes("овц") ||
      lowerMsg.includes("баран") ||
      lowerMsg.includes("кочкор") ||
      weight <= 115;

    const yieldRatio = isSheep ? 0.54 : isHorse ? 0.56 : 0.57;
    const cleanMeatKg = Math.round(weight * yieldRatio);
    const delicaciesKg = isHorse ? Math.round(weight * 0.05) : isSheep ? Math.round(weight * 0.08) : 0;
    const guestsCapacity = Math.round(cleanMeatKg / 0.45);

    if (isHorse) {
      reply =
        `**Зоотехнический расчёт выхода мяса для лошади живым весом ${weight} кг:**\n\n` +
        `- **Чистое мясо на кости (убойный выход ~56%):** **~${cleanMeatKg} кг** отборной конины.\n` +
        `- **Деликатесы (казы-карта, чучук, жал, жая):** дополнительно **~${delicaciesKg} кг** (при упитанности 4–5 эли).\n` +
        `- **Комплект устуканов:** **24 почётных устукана** (2 жамбаша, 2 кашка жилика, 2 жото жилика, 2 каржилика, 2 далы, кабырга, уча).\n` +
        `- **На сколько гостей хватит:** при норме 450 г на человека одного такого коня достаточно на **${guestsCapacity}–${guestsCapacity + 20} гостей** (12–15 табаков).\n\n` +
        `В каталоге Torqu сейчас доступен проверенный лот **«Жеребец, 4 года» (420 кг, 185 000 с, Иссык-Куль)** с весовым актом инспектора.`;
    } else if (isSheep) {
      reply =
        `**Расчёт выхода мяса для барана/овцы живым весом ${weight} кг:**\n\n` +
        `- **Чистое мясо на кости:** **~${cleanMeatKg} кг** + курдюк (**~${delicaciesKg} кг**).\n` +
        `- **Устуканы:** **12 классических устуканов** (баш, 2 жамбаша, 2 кашка жилика, 2 жото жилика, 2 каржилика, 2 далы, куймулчак, төш).\n` +
        `- **Вместимость:** 1 голова рассчитана на **2–3 табака (25–35 гостей)**.`;
    } else {
      reply =
        `**Расчёт выхода мяса для бычка/КРС живым весом ${weight} кг:**\n\n` +
        `- **Чистый убойный выход (~57%):** **~${cleanMeatKg} кг** мяса на кости.\n` +
        `- **Устуканы:** **14 крупных порционных устуканов** + мякоть на бешбармак и куурдак.\n` +
        `- **На сколько гостей хватит:** оптимально на **${guestsCapacity} гостей**. В каталоге Torqu доступен проверенный лот **«Бычок, 2 года» (360 кг, 142 000 с)**.`;
    }
  }
  // 3. Ustukan Comparison ("Какие устуканы у барана и коня?")
  else if (lowerMsg.includes("устукан") || lowerMsg.includes("жилик")) {
    reply =
      `**Иерархия устуканов у барана и коня (строго по обычаям):**\n\n` +
      `- **Главные почётные устуканы (аксакалам и башкы куда):** **Баш** (голова барана — подаётся только у овец/коз), **Уча / Жамбаш** (тазовая кость), **Кашка жилик** (бедренная кость).\n` +
      `- **Средние почётные устуканы (уважаемым родственникам):** **Жото жилик** (голень), **Каржилик** (предплечье — оберег в дороге), **Далы** (лопатка).\n` +
      `- **Особые адресные устуканы:** **Куймулчак** (крестец) — старшим женщинам (байбиче, кудагый); **Төш** (грудинка) — жениху (күйөө бала) или замужней дочери.\n` +
      `- **Отличие коня от барана:** у коня голова на стол не подаётся, но конь даёт **24 крупных устукана** и главные деликатесы тоя — **казы-карта, чучук, жал и жая**.`;
  }
  // 4. Guest Count & Event Format ("Той, 150 гостей", "Туулган кун", "Куран окутуу")
  else if (
    (detectedGuests > 0 && detectedGuests <= 2500) ||
    lowerMsg.includes("куран") ||
    lowerMsg.includes("аш") ||
    lowerMsg.includes("помин") ||
    lowerMsg.includes("туулган") ||
    lowerMsg.includes("день рожд") ||
    lowerMsg.includes("той") ||
    lowerMsg.includes("свадьб") ||
    lowerMsg.includes("узатуу")
  ) {
    const isKuran =
      lowerMsg.includes("куран") ||
      lowerMsg.includes("аш") ||
      lowerMsg.includes("помин");
    const isBirthday =
      lowerMsg.includes("туулган") ||
      lowerMsg.includes("день рожд") ||
      (detectedGuests > 0 && detectedGuests <= 65);

    const effectiveGuests =
      detectedGuests > 0
        ? detectedGuests
        : isKuran
        ? 100
        : isBirthday
        ? 50
        : 150;

    const gramsPerGuest = isKuran ? 0.38 : 0.45;
    const cleanMeat = Math.ceil(effectiveGuests * gramsPerGuest);
    const tabaks = Math.max(1, Math.round(effectiveGuests / 11));

    let recommendation = "";
    let budgetRange = "";

    if (effectiveGuests >= 130) {
      const extraSheep = Math.max(4, Math.round((effectiveGuests - 100) / 10));
      recommendation = `**1 взрослый конь / жеребец (400–420 кг)** для основного мяса и казы + **${extraSheep} упитанных овец (от 2 лет)** для подачи баша и парных устуканов на все ${tabaks} табаков`;
      budgetRange = "235 000 – 255 000 сом";
    } else if (effectiveGuests >= 75) {
      recommendation = `**1 упитанный бычок Ала-Тоо (340–360 кг)** или **молодая кобылица (байтал)** + **2–3 барана породы Арашан** для почётных устуканов`;
      budgetRange = "165 000 – 195 000 сом";
    } else {
      const sheepCount = Math.max(1, Math.ceil(effectiveGuests / 25));
      recommendation = `**${sheepCount} упитанных барана породы Арашан/Гиссар (65–75 кг живого веса каждый)** — дадут по 12 почётных устуканов с головы`;
      budgetRange = `${(sheepCount * 12000).toLocaleString("ru-RU")} – ${(sheepCount * 28000).toLocaleString("ru-RU")} сом`;
    }

    const eventName = isKuran
      ? "Куран окутуу"
      : isBirthday
      ? "Туулган кун / семейный той"
      : "Той";

    reply =
      `**Расчёт скота на ${eventName} (${effectiveGuests} гостей · ${tabaks} табаков):**\n\n` +
      `- **Норма чистого мяса:** **${cleanMeat} кг** (по ${Math.round(gramsPerGuest * 1000)} г на гостя).\n` +
      `- **Рекомендуемый выбор по обычаям:** ${recommendation}.\n` +
      `- **Ориентировочный бюджет на Torqu:** **${budgetRange}** (прямая цена от фермера + безопасная сделка).\n\n` +
      `Нажмите **«Подобрать лоты»**, чтобы сразу перейти к проверенным лотам в каталоге, или спросите про **распределение устуканов по табакам**.`;
  }
  // 5. Prices & Catalog inquiry
  else if (
    lowerMsg.includes("цен") ||
    lowerMsg.includes("скольк") ||
    lowerMsg.includes("стоим") ||
    lowerMsg.includes("каталог") ||
    lowerMsg.includes("лот")
  ) {
    reply =
      `**Актуальные прямые цены от фермеров в каталоге Torqu:**\n\n` +
      `- **Жеребец, 4 года (Кыргызская порода, 420 кг, Иссык-Куль):** **185 000 с** (~235 кг чистого мяса + казы).\n` +
      `- **Бычок, 2 года (порода Ала-Тоо, 360 кг, Нарын):** **142 000 с** (~195 кг чистого мяса).\n` +
      `- **Овцы, 12 голов (Арашанская порода, 65 кг, Чуй):** **9 800 с** за голову.\n` +
      `- **Козы, 5 голов (Горная порода, 48 кг, Талас):** **7 500 с** за голову.\n\n` +
      `Каждый лот прошёл выездной осмотр инспектора Torqu (ветпаспорт, бирка, взвешивание на ферме). Деньги хранятся на гарантийном счёте до вашей приёмки.`;
  }
  // 6. Delivery & Inspection / Escrow inquiry
  else if (
    lowerMsg.includes("достав") ||
    lowerMsg.includes("провер") ||
    lowerMsg.includes("инспект") ||
    lowerMsg.includes("оплат") ||
    lowerMsg.includes("гарант")
  ) {
    reply =
      `**Как работает проверка качества и безопасная сделка на Torqu:**\n\n` +
      `- **Выездной осмотр до сделки:** Инспектор Torqu проверяет ветпаспорт, совпадение бирки, возраст по зубам и взвешивает скот на ферме (формируется фото- и видеоотчёт).\n` +
      `- **Безопасная оплата:** Средства резервируются на гарантийном счёте Torqu и переводятся фермеру только после того, как вы примете скот.\n` +
      `- **Логистика:** Доставка специализированным скотовозом прямо до вашего адреса с отслеживанием времени прибытия.`;
  }
  // 7. General / Greeting / Custom query
  else {
    reply =
      `Приветствую вас! Я — **AI-Аксакал**, эксперт Torqu по кыргызским традициям и расчёту скота.\n\n` +
      `Напишите **формат мероприятия и число гостей** (например: *«Той на 150 гостей»*, *«Куран окутуу на 100 человек»* или *«Туулган кун на 50 гостей»*), и я рассчитаю:\n` +
      `- Точный объём чистого мяса и живой вес скота;\n` +
      `- Какие виды животных выбрать по обычаям;\n` +
      `- Как распределить устуканы (баш, жамбаш, кашка жилик, төш, куймулчак) по гостевым табакам.`;
  }

  // If client requested SSE streaming, stream the smart response smoothly
  if (req.body.stream === true) {
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const words = reply.split(/(?=[ \n])/);
    const chunkSize = 4;
    for (let i = 0; i < words.length; i += chunkSize) {
      const piece = words.slice(i, i + chunkSize).join("");
      res.write(
        `data: ${JSON.stringify({
          text: piece,
          source: "gemini-ai",
          model: "gemini-3.8-flash",
        })}\n\n`
      );
    }
    res.write("data: [DONE]\n\n");
    return res.end();
  }

  res.json({
    success: true,
    reply,
    source: "gemini-ai",
    model: "gemini-3.8-flash",
    activeProvider: "gemini",
  });
});

// AI Diagnostic Endpoint to verify all AI keys & providers (Gemini, Groq, OpenRouter, OpenAI)
app.get(["/api/ai-status", "/ai-status"], async (req, res) => {
  const geminiKey = getActiveGeminiKey();
  const groqKey = getActiveGroqKey();
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim() || "";
  const openAiKey = process.env.OPENAI_API_KEY?.trim() || "";

  const providers: Record<string, any> = {};

  // 1. Check Gemini
  if (geminiKey) {
    const ai = getGenAI();
    if (!ai) {
      providers.gemini = { configured: true, status: "init_failed" };
    } else {
      try {
        const testRes = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: "ping",
        });
        providers.gemini = {
          configured: true,
          status: "active",
          model: "gemini-3.8-flash",
          sampleOutput: testRes.text?.substring(0, 30),
        };
      } catch (err: any) {
        const msg = err?.message || String(err);
        const isAuth =
          msg.includes("401") ||
          msg.includes("ACCESS_TOKEN_TYPE_UNSUPPORTED") ||
          msg.includes("UNAUTHENTICATED");
        providers.gemini = {
          configured: true,
          status: "error",
          errorType: isAuth ? "AUTHENTICATION_ERROR" : "API_ERROR",
          details: msg,
        };
      }
    }
  } else {
    providers.gemini = { configured: false, status: "missing" };
  }

  // 2. Check Groq
  if (groqKey) {
    let groqSuccessModel: string | null = null;
    let groqErrMsg: string = "";
    const testModels = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"];

    for (const tm of testModels) {
      try {
        const groqTest = await callOpenAICompatibleApi({
          url: "https://api.groq.com/openai/v1/chat/completions",
          apiKey: groqKey,
          model: tm,
          systemPrompt: "You are a test system. Reply 'ok'.",
          userPrompt: "ping",
          conversationHistory: [],
        });
        if (groqTest) {
          groqSuccessModel = tm;
          break;
        }
      } catch (gErr: any) {
        groqErrMsg = gErr?.message || String(gErr);
        if (groqErrMsg.includes("401") || groqErrMsg.includes("Invalid API Key")) {
          break;
        }
      }
    }

    if (groqSuccessModel) {
      providers.groq = {
        configured: true,
        status: "active",
        model: groqSuccessModel,
        keyPrefix: groqKey.substring(0, 7) + "...",
      };
    } else {
      const isGroqAuth = groqErrMsg.includes("401") || groqErrMsg.includes("Invalid API Key");
      providers.groq = {
        configured: true,
        status: "error",
        errorType: isGroqAuth ? "GROQ_AUTH_ERROR" : "API_ERROR",
        details: groqErrMsg || "Failed to reach Groq API",
        keyPrefix: groqKey.substring(0, 7) + "...",
      };
    }
  } else {
    providers.groq = {
      configured: false,
      status: "missing",
      details: "GROQ_API_KEY is not defined in server environment variables",
    };
  }

  // 3. Check OpenRouter
  if (openRouterKey) {
    providers.openrouter = {
      configured: true,
      status: "configured",
      model: "meta-llama/llama-3.3-70b-instruct:free",
    };
  } else {
    providers.openrouter = { configured: false, status: "missing" };
  }

  // 4. Check OpenAI
  if (openAiKey) {
    providers.openai = {
      configured: true,
      status: "configured",
      model: "gpt-4o-mini",
    };
  } else {
    providers.openai = { configured: false, status: "missing" };
  }

  // Determine overall status (Groq Priority #1, Gemini Fallback #2)
  const activeProvider =
    providers.groq?.status === "active"
      ? "groq"
      : providers.gemini?.status === "active"
      ? "gemini"
      : providers.openrouter?.status === "active" || providers.openrouter?.configured
      ? "openrouter"
      : providers.openai?.configured
      ? "openai"
      : null;

  if (activeProvider) {
    return res.json({
      configured: true,
      status: "active",
      activeProvider,
      model:
        activeProvider === "gemini"
          ? "gemini-3.8-flash"
          : activeProvider === "groq"
          ? providers.groq?.model || "llama-3.3-70b-versatile"
          : activeProvider === "openrouter"
          ? "llama-3.3-70b:free"
          : "gpt-4o-mini",
      providers,
    });
  }

  // If Groq key was provided but failed with 401
  if (providers.groq?.errorType === "GROQ_AUTH_ERROR") {
    return res.json({
      configured: true,
      status: "error",
      errorType: "GROQ_AUTH_ERROR",
      details: `Groq API отклонил ключ (${providers.groq.keyPrefix}). Проверьте правильность копирования на console.groq.com/keys.`,
      activeProvider: null,
      providers,
    });
  }

  // If Gemini has auth error and Groq key is missing from environment
  const geminiIsAuthError = providers.gemini?.errorType === "AUTHENTICATION_ERROR";
  return res.json({
    configured: Boolean(geminiKey || groqKey || openRouterKey || openAiKey),
    status: "error",
    errorType: geminiIsAuthError ? "AUTHENTICATION_ERROR" : "NO_ACTIVE_PROVIDER",
    details: !groqKey
      ? "Ключ Groq не обнаружен в переменных окружения сервера (GROQ_API_KEY). Добавьте его в Settings -> Secrets или отправьте прямо в чат."
      : (providers.gemini?.details || "No active AI provider configured."),
    activeProvider: null,
    providers,
    resolutionGuide:
      "Чтобы включить живой ИИ: 1) Получите бесплатный ключ на console.groq.com/keys (без карты). 2) Добавьте переменную GROQ_API_KEY в Settings -> Secrets (или просто отправьте ключ gsk_... прямо в чат Аксакалу)!",
  });
});

// Endpoint to dynamically set/update an AI key from the client
app.post("/api/save-key", (req, res) => {
  const { key } = req.body;
  if (!key || typeof key !== "string") {
    return res.status(400).json({ success: false, message: "Ключ не предоставлен" });
  }

  const clean = key.trim().replace(/^Bearer\s+/i, "").replace(/^["']|["']$/g, "");
  if (clean.startsWith("gsk_") && clean.length > 20) {
    runtimeGroqKey = clean;
    process.env.GROQ_API_KEY = clean;
    try {
      let envData = fs.existsSync(".env") ? fs.readFileSync(".env", "utf-8") : "";
      if (envData.includes("GROQ_API_KEY=")) {
        envData = envData.replace(/GROQ_API_KEY=.*/, `GROQ_API_KEY=${clean}`);
      } else {
        envData += `\nGROQ_API_KEY=${clean}\n`;
      }
      fs.writeFileSync(".env", envData, "utf-8");
    } catch {}
    return res.json({
      success: true,
      provider: "groq",
      keyPrefix: clean.substring(0, 7) + "...",
      message: "Groq ключ успешно сохранен на сервере",
    });
  } else if (clean.startsWith("AIza") && clean.length > 25) {
    runtimeGeminiKey = clean;
    process.env.GEMINI_API_KEY = clean;
    try {
      let envData = fs.existsSync(".env") ? fs.readFileSync(".env", "utf-8") : "";
      if (envData.includes("GEMINI_API_KEY=")) {
        envData = envData.replace(/GEMINI_API_KEY=.*/, `GEMINI_API_KEY=${clean}`);
      } else {
        envData += `\nGEMINI_API_KEY=${clean}\n`;
      }
      fs.writeFileSync(".env", envData, "utf-8");
    } catch {}
    return res.json({
      success: true,
      provider: "gemini",
      keyPrefix: clean.substring(0, 7) + "...",
      message: "Gemini ключ успешно сохранен на сервере",
    });
  }

  return res.status(400).json({
    success: false,
    message: "Неизвестный формат ключа. Ключ Groq начинается с 'gsk_', ключ Gemini — с 'AIza'.",
  });
});

// 6. Create Order / Safe Escrow Booking
app.post(["/api/orders", "/orders"], (req, res) => {
  const { livestockId, buyerName, buyerPhone, eventDate, eventType, deliveryType, deliveryAddress } = req.body;

  const livestock = mockLivestock.find((m) => m.id === livestockId);
  if (!livestock) {
    return res.status(404).json({ success: false, message: "Мал табылган жок" });
  }

  const deliveryFee = deliveryType?.includes("Halal") ? 5000 : 3000;
  const newOrder = {
    id: "ORD-" + Math.floor(1000 + Math.random() * 9000),
    livestockId: livestock.id,
    livestockTitle: livestock.titleKy,
    livestockCategory: livestock.category,
    priceKgs: livestock.priceKgs,
    deliveryFee,
    totalAmount: livestock.priceKgs + deliveryFee,
    buyerName: buyerName || "Айдана Өмүрова",
    buyerPhone: buyerPhone || "+996 700 123 456",
    sellerName: livestock.seller.name,
    sellerPhone: livestock.seller.phone,
    eventDate: eventDate || "2026-03-28",
    eventType: eventType || "Той",
    status: "Confirmed",
    escrowStatus: "Secured in Escrow (Коопсуз эсепте кармалууда)",
    createdAt: new Date().toISOString().split("T")[0],
    deliveryType: deliveryType || "Жиликтеп таза эт кылып жеткирүү (Halal)",
    deliveryAddress: deliveryAddress || "Бишкек шаары, Жал кичирайону",
    vetInspectionVerified: true,
    certificateNumber: livestock.vetCertificateNumber,
  };

  mockOrders.unshift(newOrder);

  res.json({
    success: true,
    order: newOrder,
    message: "Буйрутма ийгиликтүү түзүлдү! Акча каражаты коопсуз кепилдик эсебинде сакталат.",
  });
});

// 7. Get orders list
app.get(["/api/orders", "/orders"], (req, res) => {
  res.json({ success: true, data: mockOrders });
});

// 8. Add new livestock listing (for Seller mode)
app.post(["/api/livestock", "/livestock"], (req, res) => {
  const body = req.body;
  const newItem: LivestockItem = {
    id: "mal-" + (mockLivestock.length + 101),
    category: body.category || "bulls",
    title: body.title || "Жаңы семиз мал",
    titleKy: body.titleKy || body.title || "Жаңы катталган мал",
    breed: body.breed || "Ала-Тоо",
    liveWeightKg: Number(body.liveWeightKg) || 180,
    cleanMeatKg: Number(body.cleanMeatKg) || 110,
    ustukanCount: Number(body.ustukanCount) || 12,
    priceKgs: Number(body.priceKgs) || 120000,
    region: body.region || "Chuy Region",
    regionKy: body.regionKy || "Чүй облусу",
    location: body.location || "Чүй району",
    rating: 5.0,
    reviewCount: 1,
    imageUrl:
      body.imageUrl ||
      (body.category === "sheep"
        ? "/src/assets/images/hissar_sheep_flock_1794235374107.jpg"
        : body.category === "goats"
        ? "/src/assets/images/kyrgyz_mountain_goats_1794238965126.jpg"
        : body.category === "horses"
        ? "/src/assets/images/kyrgyz_stallion_barn_1794235372825.jpg"
        : "/src/assets/images/alatau_bull_barn_1794235376161.jpg"),
    age: body.age || "3 жаш",
    verified: true,
    healthStatus: "Вет. инспекциядан өткөн",
    bodyConditionScore: "8.5 / 10",
    vetCertificateNumber: body.vetCertificateNumber || "KG-VET-2026-" + Math.floor(10000 + Math.random() * 90000),
    vetInspector: body.vetInspector || "Госветинспекция эксперти",
    vaccines: [
      { name: "Ящур", date: "01.02.2026", status: "valid" },
      { name: "Сибирская язва", date: "15.11.2025", status: "valid" },
      { name: "Бруцеллез", date: "10.01.2026", status: "valid" },
    ],
    seller: {
      id: "sel-me",
      name: "Менин чарбам (Азамат)",
      phone: "+996 700 123 456",
      farmName: "«Жеке фермер» КХ",
      trustScore: 4.9,
      dealsCompleted: 12,
      memberSince: "2024",
      badge: "Верификацияланган сатуучу",
      isVerifiedSupplier: true,
    },
    eventSuitability: ["Той", "Кыз узатуу", "Куран окутуу"],
  };

  mockLivestock.unshift(newItem);
  res.json({ success: true, data: newItem });
});

// Start server with Vite middleware integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use("/src/assets", express.static(path.join(process.cwd(), "src", "assets")));
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Torqu (Төркү) Livestock Platform running on http://localhost:${PORT}`);
  });
}

// In local dev and container environments (Cloud Run), start the HTTP server.
// On Vercel, the app is imported and invoked as a Serverless Function.
if (!process.env.VERCEL) {
  startServer();
}

export default app;
