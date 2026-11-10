import React, { useState, useRef, useEffect } from "react";
import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import {
  Livestock,
  OrderItem,
  UserProfile,
  UserRole,
  SellerChatThread,
  ChatMessage,
} from "../types";
import {
  TorquLogo,
  GeminiSparkIcon,
  PhotoPlaceholder,
  TORQU_IMAGES,
  getLivestockImage,
} from "./BrandAssets";
import { formatOrderDateRu } from "./OrdersView";
import { streamAksakalResponse } from "../utils/aksakalEngine";
import {
  LayoutGrid,
  Heart,
  Package,
  MessageCircle,
  User,
  Home,
  List,
  Plus,
  Search,
  MapPin,
  Check,
  Star,
  ShieldCheck,
  Truck,
  Phone,
  Send,
  FileText,
  Play,
  Clock,
  Calendar,
  CheckCircle2,
  RefreshCw,
  LogOut,
  X,
  SlidersHorizontal,
  ChevronRight,
  Sparkles,
} from "lucide-react";

interface DesktopNativeAppProps {
  livestockList: Livestock[];
  orders: OrderItem[];
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  userRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  userProfile: UserProfile | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  sellerThreads: SellerChatThread[];
  activeSellerThreadId: string | null;
  onSelectSellerThread: (id: string | null) => void;
  onSendSellerMessage: (threadId: string, text: string) => void;
  onBuyLivestock: (item: Livestock) => void;
  onOpenSellerChatFromLot: (item: Livestock) => void;
  onOpenRegistration: () => void;
  onOpenAddLivestock: () => void;
  onLogout: () => void;
}

const REGIONS = [
  { id: "all", ru: "Все области КР" },
  { id: "chuy", ru: "Чуйская область" },
  { id: "issyk-kul", ru: "Иссык-Куль" },
  { id: "naryn", ru: "Нарын" },
  { id: "talas", ru: "Талас" },
  { id: "osh", ru: "Ош" },
];

const SPECIES = [
  { id: "all", ru: "Все виды" },
  { id: "horses", ru: "Лошади" },
  { id: "bulls", ru: "КРС" },
  { id: "sheep", ru: "Овцы" },
  { id: "goats", ru: "Козы" },
];

const DESKTOP_FARMER_REQUESTS = [
  {
    id: "req-1",
    title: "Жеребец, 4 года",
    subtitle: "Покупатель из Бишкека",
    badgeText: "Новая",
    breed: "Кыргызская порода",
    weightKg: 420,
    age: "4 года",
    priceKgs: 185000,
    deliveryFeeKgs: 6500,
    reportNumber: "№ 1042",
    inspector: "А. Токтогулов",
    inspectionDate: "28.10.2026",
    buyerName: "Бакытбек Оморов",
    buyerPhone: "+996 700 451 210",
    deliveryAddress: "г. Бишкек, мкр Джал, 12",
    deliveryMethod: "Доставка",
    requestedDate: "3 ноя",
    comment:
      "Берём на большой той (150 гостей). Важно, чтобы ветпаспорт и бирка были при отправке.",
  },
  {
    id: "req-2",
    title: "Овцы, 12 голов",
    subtitle: "Инспектор выезжает 6 ноя",
    badgeText: "Проверка",
    breed: "Арашанская порода",
    weightKg: 65,
    age: "2 года",
    priceKgs: 117600,
    deliveryFeeKgs: 4500,
    reportNumber: "№ 1048",
    inspector: "А. Токтогулов",
    inspectionDate: "06.11.2026",
    buyerName: "Нурлан Садыков",
    buyerPhone: "+996 555 882 341",
    deliveryAddress: "г. Токмок, ул. Ибраимова, 45",
    deliveryMethod: "Доставка",
    requestedDate: "8 ноя",
    comment:
      "Заказ на 12 упитанных овец от 2 лет. Ожидаем выезд инспектора 6 ноября.",
  },
  {
    id: "req-3",
    title: "Бычок, 2 года",
    subtitle: "Готов к отгрузке",
    badgeText: "Готов",
    breed: "Ала-Тоо",
    weightKg: 360,
    age: "2 года",
    priceKgs: 142000,
    deliveryFeeKgs: 5500,
    reportNumber: "№ 1055",
    inspector: "Б. Касымов",
    inspectionDate: "27.10.2026",
    buyerName: "Эркинбек Мамытов",
    buyerPhone: "+996 772 910 304",
    deliveryAddress: "г. Бишкек, ж/м Арча-Бешик, ул. Садырбаева, 88",
    deliveryMethod: "Доставка",
    requestedDate: "4 ноя",
    comment:
      "Проверка пройдена, средства зарезервированы на гарантийном счёте. Готов к отгрузке.",
  },
];

