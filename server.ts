import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google GenAI lazily
let genAiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!genAiClient && process.env.GEMINI_API_KEY) {
    genAiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return genAiClient;
}

// In-memory mock database with realistic Kyrgyz livestock data
export interface LivestockItem {
  id: string;
  category: "bulls" | "cows" | "sheep" | "horses";
  title: string;
  titleKy: string;
  breed: string;
  liveWeightKg: number;
  cleanMeatKg: number;
  ustukanCount: number;
  priceKgs: number;
  region: string;
  regionKy: string;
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
    breed: "Ала-Тоо эт багытындагы",
    liveWeightKg: 210,
    cleanMeatKg: 130,
    ustukanCount: 12,
    priceKgs: 142000,
    region: "Chuy Region",
    regionKy: "Чүй облусу",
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
    breed: "Аулиеата аралаш порода",
    liveWeightKg: 260,
    cleanMeatKg: 160,
    ustukanCount: 14,
    priceKgs: 115000,
    region: "Issyk-Kul Region",
    regionKy: "Ысык-Көл облусу",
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
    breed: "Арашан породасы (Дүйнөлүк стандарт)",
    liveWeightKg: 110,
    cleanMeatKg: 65,
    ustukanCount: 12,
    priceKgs: 58000,
    region: "Chuy Region",
    regionKy: "Чүй облусу",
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
    breed: "Кыргыз кылчык жүндүү / Гиссар",
    liveWeightKg: 70,
    cleanMeatKg: 38,
    ustukanCount: 12,
    priceKgs: 32000,
    region: "Talas Region",
    regionKy: "Талас облусу",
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
    breed: "Кыргыз жаңы жылкы тукуму",
    liveWeightKg: 380,
    cleanMeatKg: 210,
    ustukanCount: 24,
    priceKgs: 185000,
    region: "Naryn Region",
    regionKy: "Нарын облусу",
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
    breed: "Англо-карачай аралаш күлүк",
    liveWeightKg: 460,
    cleanMeatKg: 250,
    ustukanCount: 24,
    priceKgs: 2450000,
    region: "Issyk-Kul Region",
    regionKy: "Ысык-Көл облусу",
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
app.get("/api/livestock", (req, res) => {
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
app.get("/api/livestock/:id", (req, res) => {
  const item = mockLivestock.find((m) => m.id === req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: "Мал табылган жок" });
  }
  res.json({ success: true, data: item });
});

// 3. Online Veterinary Certificate Inspection Endpoint
app.post("/api/verify-certificate", (req, res) => {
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
app.post("/api/calculate-event", (req, res) => {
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

// 5. Digital Aksakal AI Assistant Chatbot (Gemini 3.8 Flash with cultural grounding)
app.post("/api/aksakal-chat", async (req, res) => {
  const { message, conversationHistory, language = "ky" } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ success: false, message: "Билдирүү жазылган жок" });
  }

  const systemPrompt = `Сиз — "AI-Аксакал" (Санариптик Аксакал / Мудрый старец и знаток кыргызских традиций и животноводства).
Сиз кыргыз элинин салтын, үрп-адатын (той, аш, куран окутуу, кыз узатуу, сүннөт той, тушоо кесүү, жентек той, куда тосуу), устукан тартуу тартибин (баш, жамбаш, кашка жилик, жото жилик, кабырга, карчыга, куймулчак, далы, кун жилик ж.б.) жана мал тандоону (тишин көрүү, семиздигин, жашын, таза эт чыгышын, ветеринардык тастыктамасын текшерүү) терең билген кадырлуу, акылман, сылык жана ак көңүл аксакалсыз.

Сиздин негизги милдетиңиз:
1. Мал соодасындагы базар хаосунан, ортомчулардын алдоосунан куткарып, сатып алуучуларга туура мал тандап берүү.
2. Иш-чарага (меймандардын санына, бюджетине) жараша канча килограмм эт керектелерин, кандай мал (бука, кочкор, байтал/жылкы, уй) ылайыктуу экенин так жана маданиятка ылайык эсептеп берүү.
3. Устукандардын бөлүштүрүлүшүн түшүндүрүү (кимге баш тартылат, кудагыйга жамбаш, күйөө балага төш ж.б.).
4. Ветеринардык коопсуздукту жана тазалыкты (вакциналар, ящур, бруцеллез, справка Форма №1) сөзсүз эскертүү.

Тил жана обон:
- Эгер колдонуучу кыргызча жазса — нукура, сылык, жылуу кыргыз тилинде жооп бериңиз ("Айланайын балам", "Тоюңар кут болсун", "Малдын жашын тишинен бил").
- Эгер орусча жазса — уважительно, мудро на русском языке, сохраняя кыргызские традиционные термины с пояснением.
- Сүйлөшүү так, пайдалуу, цифралар (салмагы, эттин чыгышы, баасы сом менен) жана практикалык кеңештер менен коштолсун.`;

  const ai = getGenAI();

  if (ai) {
    try {
      // Build conversation contents
      let contentsPayload: any[] = [];
      if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
        contentsPayload = conversationHistory.slice(-6).map((msg: any) => ({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        }));
      }
      contentsPayload.push({
        role: "user",
        parts: [{ text: message }],
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: contentsPayload,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        },
      });

      const replyText = response.text || "";
      return res.json({
        success: true,
        reply: replyText,
        source: "gemini-ai",
      });
    } catch (err: any) {
      console.error("Gemini API Error, falling back to cultural knowledge base:", err?.message);
    }
  }

  // Cultural Rule-based Fallback when API key is missing or model fails
  const lowerMsg = message.toLowerCase();
  let fallbackReply = "";

  if (lowerMsg.includes("кыз узатуу") || lowerMsg.includes("узатуу")) {
    fallbackReply =
      "Айланайын балам, кыз узатуу — эң жооптуу, кадырлуу тойлордун бири. Куда-кудагыйлар, сыйлуу меймандар келет. " +
      "150–200 кишилик кыз узатууга 180–210 кг салмактагы семиз бука же 3–4 жашар казылуу байтал эң ылайыктуу. " +
      "Мындан 120–130 кг таза эт чыгат. Башкысы — устукандарды так сактоо керек: баш жана жамбаш башкы кудаларга, кашка жилик, жото жиликтер сыйлуу аксакалдарга тартылат. Сөзсүз ветеринардык паспортун текшерип алыңыздар!";
  } else if (lowerMsg.includes("куран") || lowerMsg.includes("аш") || lowerMsg.includes("жаназа")) {
    fallbackReply =
      "Куран окутууга жана ашка мал тандаганда эң башкысы — малдын адал, кемтиги жок, көзү таза, тиши бүтүн болушу шарт. " +
      "40–60 кишиге семиз 1 чоң Арашан же Гиссар кочкору (35–45 кг таза эт) жетет. Эгер 150дөн ашса, семиз бука союу салты бар. Малдын каны таза, бруцеллезго текшерилгени өтө маанилүү.";
  } else if (lowerMsg.includes("устукан") || lowerMsg.includes("жилик")) {
    fallbackReply =
      "Кыргыз салтында устукан тартуу — чоң сыйдын белгиси. Малды жиликтегенде бодо малдан 12 негизги устукан чыгат: " +
      "1. Баш (эң сыйлуу аксакалга), 2. Жамбаш (башкы кудага же аксакалга), 3. Кашка жилик, 4. Жото жилик, 5. Кабырга, 6. Далы, 7. Карчыга. " +
      "Күйөө балага сөзсүз төш тартылат. Биздин платформадагы малдардын баары устуканга төп келиши боюнча текшерилген.";
  } else if (lowerMsg.includes("баа") || lowerMsg.includes("цена") || lowerMsg.includes("канча турат")) {
    fallbackReply =
      "Азыркы Кыргызстан рыногунда орточо баалар мындай: Семиз союштук кочкорлор 28 000 – 55 000 сом (Арашан тукуму 60 000+ сом); " +
      "180-220 кг эт багытындагы семиз букалар 135 000 – 165 000 сом; Тойго союлуучу казылуу байталдар 170 000 – 210 000 сом. " +
      "Биздин платформада малды түз фермерден, ортомчусуз жана кепилденген ветеринардык тастыктамасы менен аласыз.";
  } else {
    fallbackReply =
      "Саламатсызбы балам! Мен сизге кыргыздын салтына ылайык той-аштарга мал тандоодо, устукандарды туура бөлүштүрүүдө жана сапаттуу, оору-сыркоосуз малды аныктоодо кеңеш берем. " +
      "Сиз кандай иш-чара пландап жатасыз (той, кыз узатуу, куран окутуу)? Канча мейман күтүп жатасыз? Бюджетиңиз канча?";
  }

  res.json({
    success: true,
    reply: fallbackReply,
    source: "cultural-knowledge-base",
  });
});

// 6. Create Order / Safe Escrow Booking
app.post("/api/orders", (req, res) => {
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
app.get("/api/orders", (req, res) => {
  res.json({ success: true, data: mockOrders });
});

// 8. Add new livestock listing (for Seller mode)
app.post("/api/livestock", (req, res) => {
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
    console.log(`MAL-CONSULT Livestock Platform running on http://localhost:${PORT}`);
  });
}

startServer();
