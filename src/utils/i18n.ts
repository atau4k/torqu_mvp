import { Language, Livestock } from "../types";

export const SLAUGHTER_FEE_KGS = 2500;
export const USTUKAN_FEE_KGS = 1500;

/**
 * Rough regional road distances (km) across Kyrgyzstan for "Ближе ко мне" sorting.
 */
const REGION_DISTANCES_KM: Record<string, Record<string, number>> = {
  chuy: { chuy: 28, talas: 295, naryn: 310, "issyk-kul": 255, osh: 620, "jalal-abad": 540, batken: 820 },
  "issyk-kul": { "issyk-kul": 35, chuy: 255, naryn: 290, talas: 520, osh: 850, "jalal-abad": 770, batken: 1050 },
  naryn: { naryn: 30, chuy: 310, "issyk-kul": 290, "jalal-abad": 410, osh: 520, talas: 590, batken: 730 },
  talas: { talas: 25, chuy: 295, "jalal-abad": 430, osh: 510, "issyk-kul": 520, naryn: 590, batken: 710 },
  osh: { osh: 22, "jalal-abad": 110, batken: 220, naryn: 520, talas: 510, chuy: 620, "issyk-kul": 850 },
  "jalal-abad": { "jalal-abad": 25, osh: 110, batken: 330, naryn: 410, talas: 430, chuy: 540, "issyk-kul": 770 },
  batken: { batken: 24, osh: 220, "jalal-abad": 330, naryn: 730, talas: 710, chuy: 820, "issyk-kul": 1050 },
};

export function normalizeRegionId(raw?: string): string {
  const s = (raw || "").toLowerCase();
  if (s.includes("иссык") || s.includes("ысык") || s.includes("issyk")) return "issyk-kul";
  if (s.includes("нарын") || s.includes("naryn")) return "naryn";
  if (s.includes("талас") || s.includes("talas")) return "talas";
  if (s.includes("ош") || s.includes("osh")) return "osh";
  if (s.includes("джалал") || s.includes("жалал") || s.includes("jalal")) return "jalal-abad";
  if (s.includes("баткен") || s.includes("batken")) return "batken";
  return "chuy";
}

export function getEstimatedDistanceKm(userRegion: string, item: Livestock): number {
  const uId = normalizeRegionId(userRegion);
  const iId = normalizeRegionId(`${item.region} ${item.regionRu || ""} ${item.location}`);
  const base = REGION_DISTANCES_KM[uId]?.[iId] ?? 180;
  // Use item-specific offset if same region so ordering is deterministic
  const offset = item.id === "live-1" ? 12 : item.id === "live-2" ? 0 : item.id === "live-3" ? 18 : 6;
  return base + offset;
}

export function getSpeciesLabel(category: string, lang: Language): string {
  const isKy = lang === "ky";
  switch (category) {
    case "sheep":
      return isKy ? "Кой / кочкор" : "Бараны / кочкорчики";
    case "horses":
      return isKy ? "Жылкы" : "Лошади";
    case "bulls":
    case "cows":
      return isKy ? "Бодо мал (бука)" : "КРС";
    case "goats":
      return isKy ? "Эчки" : "Козы";
    default:
      return isKy ? "Баары" : "Все виды";
  }
}

export function buildWhatsAppShareUrl(item: Livestock, lang: Language, distanceKm?: number): string {
  const title = lang === "ky" ? item.titleKy || item.title : item.titleRu || item.title;
  const tag = item.earTagNumber || item.vetCertificateNumber;
  const origin = typeof window !== "undefined" ? window.location.origin : "https://torqu.kg";
  const link = `${origin}/?lot=${encodeURIComponent(item.id)}`;
  const distLine = distanceKm ? (lang === "ky" ? `\nЖеткирүү аралыгы: ~${distanceKm} км` : `\nДоставка: ~${distanceKm} км`) : "";

  const msg =
    lang === "ky"
      ? `Torqu — текшерилген мал:\n*${title}* (${item.breed})\nБаасы: *${item.priceKgs.toLocaleString("ru-RU")} сом*\nСалмагы: ${item.liveWeightKg} кг · Жашы: ${item.age}\nБирка / ветпаспорт: ${tag}${distLine}\nШилтеме: ${link}`
      : `Torqu — проверенный скот:\n*${title}* (${item.breed})\nЦена: *${item.priceKgs.toLocaleString("ru-RU")} сом*\nВес: ${item.liveWeightKg} кг · Возраст: ${item.age}\nБирка / ветпаспорт: ${tag}${distLine}\nСсылка: ${link}`;

  return `https://wa.me/?text=${encodeURIComponent(msg)}`;
}

