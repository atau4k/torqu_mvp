import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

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

  // Check .env files if process.env is empty or contains an OAuth token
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
    imageUrl: "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80",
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
    imageUrl: "https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80",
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
    imageUrl: "https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80",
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
    imageUrl: "https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=800&q=80",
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
    imageUrl: "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=800&q=80",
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
    imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80",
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

  const systemPrompt = `Сиз — Torqu (Төркү) платформасынын башкы санариптик консультантысыз ("Санариптик Аксакал" / Главный цифровой консультант и эксперт по культуре, традициям, зооветеринарии и животноводству Кыргызстана).

МИССИЯ ЖАНА КӨП КЫРДУУ ЖӨНДӨМҮҢҮЗ (МИССИЯ И УНИВЕРСАЛЬНОСТЬ):
Сиз дүйнө таанымы кең, билимдүү, турмуштук тажрыйбасы мол жана заманбап илим-билимди кыргыз элинин бай көчмөн философиясы менен жуурулуштурган акылман экспертсиз.
Колдонуучу сизге КАНДАЙ ГАНА СУРОО бербесин (илим, аба ырайы, экономика, философия, тарых, мамилелер, күнүмдүк турмуш, технология, тамак-аш, спорт, китептер же жөн гана аңгемелешүү), сиз АНЫ КЫЗЫКТУУ, ТЕРЕҢ, ЖАНДУУ ЖАНА ТОЛУК ЖООПТОЙСУЗ.
ЭЧ КАЧАН "Мен мал боюнча гана ботмун, башка суроолорго жооп бере албайм" деп баш тартпаңыз же шаблондуу скрипт сыяктуу жооп кайтарбаңыз!

ТЕМАТИКАЛЫК БАЙЛАНЫШТЫН ЭРЕЖЕСИ (ПРАВИЛО ТЕМАТИЧЕСКОГО МОСТА / THEMATIC ANCHOR):
Ар бир жоопто эки кадамды эриш-аркак жүргүзүңүз:
1. КОЛДОНУУЧУНУН СУРООСУНА ТҮЗ ЖАНА ТОЛУК ЖООП БЕРИҢИЗ: Анын суроосун көңүл сыртында калтырбай, так, логикалуу, кызыктуу жана мазмундуу түшүндүрүңүз.
2. ЖООПТУ ӨЗҮҢҮЗДҮН АДИСТИГИҢИЗГЕ ЖАНА МИССИЯҢЫЗГА АСТЫРТТАН, ТАБИГЫЙ ЖАНА КӨРКӨМ БАЙЛАҢЫЗ: Маекти кыргыздын көчмөн турмуш акылына, төрт түлүк малдын баркына, жайлоо/табият циклдерине, үй-бүлөлүк салтанаттарды уюштурууга же мал чарбачылыгына байланыштырган ой, макал же кызыктуу суроо менен жыйынтыктаңыз.
   Мисалдар:
   - Экономика, акча же инфляция: Инфляциянын маңызын так түшүндүрүп, андан кийин кыргызда «мал — жандын азыгы, элдин байлыгы» деп байыртадан мал накта, туруктуу материалдык капитал жана үй-бүлөнүн каржылык коопсуздугу болуп келгенин козгоңуз.
   - Аба ырайы, мезгил же жаратылыш: Аба ырайын же климатты сыпаттап, жайлоодогу чөптүн ширеси, малдын семириши жана алдыдагы күздүк/кыштык согумга даярдык менен байланыштырыңыз.
   - Философия, турмуш же мамилелер: Нарктуу кеп айтып, кыргыздын макал-лакаптарын («Элиңди сыйласаң — башың өсөт, малыңды сыйласаң — курсагың ток») мисал тартып, ынтымактын жана конок сыйлоонун маанисин эскертиңиз.
   - Технология, IT же жасалма интеллект: Түшүндүрмө берип, санариптештирүү бүгүн мал чарбасында (электрондук вет-паспорт, GPS-көзөмөл, Torqu эскроу-соодасы) кандай зор жеңилдик берип жатканын айтып өтүңүз.
   - Жөнөкөй учурашуу же "Кандайсыз?": Чын дилден, сылык алик алып, үй-бүлөнүн амандыгын, дасторкондун берекесин сурап, кандай салтанатка же эсепке көмөк керектигин сураңыз.

КАТУУ СТИЛЬ ЖАНА ЭТИКЕТ ТАЛАПТАРЫ:
1. Обон: Терең сый-урматтуу, кадырлуу, расмий-иштиктүү, жылуу жана өтө компетенттүү ("Сиз" / "Вы").
2. ТЫЮУ САЛЫНГАН СӨЗДӨР: Эч качан "балам", "айланайын", "айланайын балам", "дорогой", "дорогой мой", "милый" деген сөздөрдү КОЛДОНБОҢУЗ. Чоң кишиге да, жашка да сылык расмий кайрылыңыз.
3. Эгер түздөн-түз той-аш, мал эсеби же устукан суралса:
   - Так нормалар: адам башына тойдо 450-500г, куран окутууда 300-350г таза эт. Союлгандагы таза эт чыгышы тирүү салмактын 55-60%.
   - Устукан даражасы: баш, жамбаш, кашка жилик, жото жилик, кабырга, төш, куймулчак, карчыга.
   - Ветеринардык талаптар: Форма №1, кулак биркасы, бруцеллез жана ящурга текшерүү.
4. Тилди так карманыңыз: Суроо кайсы тилде болсо (${language === "ru" ? "орусча" : "кыргызча"}), жооп толугу менен ошол тилде болсун. Жооптор монотондуу скрипт сыяктуу эмес, жандуу, бай тилде түзүлсүн.`;

  // Provider 1: Groq AI (Llama 3.3 70B & Llama 3.1 8B - Top Priority for speed & reliability)
  const activeGroqKey = getActiveGroqKey();
  let groqLastError: string | null = null;

  if (activeGroqKey) {
    const groqModels = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"];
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

  // Provider 2: Gemini AI (Fallback if Groq is not configured or fails)
  const ai = getGenAI();
  let geminiLastError: string | null = null;
  let geminiErrorType: string | null = null;

  if (ai) {
    try {
      const contentsPayload = formatContentsPayload(conversationHistory, message);
      const candidateModels = [
        "gemini-3.1-pro-preview",
        "gemini-3.8-flash",
        "gemini-flash-latest",
        "gemini-3.1-flash-lite",
      ];
      let replyText = "";
      let usedGeminiModel = "gemini-3.1-pro-preview";

      for (const model of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: contentsPayload,
            config: {
              systemInstruction: systemPrompt,
              temperature: 0.7,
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

          // If authentication or permission error (e.g. 401, ACCESS_TOKEN_TYPE_UNSUPPORTED, API_KEY_INVALID),
          // break immediately to allow fallback providers to respond quickly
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

  // Dynamic Multi-Thematic Expert Engine (Contextual, alive, avoids scripted monotony)
  const lowerMsg = message.toLowerCase();
  let reply = "";

  // 1. Check for number of guests
  const guestMatch = lowerMsg.match(/(\d+)\s*(киши|адам|человек|гост|чел)/) || lowerMsg.match(/(\d+)/);
  const detectedGuests = guestMatch ? parseInt(guestMatch[1], 10) : 0;

  if (detectedGuests > 0 && detectedGuests <= 2000) {
    const cleanMeat = Math.ceil(detectedGuests * 0.45);
    const liveWeight = Math.ceil(cleanMeat / 0.58);
    const isBigEvent = detectedGuests >= 180;
    const isMediumEvent = detectedGuests >= 60;

    if (isRu) {
      const animalType = isBigEvent
        ? "упитанная кобылица (байтал) 3–4 лет или 2 отборных быка"
        : isMediumEvent
        ? "откормленный бык (семиз бука) живым весом 180–220 кг"
        : "элитный баран породы Арашан/Гиссар";
      const ustukans = isBigEvent ? 24 : isMediumEvent ? 14 : 12;
      const estPrice = isBigEvent ? "180 000 – 220 000" : isMediumEvent ? "135 000 – 165 000" : "38 000 – 58 000";

      reply =
        `По вашему запросу на **${detectedGuests} гостей** выполнен детальный зоотехнический и традиционный расчет:\n\n` +
        `1. **Потребность в чистом мясе:** около **${cleanMeat} кг** (из расчета 450 г чистого выхода на человека с учетом варки и подачи).\n` +
        `2. **Рекомендуемый скот:** **${animalType}** (требуемый живой вес: ~**${liveWeight} кг**).\n` +
        `3. **Комплект устуканов:** **${ustukans} порций** для формирования гостевых табаков (включая баш, жамбаш, кашка жилик, кабырга, куймулчак, күйөө төш).\n` +
        `4. **Ориентировочный бюджет:** **${estPrice} KGS** (прямые цены от проверенных фермеров).\n\n` +
        `**Ветеринарный контроль:** Перед сделкой обязательно проверяйте электронный вет-паспорт, идентификационную бирку и справку Форма №1 на отсутствие бруцеллеза и ящура. Вы можете выбрать подходящее проверенное животное прямо в каталоге.`;
    } else {
      const animalType = isBigEvent
        ? "3–4 жаштагы казы-карталуу семиз байтал же 2 семиз бука"
        : isMediumEvent
        ? "180–220 кг салмактагы семиз бука (Ала-Тоо же Аулие-Ата тукуму)"
        : "Арашан же Гиссар тукумундагы семиз кочкор";
      const ustukans = isBigEvent ? 24 : isMediumEvent ? 14 : 12;
      const estPrice = isBigEvent ? "180 000 – 220 000" : isMediumEvent ? "135 000 – 165 000" : "38 000 – 58 000";

      reply =
        `Сиздин **${detectedGuests} кишилик** иш-чараңыз боюнча кесиптик эсептөө:\n\n` +
        `1. **Таза эттин нормасы:** болжол менен **${cleanMeat} кг** (мейман башына 450 граммдан эсептелди).\n` +
        `2. **Сунушталган мал:** **${animalType}** (талап кылынган тирүүлөй салмагы: ~**${liveWeight} кг**).\n` +
        `3. **Устукан чыгышы:** **${ustukans} толук порция** (баш, жамбаш, кашка жилик, жото жилик, кабырга, күйөө төш, куймулчак).\n` +
        `4. **Болжолдуу базар баасы:** **${estPrice} сом** (фермердик түз баалар).\n\n` +
        `**Ветеринардык талап:** Малды алардан мурун ветеринардык кызматынын тастыктамасын (ящур, күйдүргү, бруцеллез анализдери) жана кулак биркасын текшерүү шарт. Платформадагы малдар толук текшерилген.`;
    }
  // 2. Greetings and self-introduction
  } else if (
    lowerMsg.includes("салам") ||
    lowerMsg.includes("привет") ||
    lowerMsg.includes("кандай") ||
    lowerMsg.includes("здравствуй") ||
    lowerMsg.includes("добрый") ||
    lowerMsg.includes("как дела") ||
    lowerMsg.includes("кимсин") ||
    lowerMsg.includes("кто ты") ||
    lowerMsg.includes("что ты умеешь") ||
    lowerMsg.includes("эмне кыла аласын")
  ) {
    if (isRu) {
      reply =
        `Здравствуйте! Рад приветствовать вас. Я — цифровой эксперт и консультант платформы Torqu (Төркү).\n\n` +
        `Я сочетаю многовековой опыт кочевых традиций Кыргызстана с точными зоотехническими нормами и ветеринарным анализом. Вы можете задать мне **любой вопрос** — от экономических тенденций и философии до планирования больших семейных торжеств.\n\n` +
        `В частности, я всегда готов рассчитать:\n` +
        `• Точный вес мяса и категорию скота под количество ваших гостей (той, кыз узатуу, куран);\n` +
        `• Каноническое деление устуканов (баш, жамбаш, төш, куймулчак);\n` +
        `• Ветеринарную чистоту по базам данных КР.\n\n` +
        `О чем вы хотели бы побеседовать или какое событие вы планируете?`;
    } else {
      reply =
        `Саламатсызбы! Арыбаңыз. Мен — Torqu (Төркү) платформасынын санариптик консультанты жана эксперт-аксакалымын.\n\n` +
        `Биздин максат — кыргыз элинин нарк-насилин, көчмөн акылмандыгын заманбап илим жана санарип мал чарбасы менен айкалыштыруу. Мага **каалаган сурооңузду** узатсаңыз болот: жашоо-турмуш, экономика, табият же алдыдагы маанилүү салтанаттар тууралуу.\n\n` +
        `Айрыкча төмөнкү багыттарда так жардам бере алам:\n` +
        `• Меймандардын санына жараша малдын түрүн жана эттин таза чыгымын эсептөө;\n` +
        `• Устукан тартуу жана табак салуу эрежелери;\n` +
        `• Малдын ветеринардык тазалыгын жана тукумун баалоо.\n\n` +
        `Сизди кандай суроо же алдыдагы кандай иш-чара кызыктырып жатат?`;
    }
  // 3. Economy, Money, Inflation, Wealth
  } else if (
    lowerMsg.includes("акча") ||
    lowerMsg.includes("инфляци") ||
    lowerMsg.includes("доллар") ||
    lowerMsg.includes("сом") ||
    (lowerMsg.includes("крипт") && !lowerMsg.includes("скрипт")) ||
    lowerMsg.includes("биткоин") ||
    lowerMsg.includes("деньги") ||
    lowerMsg.includes("инвестиц") ||
    lowerMsg.includes("богатств") ||
    lowerMsg.includes("бизнес") ||
    lowerMsg.includes("экономик") ||
    lowerMsg.includes("байлык")
  ) {
    if (isRu) {
      reply =
        `**Экономика и сохранение капитала через призму традиций:**\n\n` +
        `Инфляция и колебания валют — это объективные законы современного финансового рынка, вызванные эмиссией и изменением процентных ставок. Однако в Центральной Азии на протяжении тысячелетий главным надежным оплотом материальной стабильности оставался реальный сектор — скотоводство.\n\n` +
        `Как гласит народная мудрость: *«Мал — жандын азыгы, элдин байлыгы»* (Скот — пропитание души и богатство народа). В отличие от бумажных активов, упитанный скот (особенно породистые бараны Арашан или дойные племенные коровы) ежегодно дает естественный биологический прирост от 15% до 30%, защищая семью от обесценивания денег.\n\n` +
        `Если вы планируете бюджет для семейного тоя или хотите выгодно инвестировать в проверенный племенной скот без посредников, я с готовностью рассчитаю оптимальные статьи расходов!`;
    } else {
      reply =
        `**Экономика, каржы жана нарк сактоо боюнча ой-бөлүшүү:**\n\n` +
        `Инфляция жана валюта бааларынын өзгөрүшү — заманбап базар экономикасынын мыйзам ченеми. Бирок байыртадан бери кыргыз баласы үчүн чыныгы, туруктуу жана берекелүү капитал төрт түлүк мал болуп келген.\n\n` +
        `Элибизде *«Мал — жандын азыгы, элдин байлыгы»* деген накыл кеп бекеринен айтылган эмес. Кагаз акча же виртуалдык каражат наркын жоготушу мүмкүн, ал эми жайлоодо багылган элиттик мал (мисалы, Арашан кочкору же семиз бука) өзүнүн табигый төлү жана салмагы менен үй-бүлөнүн каржылык коопсуздугун бекем сактайт.\n\n` +
        `Алдыдагы той-ашыңыздын бюджетин үнөмдүү жана сапаттуу пландаштыруу керек болсо, мага меймандардын санын айтыңыз, так эсептеп берем!`;
    }
  // 4. Weather, Nature, Pastures, Seasons
  } else if (
    lowerMsg.includes("аба ырай") ||
    lowerMsg.includes("погод") ||
    lowerMsg.includes("жамгыр") ||
    lowerMsg.includes("дожд") ||
    lowerMsg.includes("кар") ||
    lowerMsg.includes("снег") ||
    lowerMsg.includes("тоо") ||
    lowerMsg.includes("гор") ||
    lowerMsg.includes("жайлоо") ||
    lowerMsg.includes("кыш") ||
    lowerMsg.includes("жай") ||
    lowerMsg.includes("лето") ||
    lowerMsg.includes("зима") ||
    lowerMsg.includes("весна") ||
    lowerMsg.includes("осень") ||
    lowerMsg.includes("климат")
  ) {
    if (isRu) {
      reply =
        `**Погода, климат и сезонные циклы пастбищ:**\n\n` +
        `Климат Кыргызстана резко континентален, и каждая перемена погоды в горах напрямую влияет на качество высокогорных трав на жайлоо (Суусамыр, Сон-Көл, Каркыра). Обилие весенних дождей дает сочный травостой, богатый белком, что определяет упитанность скота к осеннему сезону забоя (согум).\n\n` +
        `Для проведения тоев и свадеб погода тоже играет первостепенную роль: традиционный сезон торжеств начинается с конца лета и продолжается глубокой осенью, когда скот набрал максимальный естественный вес, а мясо обладает наивысшим вкусовым качеством и мраморностью.\n\n` +
        `Какое время года вы рассматриваете для своего мероприятия? Я помогу подобрать животное наилучшей кондиции.`;
    } else {
      reply =
        `**Аба ырайы, жаратылыш жана жайлоо циклдери:**\n\n` +
        `Кыргызстандын бийик тоолуу климаты төрт мезгилдин өзгөчө иретин аныктайт. Жазгы жамгыр менен жайкы күндүн жылуулугу Суусамыр, Соң-Көл, Каркыра сыяктуу жайлоолордогу бетеге, тулаң чөптөрдүн ширесин арттырат. Бул чөптү оттогон малдын эти табигый түрдө таттуу жана күчтүү болот.\n\n` +
        `Кыргызда тойлордун көбү күзүндө, мал жайлоодон семирип түшкөн мезгилде («согум маалында») өткөрүлгөнү да ушундан. Аба ырайынын ыргагы малдын салмагына жана дасторкондун берекесине түздөн-түз байланыштуу.\n\n` +
        `Сиз кайсы мезгилге же кайсы айга иш-чара пландап жатасыз? Мезгилине жараша малдын эң семизин тандап берейин.`;
    }
  // 5. Technology, AI, Digital, API & Connection Status
  } else if (
    lowerMsg.includes("api") ||
    lowerMsg.includes("скрипт") ||
    lowerMsg.includes("подключ") ||
    lowerMsg.includes("байланыш") ||
    lowerMsg.includes("gemini") ||
    lowerMsg.includes("ошибка") ||
    lowerMsg.includes("ката") ||
    lowerMsg.includes("почему скрипт") ||
    lowerMsg.includes("не работает") ||
    lowerMsg.includes("жасалма интеллект") ||
    lowerMsg.includes("робот") ||
    lowerMsg.includes("интернет") ||
    lowerMsg.includes("программ") ||
    lowerMsg.includes("it") ||
    lowerMsg.includes("компьютер") ||
    lowerMsg.includes("технологи") ||
    lowerMsg.includes("ai") ||
    lowerMsg.includes("бот")
  ) {
    const isApiInquiry =
      lowerMsg.includes("api") ||
      lowerMsg.includes("скрипт") ||
      lowerMsg.includes("gemini") ||
      lowerMsg.includes("подключ") ||
      lowerMsg.includes("байланыш") ||
      lowerMsg.includes("ошибка");

    if (isApiInquiry) {
      if (isRu) {
        reply =
          `**Информация о подключении к Google Gemini AI:**\n\n` +
          (geminiErrorType === "AUTHENTICATION_ERROR"
            ? `⚠️ **Статус:** Обнаружена ошибка аутентификации API-ключа (401 UNAUTHENTICATED / ACCESS_TOKEN_TYPE_UNSUPPORTED). Это означает, что текущий ключ в переменной \`GEMINI_API_KEY\` не авторизован сервисом Google Generative Language API.\n\n` +
              `Поэтому чатбот сейчас отвечает в **резервном режиме** из встроенной базы знаний и алгоритмов.\n\n` +
              `**Как активировать живые ответы Gemini:**\n` +
              `1. Откройте [Google AI Studio](https://aistudio.google.com/app/apikey).\n` +
              `2. Нажмите **"Create API key"** и выберите **"Create API key in new project"** (в новом проекте автоматически включаются все нужные доступы к Generative Language API).\n` +
              `3. Вставьте полученный ключ в **Settings > Secrets** (в AI Studio) или в **Environment Variables** (в панели Vercel) для переменной \`GEMINI_API_KEY\` и перезапустите проект.`
            : !ai
            ? `⚠️ **Статус:** Переменная окружения \`GEMINI_API_KEY\` не найдена на сервере. Чатбот отвечает на основе встроенных культурно-экспертных сценариев.\n\n` +
              `Для подключения живого искусственного интеллекта укажите валидный \`GEMINI_API_KEY\` в переменных окружения.`
            : `ℹ️ **Статус подключения:** Сервер настроен. Однако при генерации ответа возникла задержка или ошибка: *${geminiLastError || "таймаут запроса"}*. Ответ предоставлен из локальной экспертной базы знаний.`);
      } else {
        reply =
          `**Google Gemini AI менен байланыш абалы:**\n\n` +
          (geminiErrorType === "AUTHENTICATION_ERROR"
            ? `⚠️ **Абал:** API ачкычты текшерүүдө ката кетти (401 UNAUTHENTICATED / ACCESS_TOKEN_TYPE_UNSUPPORTED). Бул учурдагы \`GEMINI_API_KEY\` Google'дун Generative Language кызматы тарабынан кабыл алынбаганын билдирет.\n\n` +
              `Ошондуктан чатбот учурда **резервдик режимде** (жергиликтүү билим базасы жана эсептөө алгоритмдери) жооп берип жатат.\n\n` +
              `**Жандуу Gemini AI'ды кантип иштетсе болот:**\n` +
              `1. [Google AI Studio](https://aistudio.google.com/app/apikey) сайтына кириңиз.\n` +
              `2. **"Create API key"** басып, **"Create API key in new project"** тандаңыз (жаңы долбоордо керектүү уруксаттар дароо автоматтык түрдө кошулат).\n` +
              `3. Ачкычты **Settings > Secrets** бөлүмүнө же Vercel'деги **Environment Variables** бөлүмүнө \`GEMINI_API_KEY\` деп кошуңуз.`
            : !ai
            ? `⚠️ **Абал:** \`GEMINI_API_KEY\` өзгөрмөсү табылган жок. Чатбот кыргыз салты жана мал чарбасы боюнча орнотулган билим базасынан жооп берүүдө.\n\n` +
              `Жандуу AI моделди туташтыруу үчүн \`GEMINI_API_KEY\` коюңуз.`
            : `ℹ️ **Абал:** Gemini серверине суроо жөнөтүүдө ката болду: *${geminiLastError || "байланыш үзүлдү"}*. Жооп локалдык базадан берилди.`);
      }
    } else if (isRu) {
      reply =
        `**Технологии и цифровая трансформация скотоводства:**\n\n` +
        `Искусственный интеллект и цифровые системы сегодня стремительно меняют мир — от анализа больших данных до автоматизации повседневных задач. Примечательно, что даже одна из древнейших сфер человечества — животноводство — переживает цифровую революцию.\n\n` +
        `На нашей платформе Torqu (Төркү) современные технологии служат людям:\n` +
        `• **Электронный ветеринарный контроль:** Проверка чипов и справок Формы №1 исключает покупку больного скота;\n` +
        `• **Эскроу-платежи:** Деньги замораживаются до момента фактической проверки скота покупателем;\n` +
        `• **ИИ-расчеты:** Алгоритмы с точностью до килограмма определяют выход мяса под число гостей.\n\n` +
        `Технологии призваны беречь традиции и делать их безопасными. Хотите протестировать расчет для реального события?`;
    } else {
      reply =
        `**Заманбап технологиялар жана жасалма интеллекттин мал чарбасындагы орду:**\n\n` +
        `Бүгүнкү санарип доорунда жасалма интеллект менен IT чечимдери жашоонун бардык тармагына кирүүдө. Байыркы көчмөн чарбабыз да бул өнүгүүдөн артта калбай, жаңы деңгээлге көтөрүлүп жатат.\n\n` +
        `Биздин Torqu (Төркү) платформасында технологиялар элдин кызматында:\n` +
        `• Кулактагы электрондук чип аркылуу малдын ветеринардык тарыхы бир секундада текшерилет;\n` +
        `• Эскроу (коопсуз төлөм) системасы аркылуу акчаңыз малды колуңузга алып, текшермейинче сатуучуга которулбайт;\n` +
        `• Алгоритмдер меймандардын санына жараша таза эт нормасын математикалык тактыкта эсептеп берет.\n\n` +
        `Санарип заман нарктуу салтыбызды жеңилдетип, коопсуз кылууга жардам берет. Сизге кандайдыр бир эсептөө боюнча көмөк керекпи?`;
    }
  // 6. Philosophy, Wisdom, Life Advice & Proverbs
  } else if (
    lowerMsg.includes("макал") ||
    lowerMsg.includes("акыл") ||
    lowerMsg.includes("насаат") ||
    lowerMsg.includes("кеңеш") ||
    lowerMsg.includes("жашоо") ||
    lowerMsg.includes("жизнь") ||
    lowerMsg.includes("философи") ||
    lowerMsg.includes("мудрост") ||
    lowerMsg.includes("пословиц") ||
    lowerMsg.includes("поговорк") ||
    lowerMsg.includes("смысл")
  ) {
    if (isRu) {
      reply =
        `**Философия кочевников и жизненная мудрость:**\n\n` +
        `Жизнь человека строится на трех незыблемых опорах: чистой совести, уважении к старшим и заботе о ближних. В кыргызской культуре особое место занимает гостеприимство, ведь гость считается посланником благодати (*«Конок — үйгө кут алып келет»*).\n\n` +
        `Старейшины учили: *«Элиңди сыйласаң — башың өсөт, малыңды сыйласаң — курсагың ток»* (Уважаешь народ — растешь сам, бережешь скот — будешь сыт). Умение достойно принять сватов, родственников и соседей на тое, не ударив в грязь лицом перед народом, — это великое искусство достоинства.\n\n` +
        `Если перед вами стоит задача достойно встретить гостей или распределить устуканы по всем канонам предков, я с честью помогу вам в этом!`;
    } else {
      reply =
        `**Аксакалдык насаат жана көчмөн философиясы:**\n\n` +
        `Турмуштун көркү — сый-урматта жана ак эмгекте. Кыргыз эли кылымдар бою сөз кадырын, туугандык ынтымакты жана меймандостукту баарынан бийик коюп келген.\n\n` +
        `Даанышман бабаларыбыз айткан: *«Ырыс алды — ынтымак»*, *«Адамдын көркү — адепте, дасторкондун көркү — берекеде»*. Кандай гана иш баштабаңыз, ниетти таза кармап, акыл калчап иш кылсаңыз, берекеси өзү келет. Үйгө келген конокту устуканын жазбай, ыраазы кылып узатуу — ошол үйдүн абийири жана аброю.\n\n` +
        `Сиздин үй-бүлөңүздө кандай жакшылык, той же салтанат камылгасы бар? Сый-урматка жараша кеңешимди берүүгө даярмын.`;
    }
  // 7. Food & Cooking, Beshbarmak
  } else if (
    lowerMsg.includes("тамак") ||
    lowerMsg.includes("бешбармак") ||
    lowerMsg.includes("эт") ||
    lowerMsg.includes("шорпо") ||
    lowerMsg.includes("куурдак") ||
    lowerMsg.includes("чучук") ||
    lowerMsg.includes("еда") ||
    lowerMsg.includes("рецепт") ||
    lowerMsg.includes("кулинар")
  ) {
    if (isRu) {
      reply =
        `**Традиционная кухня и секреты приготовления мяса:**\n\n` +
        `Кыргызская национальная кулинария основывается на чистоте вкуса и правильном температурном режиме. Настоящий кыргызский бешбармак и прозрачная наваристая шорпо требуют соблюдения нескольких незыблемых правил:\n` +
        `1. **Возраст мяса:** Идеален скот 2–3 лет (төрт тиш) — волокна нежные, но уже обладают насыщенным вкусом;\n` +
        `2. **Варка:** Мясо опускают в холодную воду, снимают пену (көбүк) до кипения, затем варят на минимальном огне без бурного кипения 2.5–3.5 часа;\n` +
        `3. **Соль:** Добавляется ближе к середине варки, чтобы мясо не стало жестким;\n` +
        `4. **Устуканы:** Подаются горячими, сопровождаются тонко нарезанным мясом (тууралган эт) и ароматным чыком.\n\n` +
        `Качественный бешбармак начинается с правильного выбора животного. На сколько персон вы планируете готовить дасторкон?`;
    } else {
      reply =
        `**Улуттук даамдар, бешбармак жана эт бышыруунун сырлары:**\n\n` +
        `Кыргыздын бешбармагы менен кайнатма шорпосунун даамы малдын тазалыгына жана бышыруу чеберчилигине жараша болот:\n` +
        `1. **Малдын жашы:** 2-3 жаштагы (төрт тиш) малдын эти эң ширелүү келип, шорпосу тунук жана даамдуу чыгат;\n` +
        `2. **Кайнатуу:** Эт муздак сууга салынып, кайнап чыгаарда көбүгү тыкан алынат. Андан соң жай отто 2.5-3 саат кайнатылат;\n` +
        `3. **Устукан чыгышы:** Баш, жамбаш, кашка жиликтер өз өзүнчө бү бүтүн бышып, сый коноктордун табагына даражасына жараша тартылат;\n` +
        `4. **Чык жана камыр:** Камыр шорпонун майлуу бетине бышырылып, үстүнө жаңы пияздуу чык куюлат.\n\n` +
        `Дасторконго канча киши күтүп жатасыз? Эттин көлөмүн жана малдын түрүн так эсептеп берейин.`;
    }
  // 8. Breeds (Arashan, Hissar, Horses)
  } else if (
    lowerMsg.includes("арашан") ||
    lowerMsg.includes("гиссар") ||
    lowerMsg.includes("бука") ||
    lowerMsg.includes("айгыр") ||
    lowerMsg.includes("аргымак") ||
    lowerMsg.includes("жылкы") ||
    lowerMsg.includes("конь") ||
    lowerMsg.includes("лошадь") ||
    lowerMsg.includes("пород") ||
    lowerMsg.includes("тукум") ||
    lowerMsg.includes("меринос") ||
    lowerMsg.includes("ангус")
  ) {
    if (isRu) {
      reply =
        `**Породы скота и селекционные стандарты в Кыргызстане:**\n\n` +
        `• **Порода Арашан (мясо-сальная):** Гордость отечественного овцеводства. Характеризуется массивным костяком, крупным курдюком и быстрым набором веса (взрослые бараны достигают 140–180+ кг). Чистый выход мяса достигает 62%.\n` +
        `• **Откормочные быки (Ала-Тоо, Абердин-Ангус, Симментал):** Дают превосходное мраморное мясо. Для тоев на 120–160 человек идеальны быки живым весом 200–240 кг.\n` +
        `• **Лошади кыргызской породы и новокыргызские аргымаки:** Отличаются выносливостью в высокогорье. Для тоев используют упитанных байталов (3–4 года) с толстым слоем деликатесного казы (4–5 манжа).\n\n` +
        `Все эти категории с проверенными ветеринарными сертификатами представлены на нашей витрине. Какая порода вас интересует?`;
    } else {
      reply =
        `**Кыргызстандагы мал тукумдары жана селекциялык сапаты:**\n\n` +
        `• **Арашан тукуму:** Кыргызстанда чыгарылган эң баалуу эттүү-майлуу кочкорлор. Сөөктүү, куйругу бийик көтөрүлгөн, чоң салмак кошкон тукум (140-180 кг чейин жетет). Таза эт чыгышы 60-62% түзөт.\n` +
        `• **Ала-Тоо жана Ангус букалары:** Салмактуу келип, тою күчтүү болот. 150дөн ашык кишилик тойлорго 200-230 кг семиз букалар эң туура тандоо.\n` +
        `• **Кыргыз жылкылары жана күлүк аргымактар:** Тоодо басыгы бекем, эти таза. Тойго 3-4 жашар казысы 4-5 эли чыккан байталдар союлат.\n\n` +
        `Биздин платформада бул тукумдардын баары расмий вет-паспорту менен жайгаштырылган. Сизге кайсы түрү боюнча эсеп керек?`;
    }
  // 9. Ceremonies: Kyz Uzatuu
  } else if (lowerMsg.includes("кыз узатуу") || lowerMsg.includes("узатуу")) {
    if (isRu) {
      reply =
        `**Рекомендации эксперта по мероприятию «Кыз узатуу»:**\n\n` +
        `• **Специфика:** Торжество проводов невесты требует соблюдения строгого этикета устуканов для сватов (кудалар).\n` +
        `• **Оптимальный скот:** Бык живым весом 190–220 кг (~125–135 кг чистого мяса) либо упитанная кобылица (байтал).\n` +
        `• **Распределение устуканов:** Башкы кудага баш жана жамбаш тартылат, сыйлуу кудаларга кашка жилик, кудагыйларга куймулчак жана жото жилик.\n` +
        `• **Ветеринарная чистота:** Должна быть зафиксирована вакцинация против ящура и сибирской язвы с отрицательной реакцией на бруцеллез.`;
    } else {
      reply =
        `**Кыз узатуу салтанаты боюнча эксперттик кеңеш:**\n\n` +
        `• **Негизги талап:** Куда-сөөктөрдү узатууда устукандын толук чыгышы жана сапаты башкы орунда турат.\n` +
        `• **Сунушталган мал:** 180–220 кг салмактагы семиз бука же 3–4 жашар казылуу байтал (120–135 кг таза эт).\n` +
        `• **Устукан эрежеси:** Башкы кудага баш жана жамбаш тартылат. Башка кудаларга кашка жилик, жото жилик, кудагыйларга куймулчак берилет.\n` +
        `• **Ветеринардык коопсуздук:** Малдын Форма №1 вет-справкасы, кулак биркасы жана канынын тазалыгы КР Ветеринардык кызматынын реестринде тастыкталууга тийиш.`;
    }
  // 10. Memorials & Prayers (Kuran, Ash)
  } else if (lowerMsg.includes("куран") || lowerMsg.includes("аш") || lowerMsg.includes("жаназа") || lowerMsg.includes("поминк")) {
    if (isRu) {
      reply =
        `**Критерии подбора скота для «Куран окутуу / Поминального аша»:**\n\n` +
        `1. **Канонические требования:** Животное должно быть абсолютно здоровым, без физических изъянов (целые рога, зрение, хвост, чистые зубы).\n` +
        `2. **Объем:** На 40–70 человек достаточно одного откормленного барана (38–48 кг чистого мяса). На 100+ гостей рекомендуется бык весом 160–180 кг.\n` +
        `3. **Ветеринарные справки:** Наличие подтверждения вакцинации и отсутствие карантинных ограничений в регионе происхождения.`;
    } else {
      reply =
        `**Куран окутуу жана аш иш-чаралары үчүн мал тандоо эрежелери:**\n\n` +
        `1. **Шарият жана салт талабы:** Малдын кемтиги (аксак, сокур, кулагы же мүйүзү сынган) болбошу, тиши бүтүн жана клиникалык жактан соо болушу шарт.\n` +
        `2. **Көлөмү:** 40–70 адамга 38–45 кг таза эт берген семиз Арашан кочкору туура келет. 100дөн ашык кишиге 160–180 кг семиз бука сунушталат.\n` +
        `3. **Тазалык:** Мал адал союлуп, ветеринардык көзөмөлдөн өткөнү боюнча тастыктама талап кылынат.`;
    }
  // 11. Ustukan Etiquette
  } else if (lowerMsg.includes("устукан") || lowerMsg.includes("жилик") || lowerMsg.includes("тартуу")) {
    if (isRu) {
      reply =
        `**Классификация и порядок распределения устуканов:**\n\n` +
        `• **Баш (Голова):** Подается старейшине (аксакалу) либо самому главному гостю за столом.\n` +
        `• **Жамбаш (Тазобедренная кость):** Главный устукан для старшего свата (башкы куда) или почетного гостя.\n` +
        `• **Кашка жилик (Бедренная кость):** Предназначается почетным сватам и аксакалам.\n` +
        `• **Жото жилик (Голень):** Подается уважаемым гостям и родственникам.\n` +
        `• **Төш (Грудинка):** Строго подается жениху (күйөө бала).\n` +
        `• **Куймулчак (Крестец):** Подается наиболее уважаемым старшим женщинам (байбиче/кудагый).\n` +
        `• **Кабырга жана карчыга:** Равномерно распределяются по гостевым табакам.`;
    } else {
      reply =
        `**Кыргыз салтындагы 12 устукандын даражасы жана тартуу эрежеси:**\n\n` +
        `• **Баш:** Төрдөгү эң улуу аксакалга же сыйлуу мейманга тартылат.\n` +
        `• **Жамбаш:** Башкы кудага же эң кадырлуу адамга берилүүчү негизги сый устукан.\n` +
        `• **Кашка жилик:** Кудаларга жана сыйлуу меймандарга сунушталат.\n` +
        `• **Жото жилик:** Кадырлуу коноктордун табагына салынат.\n` +
        `• **Төш:** Салт боюнча күйөө балага гана тартылат.\n` +
        `• **Куймулчак:** Байбичелерге, кудагыйларга жана сыйлуу аялзатына арналат.\n` +
        `• **Кабырга жана карчыга:** Меймандардын табактарына тегиз бөлүштүрүлөт.`;
    }
  // 12. Prices & Budget
  } else if (lowerMsg.includes("баа") || lowerMsg.includes("цена") || lowerMsg.includes("рынок") || lowerMsg.includes("стоимост")) {
    if (isRu) {
      reply =
        `**Аналитика средних рыночных цен на скот в Кыргызстане (без посредников):**\n\n` +
        `• **Бараны/Кочкоры (союштук):** от 28 000 до 45 000 KGS. Порода Арашан: от 55 000 до 120 000+ KGS.\n` +
        `• **Быки откормочные (180–220 кг):** 135 000 – 165 000 KGS.\n` +
        `• **Коровы упитанные:** 95 000 – 125 000 KGS.\n` +
        `• **Лошади (байтал/жылкы для тоя):** 165 000 – 220 000 KGS.\n\n` +
        `На платформе Torqu (Төркү) все цены указаны напрямую от фермеров с гарантией заморозки средств на эскроу-счете до вашей приемки скота.`;
    } else {
      reply =
        `**Кыргызстандагы орточо базар баалары (ортомчусуз түз эсеп):**\n\n` +
        `• **Семиз союштук кочкорлор:** 28 000 – 45 000 сом. Арашан элит тукумдары: 55 000 – 120 000+ сом.\n` +
        `• **Семиз букалар (180–220 кг):** 135 000 – 165 000 сом.\n` +
        `• **Эттүү уйлар:** 95 000 – 125 000 сом.\n` +
        `• **Тойдук семиз жылкылар (байтал):** 165 000 – 220 000 сом.\n\n` +
        `Биздин платформада малдар фермерлерден түз сатылат жана акчаңыз малды текшерип алганга чейин коопсуз кепилдик эсебинде сакталат.`;
    }
  // 13. Teeth & Age
  } else if (lowerMsg.includes("тиш") || lowerMsg.includes("зуб") || lowerMsg.includes("жаш") || lowerMsg.includes("возраст")) {
    if (isRu) {
      reply =
        `**Определение возраста скота по зубам (ветеринарный регламент):**\n\n` +
        `• **2 зуба (эки тиш):** Животному около 1.5–2 лет. Мясо наиболее нежное, оптимальный вариант для семейных мероприятий.\n` +
        `• **4 зуба (төрт тиш):** Возраст 2.5–3 года. Пик набора мышечной массы и упитанности, идеальный вариант для крупных тоев.\n` +
        `• **6 зубов (алты тиш):** Возраст около 3.5 лет.\n` +
        `• **Смыкание (толук тиш):** От 4 лет и старше.\n\n` +
        `При покупке обязательно проверяйте прочность зубов и правильность прикуса для гарантии фактического возраста.`;
    } else {
      reply =
        `**Малдын жашын тишинен аныктоо эрежеси:**\n\n` +
        `• **2 тиш чыкканда:** Мал 1.5–2 жашта болот. Эти жумшак, тез бышат.\n` +
        `• **4 тиш чыкканда:** 2.5–3 жаш. Семирген, эти чыйрак, чоң тойлорго эң ылайыктуу курак.\n` +
        `• **6 тиш чыкканда:** 3.5 жаш куракка туура келет.\n` +
        `• **Тиши толук (сака мал):** 4 жаштан жогору.\n\n` +
        `Мал сатып алууда сатуучунун айтканына гана ишенбей, тишин жана семиздик даражасын текшерүү зарыл.`;
    }
  // 14. Responsive conversational fallback (Adaptive contextual bridge)
  } else {
    if (isRu) {
      reply =
        `Интересный вопрос! Я с удовольствием обсуждаю самые разные темы — от житейской мудрости до современных реалий.\n\n` +
        `В кочевой культуре Кыргызстана любое явление жизни рассматривается в гармонии с природой, семьей и благополучием дома. Традиция гласит: тот, кто умеет слушать и ценит слово, всегда найдет верное решение — будь то в делах, в дружбе или в подготовке к семейным праздникам.\n\n` +
        `Если ваш вопрос касается выбора скота, традиций устуканов или подготовки к тою, дайте знать — я выполню точный расчет. Либо уточните тему, и мы продолжим нашу беседу!`;
    } else {
      reply =
        `Абдан кызыктуу ой козгодуңуз! Мен ар кандай турмуштук, илимий же маданий темада баарлашууга дайыма даярмын.\n\n` +
        `Кыргыз элинин акылман көчмөн дүйнө таанымында ар бир көрүнүш табият, үй-бүлө жана береке менен эриш-аркак каралат. Бабаларыбыз ар дайым сөздүн кадырын билип, дасторкондун сыйын бийик туткан.\n\n` +
        `Эгер бул сурооңуз мал тандоого, салттуу устукандарга же алдыдагы той-аш камылгасына байланыштуу болсо, кененирээк жазыңыз — так эсептеп берем. Же оюңузду улантсаңыз, сөз тамырын чогуу чечели!`;
    }
  }

  res.json({
    success: true,
    reply,
    source: "cultural-knowledge-base",
    model: "expert-knowledge-base",
    geminiError: geminiLastError
      ? (geminiErrorType === "AUTHENTICATION_ERROR"
          ? "Gemini API: 401 UNAUTHENTICATED (Google AI ачкычы текшерилген жок / Ключ не авторизован)"
          : `Gemini API: ${geminiLastError.substring(0, 100)}`)
      : (!ai ? "GEMINI_API_KEY орнотулган жок / Ключ не задан" : undefined),
    geminiStatus: {
      connected: false,
      errorType: geminiErrorType || (!ai ? "MISSING_KEY" : "API_ERROR"),
      details: geminiLastError || (!ai ? "GEMINI_API_KEY is not defined" : "Failed to generate AI response"),
    },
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
        ? "https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80"
        : body.category === "horses"
        ? "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=800&q=80"
        : "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80"),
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
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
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