export const DesktopNativeApp: React.FC<DesktopNativeAppProps> = ({
  livestockList,
  orders,
  favoriteIds,
  onToggleFavorite,
  userRole,
  onRoleChange,
  userProfile,
  activeTab,
  setActiveTab,
  sellerThreads,
  activeSellerThreadId,
  onSelectSellerThread,
  onSendSellerMessage,
  onBuyLivestock,
  onOpenSellerChatFromLot,
  onOpenRegistration,
  onOpenAddLivestock,
  onLogout,
}) => {
  // Desktop Catalog Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedSpecies, setSelectedSpecies] = useState("all");
  const [minWeight, setMinWeight] = useState(30);
  const [maxWeight, setMaxWeight] = useState(550);
  const [maxPrice, setMaxPrice] = useState(300000);
  const [onlyVerified, setOnlyVerified] = useState(true);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Desktop Selected Lot & Inspection Report state
  const [inspectedLot, setInspectedLot] = useState<Livestock | null>(null);
  const [lotSlideIndex, setLotSlideIndex] = useState(0);
  const [showVetReportTab, setShowVetReportTab] = useState(false);
  const [pdfSavedNotice, setPdfSavedNotice] = useState(false);

  // Desktop Orders selected order for right-hand tracking pane
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    orders[0]?.id || ""
  );
  const [confirmedOrderIds, setConfirmedOrderIds] = useState<string[]>([]);

  // Desktop Farmer Dashboard selected request
  const [selectedFarmerReqId, setSelectedFarmerReqId] = useState<string>("req-1");
  const [farmerReqStatuses, setFarmerReqStatuses] = useState<
    Record<string, string>
  >({});

  // Desktop Seller Chat draft
  const [sellerChatDraft, setSellerChatDraft] = useState("");

  // Docked Right-Hand AI-Аксакал Panel state
  const [isAksakalPanelOpen, setIsAksakalPanelOpen] = useState(true);
  const [aksakalMessages, setAksakalMessages] = useState<ChatMessage[]>(() => [
    {
      id: "d-init-1",
      sender: "user",
      text: "Планируем той. С чего начать?",
      timestamp: "14:20",
    },
    {
      id: "d-init-2",
      sender: "aksakal",
      text: "Скажите формат и число гостей. Подскажу вид скота, объём и стандарты по обычаям, а также помогу с распределением.",
      timestamp: "14:20",
      source: "gemini-ai",
    },
    {
      id: "d-init-3",
      sender: "user",
      text: "Той, 150 гостей",
      timestamp: "14:21",
    },
    {
      id: "d-init-plan",
      sender: "aksakal",
      text: "",
      timestamp: "14:21",
      source: "gemini-ai",
      structuredPlan: {
        title: "Той · 150 гостей",
        items: [
          { count: 1, name: "Конь", subtitle: "взрослый, проверенный" },
          { count: 6, name: "Овцы", subtitle: "упитанные, от 2 лет" },
        ],
      },
    },
  ]);
  const [aksakalInput, setAksakalInput] = useState("");
  const [isAksakalLoading, setIsAksakalLoading] = useState(false);
  const aksakalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    aksakalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aksakalMessages, isAksakalLoading]);

  const handleSendAksakal = async (customText?: string) => {
    const text = (customText || aksakalInput).trim();
    if (!text || isAksakalLoading) return;

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ChatMessage = {
      id: "d-usr-" + Date.now(),
      sender: "user",
      text,
      timestamp: nowTime,
    };

    const historySnapshot = aksakalMessages.filter((m) => m.text).slice(-6);
    setAksakalMessages((prev) => [...prev, userMsg]);
    if (!customText) setAksakalInput("");
    setIsAksakalLoading(true);

    const streamMsgId = "d-ak-" + Date.now();
    let added = false;

    try {
      await streamAksakalResponse({
        text,
        history: historySnapshot,
        onToken: (currentText) => {
          if (!added) {
            added = true;
            setIsAksakalLoading(false);
            setAksakalMessages((prev) => [
              ...prev,
              {
                id: streamMsgId,
                sender: "aksakal",
                text: currentText,
                timestamp: nowTime,
                source: "gemini-ai",
              },
            ]);
          } else {
            setAksakalMessages((prev) =>
              prev.map((m) =>
                m.id === streamMsgId ? { ...m, text: currentText } : m
              )
            );
          }
        },
      });
    } finally {
      setIsAksakalLoading(false);
    }
  };

  // Filtered Livestock
  const filteredLivestock = livestockList.filter((item) => {
    if (showFavoritesOnly && !favoriteIds.includes(item.id)) return false;

    if (selectedSpecies !== "all") {
      if (selectedSpecies === "bulls") {
        if (item.category !== "bulls" && item.category !== "cows") return false;
      } else if (item.category !== selectedSpecies) {
        return false;
      }
    }

    if (selectedRegion !== "all") {
      const regText = `${item.region} ${item.regionRu || ""} ${item.location}`.toLowerCase();
      if (selectedRegion === "chuy" && !regText.includes("чуй") && !regText.includes("chuy"))
        return false;
      if (
        selectedRegion === "issyk-kul" &&
        !regText.includes("иссык") &&
        !regText.includes("issyk")
      )
        return false;
      if (selectedRegion === "naryn" && !regText.includes("нарын") && !regText.includes("naryn"))
        return false;
      if (selectedRegion === "talas" && !regText.includes("талас") && !regText.includes("talas"))
        return false;
      if (selectedRegion === "osh" && !regText.includes("ош") && !regText.includes("osh"))
        return false;
    }

    if (item.liveWeightKg < minWeight || item.liveWeightKg > maxWeight)
      return false;
    if (item.priceKgs > maxPrice) return false;
    if (onlyVerified && !item.verified) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${item.title} ${item.titleRu || ""} ${item.breed} ${item.location} ${item.seller.farmName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  const unreadSellerCount = sellerThreads.reduce(
    (sum, t) => sum + t.unreadCount,
    0
  );

  const currentBuyerTab = ["orders", "chats", "profile"].includes(activeTab)
    ? activeTab
    : showFavoritesOnly
    ? "favorites"
    : "catalog";

  const currentFarmerTab = [
    "farmer_livestock",
    "farmer_orders",
    "profile",
  ].includes(activeTab)
    ? activeTab
    : "farmer_dashboard";

  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) || orders[0] || null;

  const activeThread =
    sellerThreads.find((t) => t.id === activeSellerThreadId) ||
    sellerThreads[0] ||
    null;

  const selectedFarmerRequest =
    DESKTOP_FARMER_REQUESTS.find((r) => r.id === selectedFarmerReqId) ||
    DESKTOP_FARMER_REQUESTS[0];

  return (
    <div className="hidden lg:flex h-screen w-full bg-[#fff5e4] text-[#280e12] overflow-hidden select-none">
      {/* ===================================================================
          1. LEFT NATIVE DESKTOP SIDEBAR (280px)
         =================================================================== */}
      <aside className="w-[280px] shrink-0 bg-white border-r border-[#f0dfd6] flex flex-col justify-between h-full px-5 py-6">
        <div className="space-y-6">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => {
                setShowFavoritesOnly(false);
                setActiveTab(
                  userRole === "buyer" ? "catalog" : "farmer_dashboard"
                );
              }}
              className="flex flex-col items-start cursor-pointer text-left"
            >
              <TorquLogo className="h-9" color="#661a21" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#91653d] mt-1">
                Скот без базара · КР
              </span>
            </button>

            <span className="px-2.5 py-1 rounded-full bg-[#f5e6e0] text-[#661a21] text-[10px] font-extrabold uppercase tracking-wider">
              Desktop
            </span>
          </div>

          {/* Account Role Switcher (Покупатель / Продавец) */}
          <div className="bg-[#f5e6e0] p-1 rounded-2xl grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => onRoleChange("buyer")}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                userRole === "buyer"
                  ? "bg-[#661a21] text-[#fff5e4] shadow-xs"
                  : "text-[#280e12]/75 hover:text-[#280e12]"
              }`}
            >
              Покупатель
            </button>
            <button
              type="button"
              onClick={() => onRoleChange("seller")}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                userRole === "seller"
                  ? "bg-[#661a21] text-[#fff5e4] shadow-xs"
                  : "text-[#280e12]/75 hover:text-[#280e12]"
              }`}
            >
              Фермер
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5" aria-label="Навигация рабочего стола">
            {userRole === "buyer" ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowFavoritesOnly(false);
                    setActiveTab("catalog");
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                    currentBuyerTab === "catalog"
                      ? "bg-[#661a21] text-[#fff5e4] shadow-sm"
                      : "text-[#280e12] hover:bg-[#f5e6e0]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <LayoutGrid className="w-4 h-4" />
                    <span>Каталог скота</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] tabular-nums ${
                      currentBuyerTab === "catalog"
                        ? "bg-[#fff5e4]/20 text-[#fff5e4]"
                        : "bg-[#f5e6e0] text-[#661a21]"
                    }`}
                  >
                    {livestockList.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowFavoritesOnly(true);
                    setActiveTab("catalog");
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                    currentBuyerTab === "favorites"
                      ? "bg-[#661a21] text-[#fff5e4] shadow-sm"
                      : "text-[#280e12] hover:bg-[#f5e6e0]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Heart className="w-4 h-4" />
                    <span>Избранные лоты</span>
                  </span>
                  {favoriteIds.length > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] tabular-nums ${
                        currentBuyerTab === "favorites"
                          ? "bg-[#fff5e4]/20 text-[#fff5e4]"
                          : "bg-[#f5e6e0] text-[#661a21]"
                      }`}
                    >
                      {favoriteIds.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                    currentBuyerTab === "orders"
                      ? "bg-[#661a21] text-[#fff5e4] shadow-sm"
                      : "text-[#280e12] hover:bg-[#f5e6e0]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Package className="w-4 h-4" />
                    <span>Мои заказы и доставка</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] tabular-nums ${
                      currentBuyerTab === "orders"
                        ? "bg-[#fff5e4]/20 text-[#fff5e4]"
                        : "bg-[#f5e6e0] text-[#661a21]"
                    }`}
                  >
                    {orders.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("chats")}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                    currentBuyerTab === "chats"
                      ? "bg-[#661a21] text-[#fff5e4] shadow-sm"
                      : "text-[#280e12] hover:bg-[#f5e6e0]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <MessageCircle className="w-4 h-4" />
                    <span>Чаты с продавцами</span>
                  </span>
                  {unreadSellerCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#a13949] text-white text-[10px] font-extrabold tabular-nums">
                      {unreadSellerCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("profile")}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                    currentBuyerTab === "profile"
                      ? "bg-[#661a21] text-[#fff5e4] shadow-sm"
                      : "text-[#280e12] hover:bg-[#f5e6e0]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <User className="w-4 h-4" />
                    <span>Профиль покупателя</span>
                  </span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab("farmer_dashboard")}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                    currentFarmerTab === "farmer_dashboard"
                      ? "bg-[#661a21] text-[#fff5e4] shadow-sm"
                      : "text-[#280e12] hover:bg-[#f5e6e0]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Home className="w-4 h-4" />
                    <span>Кабинет фермера</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] tabular-nums ${
                      currentFarmerTab === "farmer_dashboard"
                        ? "bg-[#fff5e4]/20 text-[#fff5e4]"
                        : "bg-[#f5e6e0] text-[#661a21]"
                    }`}
                  >
                    3 заявки
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("farmer_livestock")}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                    currentFarmerTab === "farmer_livestock"
                      ? "bg-[#661a21] text-[#fff5e4] shadow-sm"
                      : "text-[#280e12] hover:bg-[#f5e6e0]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <List className="w-4 h-4" />
                    <span>Мои лоты</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] tabular-nums ${
                      currentFarmerTab === "farmer_livestock"
                        ? "bg-[#fff5e4]/20 text-[#fff5e4]"
                        : "bg-[#f5e6e0] text-[#661a21]"
                    }`}
                  >
                    {livestockList.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("farmer_orders")}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                    currentFarmerTab === "farmer_orders"
                      ? "bg-[#661a21] text-[#fff5e4] shadow-sm"
                      : "text-[#280e12] hover:bg-[#f5e6e0]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Package className="w-4 h-4" />
                    <span>Входящие заказы</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] tabular-nums ${
                      currentFarmerTab === "farmer_orders"
                        ? "bg-[#fff5e4]/20 text-[#fff5e4]"
                        : "bg-[#f5e6e0] text-[#661a21]"
                    }`}
                  >
                    {orders.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("profile")}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                    currentFarmerTab === "profile"
                      ? "bg-[#661a21] text-[#fff5e4] shadow-sm"
                      : "text-[#280e12] hover:bg-[#f5e6e0]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <User className="w-4 h-4" />
                    <span>Профиль фермы</span>
                  </span>
                </button>
              </>
            )}
          </nav>

          {/* AI-Aksakal Quick Launch Card in Sidebar */}
          <div className="bg-gradient-to-br from-[#661a21] to-[#280e12] text-[#fff5e4] rounded-[24px] p-4 space-y-2.5 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <PhotoPlaceholder
                  src={TORQU_IMAGES.aksakalAvatar}
                  alt="AI-Аксакал"
                  rounded="rounded-full"
                  className="w-9 h-9 shrink-0"
                />
                <div>
                  <div className="text-xs font-extrabold text-[#fff5e4]">
                    AI-Аксакал
                  </div>
                  <div className="text-[10px] text-[#caa77b]">
                    строго по обычаям
                  </div>
                </div>
              </div>
              <GeminiSparkIcon className="w-5 h-5 text-[#caa77b]" />
            </div>

            <p className="text-[11px] text-[#fff5e4]/85 leading-relaxed">
              Расчёт скота, чистого мяса и устуканов по табакам на той, кыз узатуу и куран окутуу.
            </p>

            <button
              type="button"
              onClick={() => setIsAksakalPanelOpen((v) => !v)}
              className="w-full py-2 px-3 rounded-xl bg-[#fff5e4] hover:bg-[#caa77b] text-[#280e12] font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#661a21]" />
              <span>
                {isAksakalPanelOpen
                  ? "Скрыть панель Аксакала"
                  : "Открыть панель Аксакала"}
              </span>
            </button>
          </div>
        </div>

        {/* Bottom User Profile Summary */}
        <div className="bg-[#f5e6e0] rounded-[22px] p-3.5 space-y-2.5">
          <div className="flex items-center gap-3">
            <PhotoPlaceholder
              src={TORQU_IMAGES.aksakalAvatar}
              alt="Профиль"
              rounded="rounded-full"
              className="w-10 h-10 shrink-0"
            />
            <div className="min-w-0 flex-1 text-left">
              <div className="text-xs font-extrabold text-[#280e12] truncate">
                {userRole === "seller"
                  ? userProfile?.farmName || "Ферма «Ак-Булак»"
                  : userProfile?.name || "Покупатель Torqu"}
              </div>
              <div className="text-[10px] text-[#91653d] truncate">
                {userProfile?.phone || "+996 700 000 000"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenRegistration}
              className="flex-1 py-2 px-2.5 rounded-xl bg-white hover:bg-[#edd8d0] text-[#280e12] font-bold text-[11px] transition-colors cursor-pointer"
            >
              Экран входа
            </button>
            <button
              type="button"
              onClick={onLogout}
              title="Выйти"
              className="p-2 rounded-xl bg-white hover:bg-[#a13949] text-[#661a21] hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* ===================================================================
          2. CENTER DESKTOP WORKSPACE (Top Command Header + Main Content)
         =================================================================== */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Desktop Command Header */}
        <header className="h-20 shrink-0 bg-white/85 backdrop-blur-md border-b border-[#f0dfd6] px-8 flex items-center justify-between gap-6">
          {/* Left: Search & Region Filter */}
          <div className="flex items-center gap-3 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#91653d] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (userRole === "buyer" && currentBuyerTab !== "catalog") {
                    setActiveTab("catalog");
                  }
                }}
                placeholder="Порода, вид скота, регион или название фермы..."
                className="w-full pl-11 pr-4 py-2.5 bg-[#f5e6e0] rounded-2xl text-xs font-medium text-[#280e12] placeholder-[#91653d] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#661a21]/20 transition-all"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-[#f5e6e0] px-3.5 py-2.5 rounded-2xl shrink-0">
              <MapPin className="w-3.5 h-3.5 text-[#661a21]" />
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="bg-transparent text-xs font-bold text-[#280e12] focus:outline-none cursor-pointer"
              >
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.ru}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Right: Contextual Actions */}
          <div className="flex items-center gap-3 shrink-0">
            {userRole === "seller" ? (
              <button
                type="button"
                onClick={onOpenAddLivestock}
                className="px-4 py-2.5 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить новый лот</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setOnlyVerified((v) => !v)}
                className={`px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  onlyVerified
                    ? "bg-[#f5e6e0] text-[#661a21]"
                    : "bg-white text-[#91653d]"
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-[#661a21]" />
                <span>Только проверенные Torqu</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsAksakalPanelOpen((v) => !v)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                isAksakalPanelOpen
                  ? "bg-[#280e12] text-[#fff5e4]"
                  : "bg-[#661a21] text-[#fff5e4] shadow-sm"
              }`}
            >
              <GeminiSparkIcon className="w-4 h-4 text-[#caa77b]" />
              <span>AI-Аксакал</span>
            </button>
          </div>
        </header>

        {/* Main Scrollable Desktop Canvas */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {userRole === "buyer" ? (
            <>
              {/* ===============================================================
                  BUYER TAB 1: CATALOG & FAVORITES (Desktop Grid + Inline Filters)
                 =============================================================== */}
              {(currentBuyerTab === "catalog" ||
                currentBuyerTab === "favorites") && (
                <div className="space-y-6">
                  {/* Desktop Hero Banner ("Скот без базара") */}
                  {!showFavoritesOnly && (
                    <div className="relative rounded-[32px] overflow-hidden bg-[#280e12] text-[#fff5e4] p-8 flex items-center justify-between gap-8 shadow-lg min-h-[210px]">
                      <img
                        src={TORQU_IMAGES.stallionBarn}
                        alt="Скот без базара"
                        className="absolute inset-0 w-full h-full object-cover object-center opacity-55 pointer-events-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-[#280e12] via-[#280e12]/85 to-transparent pointer-events-none" />

                      <div className="relative z-10 max-w-xl space-y-3 text-left">
                        <span className="inline-block text-[10px] font-mono uppercase tracking-widest text-[#caa77b]">
                          // МАРКЕТПЛЕЙС ПРОВЕРЕННОГО СКОТА КЫРГЫЗСТАНА
                        </span>
                        <h1 className="text-3xl xl:text-4xl font-extrabold leading-tight">
                          Скот <span className="text-[#caa77b]">без</span> базара
                        </h1>
                        <div className="flex flex-wrap items-center gap-5 text-xs text-[#fff5e4]/90 pt-1">
                          <span className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#caa77b]" />
                            Без посредников: напрямую от фермера
                          </span>
                          <span className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-[#caa77b]" />
                            Выездная проверка до сделки
                          </span>
                          <span className="flex items-center gap-2">
                            <Truck className="w-4 h-4 text-[#caa77b]" />
                            Доставка и безопасный счёт
                          </span>
                        </div>
                      </div>

                      <div className="relative z-10 bg-[#fff5e4]/15 backdrop-blur-md rounded-2xl p-4 text-left space-y-2 shrink-0 border border-[#fff5e4]/15">
                        <div className="text-xs font-bold text-[#caa77b]">
                          Планируете той или куран окутуу?
                        </div>
                        <p className="text-[11px] text-[#fff5e4]/90 max-w-[220px]">
                          Рассчитайте точный вес скота и распределение устуканов по табакам.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setIsAksakalPanelOpen(true);
                            handleSendAksakal(
                              "Той, 150 гостей. Помоги рассчитать скот, вес и устуканы."
                            );
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-[#fff5e4] text-[#280e12] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#caa77b] transition-colors"
                        >
                          <span>Рассчитать на 150 гостей</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Desktop Inline Filter Bar */}
                  <div className="bg-white rounded-[26px] p-5 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      {/* Species Chips */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#91653d] mr-1 flex items-center gap-1.5">
                          <SlidersHorizontal className="w-3.5 h-3.5 text-[#661a21]" />
                          <span>Вид:</span>
                        </span>
                        {SPECIES.map((sp) => {
                          const active = selectedSpecies === sp.id;
                          return (
                            <button
                              key={sp.id}
                              type="button"
                              onClick={() => setSelectedSpecies(sp.id)}
                              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                active
                                  ? "bg-[#661a21] text-[#fff5e4]"
                                  : "bg-[#f5e6e0] text-[#280e12] hover:bg-[#edd8d0]"
                              }`}
                            >
                              {sp.ru}
                            </button>
                          );
                        })}
                      </div>

                      {/* Weight & Price Quick Filters */}
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-1.5 flex items-center gap-2 text-xs">
                          <span className="text-[#91653d] font-semibold">
                            Вес:
                          </span>
                          <input
                            type="number"
                            value={minWeight}
                            onChange={(e) =>
                              setMinWeight(Number(e.target.value) || 0)
                            }
                            className="w-14 bg-white rounded-lg px-2 py-0.5 text-center font-bold text-[#280e12] tabular-nums focus:outline-none"
                          />
                          <span>–</span>
                          <input
                            type="number"
                            value={maxWeight}
                            onChange={(e) =>
                              setMaxWeight(Number(e.target.value) || 600)
                            }
                            className="w-16 bg-white rounded-lg px-2 py-0.5 text-center font-bold text-[#280e12] tabular-nums focus:outline-none"
                          />
                          <span className="text-[#91653d]">кг</span>
                        </div>

                        <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-1.5 flex items-center gap-2 text-xs">
                          <span className="text-[#91653d] font-semibold">
                            До:
                          </span>
                          <input
                            type="number"
                            step={5000}
                            value={maxPrice}
                            onChange={(e) =>
                              setMaxPrice(Number(e.target.value) || 300000)
                            }
                            className="w-24 bg-white rounded-lg px-2 py-0.5 text-center font-bold text-[#280e12] tabular-nums focus:outline-none"
                          />
                          <span className="text-[#91653d]">сом</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSpecies("all");
                            setSelectedRegion("all");
                            setMinWeight(30);
                            setMaxWeight(550);
                            setMaxPrice(300000);
                            setOnlyVerified(true);
                            setSearchQuery("");
                            setShowFavoritesOnly(false);
                          }}
                          className="text-xs font-bold text-[#91653d] hover:text-[#661a21] px-2 cursor-pointer"
                        >
                          Сбросить
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Section Header */}
                  <div className="flex items-center justify-between px-1">
                    <h2 className="text-xl font-extrabold text-[#280e12]">
                      {showFavoritesOnly
                        ? "Избранные лоты"
                        : "Проверенные лоты в каталоге"}
                    </h2>
                    <span className="text-xs font-bold text-[#91653d] tabular-nums">
                      Найдено: {filteredLivestock.length} лота
                    </span>
                  </div>

                  {/* Multi-Column Desktop Livestock Grid */}
                  {filteredLivestock.length === 0 ? (
                    <div className="bg-white rounded-[28px] p-12 text-center space-y-3 shadow-xs">
                      <p className="text-base font-bold text-[#280e12]">
                        По выбранным параметрам лотов не найдено
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSpecies("all");
                          setSelectedRegion("all");
                          setShowFavoritesOnly(false);
                        }}
                        className="px-5 py-2.5 rounded-2xl bg-[#661a21] text-[#fff5e4] text-xs font-bold cursor-pointer"
                      >
                        Показать все лоты
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 xl:grid-cols-3 gap-6">
                      {filteredLivestock.map((item) => {
                        const isFav = favoriteIds.includes(item.id);
                        const displayTitle = item.titleRu || item.title;
                        const displayRegion = (
                          item.regionRu || item.region
                        ).toUpperCase();
                        const initials = item.seller.farmName
                          .replace(/[«»"']/g, "")
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join("")
                          .toUpperCase();

                        return (
                          <div
                            key={item.id}
                            onClick={() => {
                              setInspectedLot(item);
                              setLotSlideIndex(0);
                              setShowVetReportTab(false);
                            }}
                            className="bg-white rounded-[28px] shadow-[0_8px_28px_rgba(40,14,18,0.06)] hover:shadow-[0_14px_36px_rgba(40,14,18,0.12)] transition-all overflow-hidden cursor-pointer flex flex-col justify-between group"
                          >
                            <div>
                              <PhotoPlaceholder
                                src={getLivestockImage(
                                  displayTitle || item.category,
                                  item.imageUrl
                                )}
                                alt={displayTitle}
                                scrim
                                rounded="rounded-none"
                                className="w-full h-52 flex flex-col justify-between p-4"
                              >
                                <div className="flex items-center justify-between w-full">
                                  {item.verified ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#fff5e4]/95 text-[#280e12] text-[11px] font-semibold shadow-xs">
                                      <Check className="w-3 h-3 text-[#661a21] stroke-[2.5]" />
                                      <span>Проверено Torqu</span>
                                    </span>
                                  ) : (
                                    <span />
                                  )}

                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onToggleFavorite(item.id);
                                    }}
                                    className="w-9 h-9 rounded-full bg-[#fff5e4]/95 flex items-center justify-center text-[#280e12] hover:scale-105 transition-transform shadow-xs cursor-pointer"
                                  >
                                    <Heart
                                      className={`w-4 h-4 ${
                                        isFav
                                          ? "fill-[#661a21] text-[#661a21]"
                                          : "text-[#280e12]"
                                      }`}
                                    />
                                  </button>
                                </div>

                                <div className="text-[10px] font-bold tracking-wider uppercase text-[#fff5e4] drop-shadow-xs self-start">
                                  {displayRegion}
                                </div>
                              </PhotoPlaceholder>

                              <div className="p-5 space-y-3 text-left">
                                <div className="flex items-baseline justify-between gap-2">
                                  <h3 className="text-base font-extrabold text-[#280e12] group-hover:text-[#661a21] transition-colors">
                                    {displayTitle}
                                  </h3>
                                  <span className="text-base font-extrabold text-[#661a21] whitespace-nowrap tabular-nums">
                                    {item.priceKgs.toLocaleString("ru-RU")} с
                                  </span>
                                </div>

                                <p className="text-xs text-[#91653d]">
                                  {item.breed} · {item.liveWeightKg} кг ·{" "}
                                  {item.age} · с доставкой
                                </p>

                                <div className="flex flex-wrap gap-1.5 pt-0.5">
                                  {["Ветпаспорт", "Бирка", "Вес"].map((b) => (
                                    <span
                                      key={b}
                                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f5e6e0] text-[10px] font-semibold text-[#280e12]"
                                    >
                                      <Check className="w-2.5 h-2.5 text-[#661a21]" />
                                      <span>{b}</span>
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="px-5 pb-4 pt-2 border-t border-[#f5e6e0] flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="w-6 h-6 rounded-full bg-[#280e12] text-[#fff5e4] text-[10px] font-bold flex items-center justify-center shrink-0">
                                  {initials || "АБ"}
                                </span>
                                <span className="font-semibold text-[#280e12] truncate">
                                  {item.seller.farmName}
                                </span>
                              </div>

                              <div className="flex items-center gap-1 font-bold text-[#280e12] shrink-0 tabular-nums">
                                <Star className="w-3.5 h-3.5 fill-[#caa77b] text-[#caa77b]" />
                                <span>{item.rating.toFixed(1)}</span>
                                <span className="text-[#91653d]">
                                  · {item.reviewCount}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ===============================================================
                  BUYER TAB 2: ORDERS & LIVE DELIVERY TRACKING (Screens 06 & 07)
                 =============================================================== */}
              {currentBuyerTab === "orders" && (
                <div className="grid grid-cols-12 gap-6 items-start">
                  {/* Left 7 Columns: Orders List */}
                  <div className="col-span-7 space-y-4 text-left">
                    <div>
                      <h2 className="text-2xl font-extrabold text-[#280e12]">
                        Мои заказы и безопасные сделки
                      </h2>
                      <p className="text-xs text-[#91653d] mt-0.5">
                        Выберите заказ, чтобы отследить маршрут доставки и подтвердить приёмку
                      </p>
                    </div>

                    <div className="space-y-3">
                      {orders.map((order) => {
                        const cleanNum = order.id.replace(/^ORD-/i, "");
                        const formattedDate = formatOrderDateRu(
                          order.eventDate || order.createdAt
                        );
                        const isSelected =
                          (selectedOrder?.id || "") === order.id;
                        const isDelivered =
                          order.status === "Delivered" ||
                          confirmedOrderIds.includes(order.id);

                        return (
                          <div
                            key={order.id}
                            onClick={() => setSelectedOrderId(order.id)}
                            className={`rounded-[26px] p-5 transition-all cursor-pointer space-y-3 ${
                              isSelected
                                ? "bg-white ring-2 ring-[#661a21] shadow-md"
                                : "bg-white/90 hover:bg-white shadow-xs"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-center gap-3.5">
                                <PhotoPlaceholder
                                  src={getLivestockImage(order.livestockTitle)}
                                  alt={order.livestockTitle}
                                  rounded="rounded-2xl"
                                  className="w-14 h-14 shrink-0"
                                />
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-[#91653d] font-mono tabular-nums">
                                      № {cleanNum}
                                    </span>
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                        isDelivered
                                          ? "bg-[#e3f1e8] text-[#28664b]"
                                          : "bg-[#f5e6e0] text-[#661a21]"
                                      }`}
                                    >
                                      {isDelivered ? "Принят" : "В пути"}
                                    </span>
                                  </div>
                                  <h3 className="text-base font-extrabold text-[#280e12] mt-0.5">
                                    {order.livestockTitle}
                                  </h3>
                                  <p className="text-xs text-[#91653d]">
                                    {order.sellerName} · {formattedDate}
                                  </p>
                                </div>
                              </div>

                              <div className="text-right">
                                <strong className="text-lg font-extrabold text-[#661a21] tabular-nums">
                                  {order.totalAmount.toLocaleString("ru-RU")} с
                                </strong>
                                <span className="block text-[11px] text-[#91653d]">
                                  включая доставку{" "}
                                  {order.deliveryFee.toLocaleString("ru-RU")} с
                                </span>
                              </div>
                            </div>

                            <div className="bg-[#f5e6e0] rounded-2xl p-3 flex items-center justify-between text-xs">
                              <span className="flex items-center gap-2 font-medium text-[#280e12]">
                                <ShieldCheck className="w-4 h-4 text-[#661a21]" />
                                Деньги у Torqu, пока вы не подтвердите приёмку
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setInspectedLot(livestockList[0]);
                                  setShowVetReportTab(true);
                                }}
                                className="text-[#661a21] font-bold flex items-center gap-1 hover:underline cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Отчёт инспектора</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right 5 Columns: Live Delivery & Escrow Reception Card (Screen 07) */}
                  {selectedOrder && (
                    <div className="col-span-5 bg-white rounded-[30px] p-6 shadow-md space-y-5 text-left sticky top-0">
                      <div className="flex items-center justify-between border-b border-[#f5e6e0] pb-4">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#91653d] font-mono">
                            ЗАКАЗ № {selectedOrder.id.replace(/^ORD-/i, "")}
                          </span>
                          <h3 className="text-xl font-extrabold text-[#280e12] mt-0.5">
                            {confirmedOrderIds.includes(selectedOrder.id)
                              ? "Приёмка подтверждена"
                              : "В пути"}
                          </h3>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-[#91653d] block">
                            Прибытие
                          </span>
                          <strong className="text-lg font-extrabold text-[#661a21] tabular-nums">
                            ≈ 14:30
                          </strong>
                        </div>
                      </div>

                      {/* 4-Step Delivery Timeline matching Screen 07 */}
                      <div className="space-y-3.5">
                        {[
                          {
                            title: "Принято у фермера",
                            time: "08:40",
                            done: true,
                          },
                          {
                            title: "Загружено, документы с собой",
                            time: "09:15",
                            done: true,
                          },
                          {
                            title: "В пути к вам",
                            time: "сейчас",
                            done: confirmedOrderIds.includes(selectedOrder.id),
                            active: !confirmedOrderIds.includes(
                              selectedOrder.id
                            ),
                          },
                          {
                            title: "Доставка и приёмка",
                            time: "14:30",
                            done: confirmedOrderIds.includes(selectedOrder.id),
                          },
                        ].map((st, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center ${
                                  st.done
                                    ? "bg-[#661a21] text-white"
                                    : st.active
                                    ? "border-2 border-[#661a21] bg-[#f5e6e0]"
                                    : "border border-[#c9b2a8] bg-white"
                                }`}
                              >
                                {st.done && <Check className="w-3 h-3" />}
                              </span>
                              <span
                                className={
                                  st.done || st.active
                                    ? "font-bold text-[#280e12]"
                                    : "text-[#91653d]"
                                }
                              >
                                {st.title}
                              </span>
                            </div>
                            <span className="text-[11px] text-[#91653d] tabular-nums">
                              {st.time}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Driver Card matching Screen 07 */}
                      <div className="bg-[#f5e6e0] rounded-2xl p-3.5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#661a21] text-white font-bold text-xs flex items-center justify-center">
                            БК
                          </div>
                          <div>
                            <div className="text-xs font-extrabold text-[#280e12]">
                              Бакыт К.
                            </div>
                            <div className="text-[11px] text-[#91653d]">
                              Фургон · 214 рейсов
                            </div>
                          </div>
                        </div>

                        <a
                          href="tel:+996700000000"
                          className="w-9 h-9 rounded-full bg-white text-[#661a21] flex items-center justify-center shadow-xs hover:bg-[#661a21] hover:text-white transition-colors"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                      </div>

                      {/* Address & Total Summary */}
                      <div className="bg-[#f5e6e0] rounded-2xl p-3.5 space-y-1.5 text-xs">
                        <div className="flex justify-between">
                          <span className="text-[#91653d]">Адрес доставки</span>
                          <strong className="text-[#280e12]">
                            {selectedOrder.deliveryAddress}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#91653d]">Животное</span>
                          <strong className="text-[#280e12] tabular-nums">
                            {selectedOrder.priceKgs.toLocaleString("ru-RU")} с
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#91653d]">Доставка</span>
                          <strong className="text-[#280e12] tabular-nums">
                            {selectedOrder.deliveryFee.toLocaleString("ru-RU")}{" "}
                            с
                          </strong>
                        </div>
                        <div className="flex justify-between pt-1.5 border-t border-[#280e12]/10 text-sm">
                          <span className="font-bold text-[#280e12]">Итого</span>
                          <strong className="font-extrabold text-[#661a21] tabular-nums">
                            {selectedOrder.totalAmount.toLocaleString("ru-RU")}{" "}
                            с
                          </strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setConfirmedOrderIds((prev) =>
                            prev.includes(selectedOrder.id)
                              ? prev
                              : [...prev, selectedOrder.id]
                          )
                        }
                        className="w-full py-3.5 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-bold text-xs cursor-pointer transition-all shadow-sm"
                      >
                        {confirmedOrderIds.includes(selectedOrder.id)
                          ? "✓ Приёмка подтверждена"
                          : "Подтвердить приёмку"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ===============================================================
                  BUYER TAB 3: SELLER CHATS (Desktop Split-Pane Messenger)
                 =============================================================== */}
              {currentBuyerTab === "chats" && (
                <div className="bg-white rounded-[30px] shadow-xs overflow-hidden grid grid-cols-12 h-[calc(100vh-150px)] min-h-[540px]">
                  {/* Left 4 Columns: Threads List */}
                  <div className="col-span-4 border-r border-[#f5e6e0] p-4 space-y-3 overflow-y-auto text-left">
                    <h2 className="text-base font-extrabold text-[#280e12] px-2">
                      Чаты с продавцами
                    </h2>
                    <div className="space-y-2">
                      {sellerThreads.map((th) => {
                        const isSelected = activeThread?.id === th.id;
                        const lastMsg = th.messages[th.messages.length - 1];
                        return (
                          <div
                            key={th.id}
                            onClick={() => onSelectSellerThread(th.id)}
                            className={`p-3.5 rounded-2xl cursor-pointer transition-all flex items-center justify-between gap-3 ${
                              isSelected
                                ? "bg-[#f5e6e0]"
                                : "hover:bg-[#f5e6e0]/50"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-full bg-[#280e12] text-[#fff5e4] font-bold text-xs flex items-center justify-center shrink-0">
                                {th.farmerInitials}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-extrabold text-[#280e12] truncate">
                                  {th.farmName}
                                </div>
                                <div className="text-[11px] font-semibold text-[#661a21] truncate">
                                  {th.livestockTitle}
                                </div>
                                <p className="text-[11px] text-[#91653d] truncate">
                                  {lastMsg?.text}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right 8 Columns: Active Conversation */}
                  {activeThread && (
                    <div className="col-span-8 flex flex-col h-full">
                      <div className="px-6 py-4 border-b border-[#f5e6e0] flex items-center justify-between">
                        <div className="flex items-center gap-3 text-left">
                          <div className="w-10 h-10 rounded-full bg-[#280e12] text-[#fff5e4] font-bold text-xs flex items-center justify-center">
                            {activeThread.farmerInitials}
                          </div>
                          <div>
                            <div className="text-sm font-extrabold text-[#280e12]">
                              {activeThread.farmName}
                            </div>
                            <div className="text-xs text-[#91653d]">
                              Лот: {activeThread.livestockTitle} ·{" "}
                              {activeThread.priceKgs.toLocaleString("ru-RU")} с
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const lot = livestockList.find(
                              (l) => l.id === activeThread.livestockId
                            );
                            if (lot) setInspectedLot(lot);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#f5e6e0] text-[#661a21] font-bold text-xs cursor-pointer hover:bg-[#edd8d0]"
                        >
                          Открыть карточку лота →
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-[#fff5e4]/40">
                        {activeThread.messages.map((m) => {
                          const isBuyer = m.sender === "buyer";
                          return (
                            <div
                              key={m.id}
                              className={`flex flex-col ${
                                isBuyer ? "items-end" : "items-start"
                              }`}
                            >
                              <div
                                className={`max-w-[75%] rounded-2xl px-4 py-3 text-xs leading-relaxed text-left ${
                                  isBuyer
                                    ? "bg-[#661a21] text-[#fff5e4]"
                                    : "bg-[#f5e6e0] text-[#280e12]"
                                }`}
                              >
                                <div>{m.text}</div>
                                <div
                                  className={`text-[10px] mt-1 text-right ${
                                    isBuyer
                                      ? "text-[#caa77b]"
                                      : "text-[#91653d]"
                                  }`}
                                >
                                  {m.timestamp}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!sellerChatDraft.trim()) return;
                          onSendSellerMessage(
                            activeThread.id,
                            sellerChatDraft.trim()
                          );
                          setSellerChatDraft("");
                        }}
                        className="p-4 border-t border-[#f5e6e0] flex items-center gap-3"
                      >
                        <input
                          type="text"
                          value={sellerChatDraft}
                          onChange={(e) => setSellerChatDraft(e.target.value)}
                          placeholder="Написать сообщение продавцу..."
                          className="flex-1 bg-[#f5e6e0] rounded-2xl px-4 py-3 text-xs text-[#280e12] placeholder-[#91653d] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="px-5 py-3 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Отправить</span>
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            /* ===============================================================
               SELLER / FARMER DESKTOP WORKSPACE (Screen 09 Native Desktop)
               =============================================================== */
            <>
              {currentFarmerTab === "farmer_dashboard" && (
                <div className="space-y-6">
                  {/* Top 3-Column KPI Row */}
                  <div className="grid grid-cols-3 gap-6">
                    <div className="bg-gradient-to-br from-[#661a21] to-[#3c0e13] text-white rounded-[28px] p-6 space-y-1.5 text-left shadow-md">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/75">
                        К ВЫПЛАТЕ НА ГАРАНТИЙНОМ СЧЕТЕ
                      </span>
                      <div className="text-3xl font-extrabold tabular-nums">
                        240 000 с
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-white/80 pt-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>после приёмки покупателем</span>
                      </div>
                    </div>

                    <div className="bg-white rounded-[28px] p-6 flex flex-col justify-between text-left shadow-xs">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#91653d]">
                        АКТИВНЫХ ЛОТОВ
                      </span>
                      <div className="text-3xl font-extrabold text-[#661a21] tabular-nums">
                        {Math.max(12, livestockList.length)}
                      </div>
                      <span className="text-xs text-[#91653d]">
                        Все лоты проверены инспектором Torqu
                      </span>
                    </div>

                    <div className="bg-white rounded-[28px] p-6 flex flex-col justify-between text-left shadow-xs">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#91653d]">
                        НОВЫХ ЗАЯВОК
                      </span>
                      <div className="text-3xl font-extrabold text-[#661a21] tabular-nums">
                        3
                      </div>
                      <span className="text-xs text-[#91653d]">
                        Ожидают подтверждения отгрузки
                      </span>
                    </div>
                  </div>

                  {/* Master-Detail Split View for Farmer Requests ("Заявки") */}
                  <div className="grid grid-cols-12 gap-6 items-start">
                    {/* Left 5 Columns: Requests List */}
                    <div className="col-span-5 space-y-3 text-left">
                      <h2 className="text-lg font-extrabold text-[#280e12] px-1">
                        Заявки покупателей
                      </h2>
                      {DESKTOP_FARMER_REQUESTS.map((req) => {
                        const status =
                          farmerReqStatuses[req.id] || req.badgeText;
                        const isSelected = selectedFarmerReqId === req.id;
                        return (
                          <div
                            key={req.id}
                            onClick={() => setSelectedFarmerReqId(req.id)}
                            className={`rounded-[24px] p-4 flex items-center justify-between gap-3 cursor-pointer transition-all ${
                              isSelected
                                ? "bg-white ring-2 ring-[#661a21] shadow-md"
                                : "bg-white/90 hover:bg-white shadow-xs"
                            }`}
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <PhotoPlaceholder
                                src={getLivestockImage(req.title)}
                                alt={req.title}
                                rounded="rounded-2xl"
                                className="w-13 h-13 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-sm font-extrabold text-[#280e12] truncate">
                                  {req.title}
                                </div>
                                <div className="text-xs text-[#91653d] truncate mt-0.5">
                                  {req.subtitle}
                                </div>
                              </div>
                            </div>

                            <span
                              className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                                status === "Готов"
                                  ? "bg-[#e3f1e8] text-[#28664b]"
                                  : status === "Проверка"
                                  ? "bg-[#f5e6e0] text-[#661a21]"
                                  : "bg-[#661a21] text-white"
                              }`}
                            >
                              {status}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Right 7 Columns: Detailed Request & Customer Info */}
                    <div className="col-span-7 bg-white rounded-[28px] p-6 shadow-xs space-y-4 text-left">
                      <div className="flex items-center justify-between border-b border-[#f5e6e0] pb-4">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#91653d]">
                            ОТЧЁТ {selectedFarmerRequest.reportNumber} · ИНСПЕКТОР{" "}
                            {selectedFarmerRequest.inspector}
                          </span>
                          <h3 className="text-xl font-extrabold text-[#280e12] mt-0.5">
                            {selectedFarmerRequest.title}
                          </h3>
                        </div>
                        <div className="text-right">
                          <strong className="text-xl font-extrabold text-[#661a21] tabular-nums">
                            {selectedFarmerRequest.priceKgs.toLocaleString(
                              "ru-RU"
                            )}{" "}
                            с
                          </strong>
                          <span className="block text-[11px] text-[#91653d]">
                            +{" "}
                            {selectedFarmerRequest.deliveryFeeKgs.toLocaleString(
                              "ru-RU"
                            )}{" "}
                            с доставка
                          </span>
                        </div>
                      </div>

                      <div className="bg-[#f5e6e0] rounded-2xl p-4 space-y-2.5 text-xs">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#91653d]">
                          ИНФОРМАЦИЯ О ЗАКАЗЧИКЕ
                        </span>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-[#280e12]">
                            {selectedFarmerRequest.buyerName}
                          </span>
                          <span className="font-bold text-[#661a21] tabular-nums">
                            {selectedFarmerRequest.buyerPhone}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[#280e12]">
                          <MapPin className="w-3.5 h-3.5 text-[#661a21]" />
                          <span>{selectedFarmerRequest.deliveryAddress}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5">
                            <Truck className="w-3.5 h-3.5 text-[#661a21]" />
                            <span>
                              Способ получения:{" "}
                              <strong>
                                {selectedFarmerRequest.deliveryMethod}
                              </strong>
                            </span>
                          </span>
                          <span className="flex items-center gap-1 font-semibold text-[#91653d]">
                            <Calendar className="w-3.5 h-3.5 text-[#661a21]" />
                            <span>{selectedFarmerRequest.requestedDate}</span>
                          </span>
                        </div>
                        <p className="bg-white rounded-xl p-3 text-[#91653d] leading-relaxed">
                          {selectedFarmerRequest.comment}
                        </p>
                      </div>

                      <div className="bg-[#f5e6e0] rounded-2xl p-4 flex items-center justify-between">
                        <div className="text-left">
                          <span className="block text-[11px] text-[#91653d]">
                            Сумма на гарантийном счете
                          </span>
                          <strong className="text-lg font-extrabold text-[#661a21] tabular-nums">
                            {(
                              selectedFarmerRequest.priceKgs +
                              selectedFarmerRequest.deliveryFeeKgs
                            ).toLocaleString("ru-RU")}{" "}
                            с
                          </strong>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setFarmerReqStatuses((prev) => ({
                              ...prev,
                              [selectedFarmerRequest.id]: "Готов",
                            }))
                          }
                          className="px-5 py-3 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-white font-bold text-xs cursor-pointer transition-all"
                        >
                          Подтвердить готовность к отгрузке
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {currentFarmerTab === "farmer_livestock" && (
                <div className="space-y-5 text-left">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-extrabold text-[#280e12]">
                        Мои лоты в каталоге
                      </h2>
                      <p className="text-xs text-[#91653d]">
                        Управление опубликованными лотами фермы «Ак-Булак»
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenAddLivestock}
                      className="px-5 py-2.5 rounded-2xl bg-[#661a21] text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Добавить лот</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 xl:grid-cols-3 gap-6">
                    {livestockList.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setInspectedLot(item)}
                        className="bg-white rounded-[26px] overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                      >
                        <PhotoPlaceholder
                          src={getLivestockImage(
                            item.titleRu || item.title,
                            item.imageUrl
                          )}
                          alt={item.titleRu || item.title}
                          scrim
                          rounded="rounded-none"
                          className="w-full h-48 p-3.5 flex items-start justify-between"
                        >
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#fff5e4]/95 text-[#280e12] text-[10px] font-bold">
                            <Check className="w-3 h-3 text-[#661a21]" />
                            <span>Проверено Torqu</span>
                          </span>
                        </PhotoPlaceholder>
                        <div className="p-4 space-y-1.5">
                          <div className="flex justify-between items-baseline">
                            <h3 className="font-extrabold text-sm text-[#280e12]">
                              {item.titleRu || item.title}
                            </h3>
                            <strong className="text-sm font-extrabold text-[#661a21] tabular-nums">
                              {item.priceKgs.toLocaleString("ru-RU")} с
                            </strong>
                          </div>
                          <p className="text-xs text-[#91653d]">
                            {item.breed} · {item.liveWeightKg} кг · {item.age}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentFarmerTab === "farmer_orders" && (
                <div className="space-y-4 text-left">
                  <div className="bg-[#f5e6e0] px-6 py-4 rounded-[24px] flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-[#91653d] block">
                        Сумма на гарантийном счете:
                      </span>
                      <strong className="text-2xl font-extrabold text-[#661a21] tabular-nums">
                        {orders
                          .reduce((s, o) => s + o.totalAmount, 0)
                          .toLocaleString("ru-RU")}{" "}
                        с
                      </strong>
                    </div>
                    <span className="text-xs font-semibold text-[#91653d]">
                      Выплата автоматически после приёмки покупателем
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {orders.map((o) => (
                      <div
                        key={o.id}
                        className="bg-white rounded-[24px] p-5 shadow-xs space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <PhotoPlaceholder
                              src={getLivestockImage(o.livestockTitle)}
                              alt={o.livestockTitle}
                              rounded="rounded-2xl"
                              className="w-12 h-12 shrink-0"
                            />
                            <div>
                              <h3 className="text-sm font-extrabold text-[#280e12]">
                                {o.livestockTitle}
                              </h3>
                              <p className="text-xs text-[#91653d]">
                                Заказчик: {o.buyerName} · Доставка
                              </p>
                            </div>
                          </div>
                          <strong className="text-base font-extrabold text-[#661a21] tabular-nums">
                            {o.totalAmount.toLocaleString("ru-RU")} с
                          </strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Shared Profile Tab on Desktop */}
          {activeTab === "profile" && (
            <div className="max-w-3xl space-y-6 text-left">
              <div className="bg-gradient-to-br from-[#661a21] to-[#280e12] text-[#fff5e4] rounded-[30px] p-7 flex items-center justify-between gap-6 shadow-md">
                <div className="flex items-center gap-4">
                  <PhotoPlaceholder
                    src={TORQU_IMAGES.aksakalAvatar}
                    alt="Профиль"
                    rounded="rounded-full"
                    className="w-18 h-18 shrink-0"
                  />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#caa77b]">
                      {userRole === "seller"
                        ? "АККАУНТ ПРОДАВЦА (ФЕРМЕРА)"
                        : "АККАУНТ ПОКУПАТЕЛЯ"}
                    </span>
                    <h2 className="text-2xl font-extrabold mt-0.5">
                      {userRole === "seller"
                        ? userProfile?.farmName || "Ферма «Ак-Булак»"
                        : userProfile?.name || "Покупатель Torqu"}
                    </h2>
                    <p className="text-xs text-[#caa77b] mt-1">
                      {userProfile?.phone || "+996 700 000 000"} ·{" "}
                      {userProfile?.region || "Чуйская область"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onRoleChange(userRole === "seller" ? "buyer" : "seller")
                    }
                    className="px-4 py-3 rounded-2xl bg-[#fff5e4] text-[#280e12] font-bold text-xs flex items-center gap-2 cursor-pointer hover:bg-[#caa77b] transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>
                      {userRole === "seller"
                        ? "Режим покупателя"
                        : "Режим фермера"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenRegistration}
                    className="px-4 py-3 rounded-2xl bg-white/15 text-[#fff5e4] font-bold text-xs cursor-pointer hover:bg-white/25 transition-colors"
                  >
                    Экран входа
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===================================================================
          3. DOCKED RIGHT-HAND AI-AKSAKAL DESKTOP PANEL (390px)
         =================================================================== */}
      {isAksakalPanelOpen && (
        <aside className="w-[390px] xl:w-[420px] shrink-0 bg-white border-l border-[#f0dfd6] flex flex-col h-full">
          {/* Panel Header */}
          <div className="px-5 py-4 border-b border-[#f5e6e0] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3 text-left">
              <PhotoPlaceholder
                src={TORQU_IMAGES.aksakalAvatar}
                alt="AI-Аксакал"
                rounded="rounded-full"
                className="w-10 h-10 shrink-0"
              />
              <div>
                <h3 className="text-sm font-extrabold text-[#280e12]">
                  AI-Аксакал
                </h3>
                <div className="flex items-center gap-1.5 text-[11px] text-[#91653d]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>строго по обычаям · онлайн</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsAksakalPanelOpen(false)}
              className="w-8 h-8 rounded-full bg-[#f5e6e0] text-[#280e12] flex items-center justify-center hover:bg-[#edd8d0] cursor-pointer"
              title="Свернуть панель"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Preset Event Format Chips */}
          <div className="px-4 py-2.5 bg-[#fff5e4]/60 border-b border-[#f5e6e0] flex flex-wrap items-center gap-1.5 shrink-0">
            {[
              {
                label: "Той · 150 гостей",
                prompt:
                  "Той, 150 гостей. Помоги рассчитать скот, вес и устуканы.",
              },
              {
                label: "Туулган кун",
                prompt:
                  "Туулган кун на 50 гостей: сколько овец нужно и какие устуканы?",
              },
              {
                label: "Куран окутуу",
                prompt:
                  "Куран окутуу на 100 человек: какой скот выбрать и какой выход мяса?",
              },
            ].map((chip, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSendAksakal(chip.prompt)}
                className="px-3 py-1 rounded-full bg-[#f5e6e0] hover:bg-[#661a21] text-[#280e12] hover:text-[#fff5e4] text-[11px] font-bold transition-colors cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#fff5e4]/40 text-left">
            {aksakalMessages.map((msg) => {
              if (msg.structuredPlan) {
                return (
                  <div
                    key={msg.id}
                    className="bg-white rounded-[24px] p-4 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#280e12]">
                        {msg.structuredPlan.title}
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#f5e6e0] text-[#91653d]">
                        ПРИМЕР
                      </span>
                    </div>
                    <div className="space-y-2">
                      {msg.structuredPlan.items.map((it, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 py-1"
                        >
                          <div className="w-8 h-8 rounded-xl bg-[#f5e6e0] text-[#661a21] font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums">
                            {it.count}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-[#280e12]">
                              {it.name}
                            </div>
                            <div className="text-[11px] text-[#91653d]">
                              {it.subtitle}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setShowFavoritesOnly(false);
                          setActiveTab("catalog");
                        }}
                        className="py-2 px-3 rounded-full bg-[#280e12] hover:bg-[#661a21] text-[#fff5e4] font-bold text-xs cursor-pointer transition-colors"
                      >
                        Подобрать лоты
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleSendAksakal(
                            "Покажи подробное распределение устуканов на 150 гостей по столам (табакам)"
                          )
                        }
                        className="py-2 px-3 rounded-full bg-[#f5e6e0] hover:bg-[#edd8d0] text-[#280e12] font-bold text-xs cursor-pointer transition-colors"
                      >
                        Распределение
                      </button>
                    </div>
                  </div>
                );
              }

              const isUser = msg.sender === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-[22px] px-4 py-3 text-xs leading-relaxed shadow-xs ${
                      isUser
                        ? "bg-white text-[#280e12] font-medium"
                        : "bg-[#661a21] text-[#fff5e4]"
                    }`}
                  >
                    {isUser ? (
                      <div>{msg.text}</div>
                    ) : (
                      <Markdown
                        remarkPlugins={[remarkBreaks]}
                        components={{
                          p: ({ children }) => (
                            <p className="mb-1.5 last:mb-0 leading-relaxed">
                              {children}
                            </p>
                          ),
                          strong: ({ children }) => (
                            <strong className="font-extrabold text-[#caa77b]">
                              {children}
                            </strong>
                          ),
                          ul: ({ children }) => (
                            <ul className="list-disc pl-4 mb-1.5 space-y-1">
                              {children}
                            </ul>
                          ),
                          ol: ({ children }) => (
                            <ol className="list-decimal pl-4 mb-1.5 space-y-1">
                              {children}
                            </ol>
                          ),
                        }}
                      >
                        {msg.text}
                      </Markdown>
                    )}
                  </div>
                </div>
              );
            })}

            {isAksakalLoading && (
              <div className="flex items-start">
                <div className="bg-[#661a21] text-[#fff5e4] rounded-2xl px-4 py-3 text-xs flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#caa77b] animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-[#caa77b] animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-[#caa77b] animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}

            <div ref={aksakalEndRef} />
          </div>

          {/* Quick Questions + Input */}
          <div className="p-3.5 bg-white border-t border-[#f5e6e0] space-y-2 shrink-0">
            <div className="flex flex-wrap gap-1.5">
              {[
                "Какие устуканы у барана и коня?",
                "Сколько чистого мяса с коня 420 кг?",
              ].map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendAksakal(q)}
                  className="px-2.5 py-1 rounded-full bg-[#f5e6e0] hover:bg-[#edd8d0] text-[#280e12] text-[10.5px] font-medium cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendAksakal();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={aksakalInput}
                onChange={(e) => setAksakalInput(e.target.value)}
                placeholder="Напишите сообщение Аксакалу..."
                className="flex-1 bg-[#f5e6e0] rounded-2xl px-4 py-2.5 text-xs text-[#280e12] placeholder-[#91653d] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isAksakalLoading || !aksakalInput.trim()}
                className="w-10 h-10 rounded-full bg-[#661a21] hover:bg-[#280e12] disabled:opacity-50 text-[#fff5e4] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </aside>
      )}

      {/* ===================================================================
          4. DESKTOP WIDE LOT DETAIL & VETERINARY REPORT MODAL (Screens 04 & 05)
         =================================================================== */}
      {inspectedLot && (
        <div
          className="fixed inset-0 z-50 bg-[#280e12]/70 backdrop-blur-xs flex items-center justify-center p-6"
          onClick={() => setInspectedLot(null)}
        >
          <div
            className="bg-white rounded-[36px] max-w-4xl w-full overflow-hidden shadow-2xl grid grid-cols-12 max-h-[88vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left 6 Columns: Interactive Gallery + Video Inspection Preview */}
            <div className="col-span-6 bg-[#f5e6e0]/50 p-6 flex flex-col justify-between space-y-4">
              {(() => {
                const primary = getLivestockImage(
                  inspectedLot.titleRu || inspectedLot.title,
                  inspectedLot.imageUrl
                );
                const gallery = [
                  primary,
                  TORQU_IMAGES.horsePasture,
                  TORQU_IMAGES.bullBarn,
                  TORQU_IMAGES.sheepFlock,
                ];
                return (
                  <div className="space-y-3">
                    <PhotoPlaceholder
                      src={gallery[lotSlideIndex % gallery.length]}
                      alt={inspectedLot.titleRu || inspectedLot.title}
                      scrim
                      rounded="rounded-[24px]"
                      className="w-full h-72 p-4 flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#fff5e4]/95 text-[#280e12] text-xs font-bold">
                          <Check className="w-3.5 h-3.5 text-[#661a21]" />
                          <span>Проверено Torqu</span>
                        </span>

                        {userRole === "buyer" && (
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(inspectedLot.id)}
                            className="w-9 h-9 rounded-full bg-[#fff5e4]/95 flex items-center justify-center cursor-pointer"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                favoriteIds.includes(inspectedLot.id)
                                  ? "fill-[#661a21] text-[#661a21]"
                                  : "text-[#280e12]"
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      <div className="text-xs font-bold text-[#fff5e4] drop-shadow-xs self-start">
                        {inspectedLot.location}
                      </div>
                    </PhotoPlaceholder>

                    {/* 4 Thumbnail Selector */}
                    <div className="grid grid-cols-4 gap-2.5">
                      {gallery.map((imgUrl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setLotSlideIndex(idx)}
                          className={`h-16 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                            lotSlideIndex === idx
                              ? "border-[#661a21] scale-[1.02]"
                              : "border-transparent opacity-70 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Video Inspection Slot (Screen 05) */}
              <PhotoPlaceholder
                src={getLivestockImage(
                  inspectedLot.titleRu || inspectedLot.title,
                  inspectedLot.imageUrl
                )}
                alt="Видео осмотра"
                scrim
                rounded="rounded-2xl"
                className="w-full h-24 p-3 flex flex-col justify-between"
              >
                <div className="flex-1 flex items-center justify-center">
                  <div className="w-9 h-9 rounded-full bg-[#fff5e4]/95 text-[#661a21] flex items-center justify-center shadow-md">
                    <Play className="w-4 h-4 fill-[#661a21] ml-0.5" />
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#fff5e4]">
                  <span>Видео осмотра инспектора · 1:24</span>
                  <span className="font-mono">
                    {inspectedLot.reportNumber || "№ 1042"}
                  </span>
                </div>
              </PhotoPlaceholder>
            </div>

            {/* Right 6 Columns: Lot Specs OR Veterinary Report Tab */}
            <div className="col-span-6 p-7 flex flex-col justify-between overflow-y-auto text-left space-y-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex bg-[#f5e6e0] p-1 rounded-xl mb-2">
                      <button
                        type="button"
                        onClick={() => setShowVetReportTab(false)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          !showVetReportTab
                            ? "bg-[#661a21] text-[#fff5e4]"
                            : "text-[#280e12]"
                        }`}
                      >
                        Карточка лота
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowVetReportTab(true)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          showVetReportTab
                            ? "bg-[#661a21] text-[#fff5e4]"
                            : "text-[#280e12]"
                        }`}
                      >
                        Отчёт о проверке
                      </button>
                    </div>

                    <h2 className="text-2xl font-extrabold text-[#280e12]">
                      {inspectedLot.titleRu || inspectedLot.title}
                    </h2>
                    <p className="text-xs text-[#91653d] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#661a21]" />
                      <span>{inspectedLot.location}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setInspectedLot(null)}
                    className="w-9 h-9 rounded-full bg-[#f5e6e0] text-[#280e12] flex items-center justify-center hover:bg-[#edd8d0] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {!showVetReportTab ? (
                  <>
                    <div className="bg-[#f5e6e0] rounded-2xl p-4 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#91653d] block">
                          ЦЕНА ЗА ГОЛОВУ
                        </span>
                        <strong className="text-2xl font-extrabold text-[#661a21] tabular-nums">
                          {inspectedLot.priceKgs.toLocaleString("ru-RU")} с
                        </strong>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold uppercase text-[#91653d] block">
                          ИТОГО С ДОСТАВКОЙ
                        </span>
                        <strong className="text-lg font-extrabold text-[#280e12] tabular-nums">
                          ≈{" "}
                          {(
                            inspectedLot.priceKgs +
                            (inspectedLot.deliveryFeeKgs ?? 6500)
                          ).toLocaleString("ru-RU")}{" "}
                          с
                        </strong>
                      </div>
                    </div>

                    {/* Maroon Inspection Banner */}
                    <button
                      type="button"
                      onClick={() => setShowVetReportTab(true)}
                      className="w-full bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] rounded-2xl p-3.5 flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3 text-left">
                        <ShieldCheck className="w-5 h-5 text-[#caa77b]" />
                        <div>
                          <div className="text-xs font-bold">
                            Проверено Torqu ·{" "}
                            {inspectedLot.reportNumber || "№ 1042"}
                          </div>
                          <div className="text-[11px] text-[#caa77b]">
                            Инспектор {inspectedLot.vetInspector} ·{" "}
                            {inspectedLot.inspectionDate || "28.10.2026"}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#caa77b] flex items-center gap-1">
                        <span>Открыть отчёт</span>
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </button>

                    {/* 3-Column Specs */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="bg-[#f5e6e0] rounded-2xl p-3">
                        <span className="block text-[9px] font-bold uppercase text-[#91653d]">
                          ВОЗРАСТ
                        </span>
                        <strong className="text-sm font-extrabold text-[#280e12]">
                          {inspectedLot.age}
                        </strong>
                      </div>
                      <div className="bg-[#f5e6e0] rounded-2xl p-3">
                        <span className="block text-[9px] font-bold uppercase text-[#91653d]">
                          ЖИВОЙ ВЕС
                        </span>
                        <strong className="text-sm font-extrabold text-[#280e12] tabular-nums">
                          {inspectedLot.liveWeightKg} кг
                        </strong>
                      </div>
                      <div className="bg-[#f5e6e0] rounded-2xl p-3">
                        <span className="block text-[9px] font-bold uppercase text-[#91653d]">
                          ЧИСТЫЙ ВЫХОД
                        </span>
                        <strong className="text-sm font-extrabold text-[#280e12] tabular-nums">
                          ~{inspectedLot.cleanMeatKg} кг
                        </strong>
                      </div>
                    </div>

                    {/* Seller Farm Card */}
                    <div className="bg-[#f5e6e0] rounded-2xl p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-extrabold text-[#280e12]">
                          {inspectedLot.seller.farmName}
                        </div>
                        <div className="text-[11px] text-[#91653d] flex items-center gap-1 mt-0.5">
                          <Star className="w-3.5 h-3.5 fill-[#caa77b] text-[#caa77b]" />
                          <strong className="text-[#280e12]">
                            {inspectedLot.rating.toFixed(1)}
                          </strong>
                          <span>
                            · {inspectedLot.seller.dealsCompleted} сделок · на
                            Torqu с {inspectedLot.seller.memberSince}
                          </span>
                        </div>
                      </div>

                      {userRole === "buyer" && (
                        <button
                          type="button"
                          onClick={() => {
                            const target = inspectedLot;
                            setInspectedLot(null);
                            onOpenSellerChatFromLot(target);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#661a21] text-[#661a21] hover:text-white font-bold text-xs transition-colors cursor-pointer"
                        >
                          Написать фермеру
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  /* Veterinary Inspection Checklist (Screen 05) */
                  <div className="space-y-2">
                    {[
                      {
                        title: "Ветеринарный паспорт",
                        sub: "Прививки актуальны",
                        val: "Проверено",
                      },
                      {
                        title: "Бирка и идентификация",
                        sub: "Совпадает с документами",
                        val: inspectedLot.vetCertificateNumber,
                      },
                      {
                        title: "Вес на фермерских весах",
                        sub: "Взвешивание при инспекторе",
                        val: `${inspectedLot.liveWeightKg} кг`,
                      },
                      {
                        title: "Возраст по зубам",
                        sub: "Соответствует заявленному",
                        val: inspectedLot.age,
                      },
                      {
                        title: "Осмотр здоровья",
                        sub: "Признаков болезней нет",
                        val: inspectedLot.bodyConditionScore,
                      },
                    ].map((row, idx) => (
                      <div
                        key={idx}
                        className="bg-[#f5e6e0] rounded-2xl px-4 py-2.5 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-full bg-white text-[#661a21] flex items-center justify-center">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                          <div>
                            <div className="text-xs font-bold text-[#280e12]">
                              {row.title}
                            </div>
                            <div className="text-[10px] text-[#91653d]">
                              {row.sub}
                            </div>
                          </div>
                        </div>
                        <strong className="text-xs font-extrabold text-[#661a21] tabular-nums">
                          {row.val}
                        </strong>
                      </div>
                    ))}

                    {pdfSavedNotice && (
                      <div className="bg-[#e3f1e8] text-[#28664b] rounded-xl px-3.5 py-2 text-xs font-bold">
                        ✓ Ветеринарный отчёт{" "}
                        {inspectedLot.reportNumber || "№ 1042"} сохранён в PDF
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Action Bar */}
              <div className="pt-3 border-t border-[#f5e6e0] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowVetReportTab(true);
                    setPdfSavedNotice(true);
                  }}
                  className="px-4 py-3 rounded-2xl bg-[#f5e6e0] hover:bg-[#edd8d0] text-[#280e12] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#661a21]" />
                  <span>PDF отчёт</span>
                </button>

                {userRole === "buyer" ? (
                  <button
                    type="button"
                    onClick={() => {
                      const target = inspectedLot;
                      setInspectedLot(null);
                      onBuyLivestock(target);
                    }}
                    className="flex-1 py-3 px-6 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <span>
                      Купить с доставкой (≈{" "}
                      {(
                        inspectedLot.priceKgs +
                        (inspectedLot.deliveryFeeKgs ?? 6500)
                      ).toLocaleString("ru-RU")}{" "}
                      с)
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setInspectedLot(null)}
                    className="flex-1 py-3 px-6 rounded-2xl bg-[#661a21] text-[#fff5e4] font-bold text-xs cursor-pointer"
                  >
                    Закрыть предпросмотр
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