export function buildWhatsAppPreviewText(item: Livestock, lang: Language, distanceKm?: number): string {
  const title = lang === "ky" ? item.titleKy || item.title : item.titleRu || item.title;
  const tag = item.earTagNumber || item.vetCertificateNumber;
  const distPart = distanceKm ? ` · ~${distanceKm} км` : "";
  return lang === "ky"
    ? `${title} · ${item.priceKgs.toLocaleString("ru-RU")} с · ${item.liveWeightKg} кг · Бирка ${tag}${distPart}`
    : `${title} · ${item.priceKgs.toLocaleString("ru-RU")} с · ${item.liveWeightKg} кг · Бирка ${tag}${distPart}`;
}

export function getUI(lang: Language) {
  const ky = lang === "ky";
  return {
    langName: ky ? "Кыргызча" : "Русский",
    brandTagline: ky ? "Базарсыз мал соодасы" : "Скот без базара",
    greeting: ky ? "Саламатсызбы" : "Добрый день",
    allRegions: ky ? "Бардык облустар" : "Все области КР",
    searchPlaceholder: ky ? "Порода, түр, аймак..." : "Порода, вид, регион...",
    filters: ky ? "Чыпкалар" : "Фильтры",
    reset: ky ? "Тазалоо" : "Сбросить",
    allLots: ky ? "Баары" : "Все лоты",
    favorites: ky ? "Тандалган" : "Избранное",
    lotsCount: (n: number) => (ky ? `${n} лот` : `${n} ${n === 1 ? "лот" : n < 5 ? "лота" : "лотов"}`),
    back: ky ? "Артка" : "Назад",
    close: ky ? "Жабуу" : "Закрыть",
    verified: ky ? "Torqu текшерген" : "Проверено Torqu",
    report: ky ? "Отчёт" : "Отчёт",
    reportTitle: ky ? "Текшерүү отчёту" : "Отчёт о проверке",
    ageLabel: ky ? "ЖАШЫ" : "ВОЗРАСТ",
    weightLabel: ky ? "САЛМАГЫ" : "ВЕС",
    breedLabel: ky ? "ПОРОДА" : "ПОРОДА",
    earTagLabel: ky ? "БИРКА" : "БИРКА",
    deliveryLabel: ky ? "Жеткирүү" : "Доставка",
    perHead: ky ? "башына" : "за голову",
    withDelivery: ky ? "жеткирүү менен" : "с доставкой",
    totalWithDelivery: ky ? "Жеткирүү менен жалпы" : "Итого с доставкой",
    buy: ky ? "Сатып алуу" : "Оформить заказ",
    confirmOrder: ky ? "Буйрутманы ырастоо" : "Подтвердить заказ",
    shareWa: ky ? "WhatsApp аркылуу бөлүшүү" : "Поделиться в WhatsApp",
    copiedWa: ky ? "Шилтеме көчүрүлдү!" : "Текст и ссылка скопированы!",
    chatSeller: ky ? "Чат" : "Чат",
    callSeller: ky ? "Чалуу" : "Звонок",
    sortLabel: ky ? "Иреттөө:" : "Сортировка:",
    sortDefault: ky ? "Сунушталган" : "Рекомендуемые",
    sortCheaper: ky ? "Арзандары биринчи" : "Сначала дешевле",
    sortCloser: ky ? "Мага жакыны" : "Ближе ко мне",
    weightAll: ky ? "Баары" : "Любой вес",
    weightLight: ky ? "80 кг чейин" : "До 80 кг",
    weightMid: ky ? "80–300 кг" : "80–300 кг",
    weightHeavy: ky ? "300+ кг" : "300+ кг",
    priceAll: ky ? "Каалаган баа" : "Любая цена",
    priceLow: ky ? "15 000 чейин" : "До 15 000 с",
    priceMid: ky ? "150 000 чейин" : "До 150 000 с",
    kitToi: ky ? "Тойго" : "На той",
    kitKudai: ky ? "Кудай тамакка" : "Кудай тамак",
    kitBirthday: ky ? "Туулган күнгө" : "Туулган кун",
    navCatalog: ky ? "Каталог" : "Каталог",
    navOrders: ky ? "Буйрутмалар" : "Заказы",
    navChats: ky ? "Чаттар" : "Чаты",
    navProfile: ky ? "Профиль" : "Профиль",
    navHome: ky ? "Башкы" : "Главная",
    navLots: ky ? "Лоттор" : "Лоты",
    myOrders: ky ? "Менин буйрутмаларым" : "Мои заказы",
    ordersSub: ky ? "Корголгон келишимдер жана жеткирүү абалы" : "Защищённые сделки Torqu и статус приёмки",
    checkoutTitle: ky ? "Буйрутма берүү" : "Оформление заказа",
    checkoutSub: ky ? "Корголгон келишим (Escrow) · текшерилген мал" : "Безопасная сделка (Escrow) · проверенный лот",
    changeAddr: ky ? "Даректи өзгөртүү" : "Изменить адрес",
    saveAddr: ky ? "Сактоо" : "Сохранить",
    cancel: ky ? "Жокко чыгаруу" : "Отмена",
    addrLabel: ky ? "Жеткирүү дареги" : "Адрес доставки",
    pickupLabel: ky ? "Фермадан өз алдынча алуу (0 с)" : "Самовывоз с фермы (0 с)",
    deliveryTorquLabel: ky ? "Torqu жеткирүүсү (эшикке чейин)" : "Доставка Torqu до двери",
    slaughterOpt: ky ? "Союу (Халал касапкана)" : "Убой (халяль)",
    slaughterDesc: ky ? "Таза жууп, союу кызматы" : "Забой с соблюдением норм халяль",
    ustukanOpt: ky ? "Устуканга бөлүү (12 жилик)" : "Разделка на устуканы (12 жиликов)",
    ustukanDesc: ky ? "Салтка ылайык табактарга даярдоо" : "Аккуратная разделка для тоя / кудай тамак",
    cartBreakdown: ky ? "Себеттин эсеби" : "Разбивка корзины",
    rowLivestock: ky ? "Малдын баасы" : "Стоимость скота",
    rowSlaughter: ky ? "Союу кызматы" : "Услуга забоя (халяль)",
    rowUstukan: ky ? "Устуканга бөлүү" : "Разделка на устуканы",
    rowDelivery: ky ? "Жеткирүү" : "Доставка",
    rowTotal: ky ? "Жалпы төлөм" : "Итого к оплате",
    escrowTitle: ky ? "Коопсуз келишим кандай иштейт" : "Как работает «Безопасная сделка»",
    escrowExplain: ky
      ? "Каражат Torqu эсебинде тоңдурулат. Эгер малдын салмагы, жашы же биркасы дал келбесе, же башка мал келсе — кабыл алуудан баш тартасыз жана 100% акча кайтарылат."
      : "Деньги замораживаются на счёте Torqu. Если вес, возраст или бирка не совпадут — либо привезут не тот скот — вы отказываетесь при осмотре и получаете 100% возврат. Продавец получает оплату только после подтверждения приёмки.",
    statusScreenTitle: ky ? "Буйрутма кабыл алынды" : "Заказ оформлен",
    statusWaitingSeller: ky ? "Сатуучунун жообун күтүүдө" : "Ожидает ответа продавца",
    sellerReplyEta: ky ? "Адатта 15–20 мүнөттө жооп берет" : "Обычно отвечает за 15–20 минут",
    nextStepsTitle: ky ? "Кийинки кадамдар" : "Что будет дальше",
    goToOrders: ky ? "Буйрутмаларга өтүү" : "К моим заказам",
    backToCatalog: ky ? "Каталогго кайтуу" : "В каталог",
    loginTitle: ky ? "Платформага кирүү" : "Вход в платформу",
    loginSub: ky ? "Жеке кабинеттин түрүн тандап, телефон номериңизди жазыңыз." : "Выберите тип личного кабинета и укажите номер телефона для быстрого входа.",
    buyerRole: ky ? "Сатып алуучу" : "Покупатель",
    sellerRole: ky ? "Сатуучу (Фермер)" : "Продавец (Фермер)",
    getCodeBtn: ky ? "Код алуу жана кирүү" : "Получить код и войти",
    enterFarmerBtn: ky ? "Фермер кабинетине кирүү" : "Войти в кабинет фермера",
    imFarmerBtn: ky ? "Мен фермермин: мал саткым келет" : "Я фермер: хочу продавать скот на Torqu",
    imBuyerBtn: ky ? "Мен сатып алуучумун: каталогго өтүү" : "Я покупатель: перейти к выбору скота в каталоге",
    profileAccountBuyer: ky ? "САТЫП АЛУУЧУНУН АККАУНТУ" : "АККАУНТ ПОКУПАТЕЛЯ",
    profileAccountSeller: ky ? "САТУУЧУНУН АККАУНТУ" : "АККАУНТ ПРОДАВЦА",
    profileLangTitle: ky ? "Интерфейс тили" : "Язык интерфейса",
    profileLangSub: ky ? "Кыргызча же орусча тандаңыз" : "Переключите язык всего приложения",
  };
}
