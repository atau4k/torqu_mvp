import React, { useState } from "react";
import { Header } from "./components/Header";
import { MarketplaceView } from "./components/MarketplaceView";
import { AksakalChatModal } from "./components/AksakalChatModal";
import { LivestockDetailModal } from "./components/LivestockDetailModal";
import { VetVerificationModal } from "./components/VetVerificationModal";
import { SellerDashboard } from "./components/SellerDashboard";
import { OrdersView } from "./components/OrdersView";
import { AddLivestockModal } from "./components/AddLivestockModal";
import { RegistrationModal } from "./components/RegistrationModal";
import { ProfileView } from "./components/ProfileView";
import { FarmerOrdersView } from "./components/FarmerOrdersView";
import { FarmerLivestockManager } from "./components/FarmerLivestockManager";
import { SellerChatsView } from "./components/SellerChatsView";
import { DesktopNativeApp } from "./components/DesktopNativeApp";
import { EscrowCheckoutModal } from "./components/EscrowCheckoutModal";
import { GeminiSparkIcon, TORQU_IMAGES } from "./components/BrandAssets";
import { getUI } from "./utils/i18n";
import {
  Livestock,
  Language,
  OrderItem,
  UserProfile,
  UserRole,
  SellerChatThread,
} from "./types";
import {
  LayoutGrid,
  MessageCircle,
  User,
  Home,
  List,
  Package,
} from "lucide-react";

const INITIAL_LIVESTOCK: Livestock[] = [
  {
    id: "live-1",
    title: "Жеребец, 4 года",
    titleRu: "Жеребец, 4 года",
    titleKy: "Айгыр, 4 жаш",
    category: "horses",
    breed: "Кыргызская порода",
    liveWeightKg: 420,
    cleanMeatKg: 235,
    priceKgs: 185000,
    region: "Issyk-Kul",
    regionKy: "Ысык-Көл",
    regionRu: "Иссык-Куль",
    location: "Иссык-Куль · Чолпон-Ата",
    imageUrl: TORQU_IMAGES.stallionBarn,
    verified: true,
    vetCertificateNumber: "KG-VET-2026-1042",
    earTagNumber: "KG-IK-1042",
    vetInspector: "А. Токтогулов",
    inspectionDate: "28.10.2026",
    reportNumber: "№ 1042",
    deliveryFeeKgs: 6500,
    bodyConditionScore: "9.0 / 10",
    healthStatus: "Признаков болезней нет",
    age: "4 года",
    videoCount: 5,
    ustukanCount: 24,
    eventSuitability: ["Той", "Куран окутуу", "Аш", "Кудай тамак"],
    rating: 4.9,
    reviewCount: 38,
    seller: {
      id: "seller-1",
      name: "Азамат Бектуров",
      farmName: "Ферма «Ак-Булак»",
      trustScore: 4.9,
      dealsCompleted: 38,
      memberSince: "2026",
      phone: "+996 700 889 911",
      badge: "Проверено Torqu",
      isVerifiedSupplier: true,
    },
    vaccines: [
      { name: "Ветеринарный паспорт", date: "28.10.2026", status: "valid" },
    ],
  },
  {
    id: "live-2",
    title: "Овцы, 12 голов",
    titleRu: "Овцы, 12 голов",
    titleKy: "Койлор, 12 баш",
    category: "sheep",
    breed: "Арашанская порода",
    liveWeightKg: 65,
    cleanMeatKg: 35,
    priceKgs: 9800,
    region: "Chuy",
    regionKy: "Чүй",
    regionRu: "Чуй",
    location: "Чуйская область · Сокулук",
    imageUrl: TORQU_IMAGES.sheepFlock,
    verified: true,
    vetCertificateNumber: "KG-VET-2026-1048",
    earTagNumber: "KG-CH-1048",
    vetInspector: "А. Токтогулов",
    inspectionDate: "29.10.2026",
    reportNumber: "№ 1048",
    deliveryFeeKgs: 3500,
    bodyConditionScore: "9.2 / 10",
    healthStatus: "Признаков болезней нет",
    age: "2 года",
    videoCount: 4,
    ustukanCount: 12,
    eventSuitability: ["Той", "Туулган кун", "Куран окутуу", "Кудай тамак"],
    rating: 4.9,
    reviewCount: 31,
    seller: {
      id: "seller-2",
      name: "Таалайбек Жолдошов",
      farmName: "Ферма «Ак-Булак»",
      trustScore: 4.9,
      dealsCompleted: 54,
      memberSince: "2025",
      phone: "+996 550 991 100",
      badge: "Проверено Torqu",
      isVerifiedSupplier: true,
    },
    vaccines: [
      { name: "Ветеринарный паспорт", date: "29.10.2026", status: "valid" },
    ],
  },
  {
    id: "live-5",
    title: "Кочкор Арашан, 2 года",
    titleRu: "Кочкор Арашан, 2 года",
    titleKy: "Арашан кочкор, 2 жаш",
    category: "sheep",
    breed: "Арашанская порода",
    liveWeightKg: 74,
    cleanMeatKg: 40,
    priceKgs: 14500,
    region: "Chuy",
    regionKy: "Чүй",
    regionRu: "Чуй",
    location: "Чуйская область · Кант",
    imageUrl: TORQU_IMAGES.sheepFlock,
    verified: true,
    vetCertificateNumber: "KG-VET-2026-1074",
    earTagNumber: "KG-CH-1074",
    vetInspector: "А. Токтогулов",
    inspectionDate: "30.10.2026",
    reportNumber: "№ 1074",
    deliveryFeeKgs: 2500,
    bodyConditionScore: "9.4 / 10",
    healthStatus: "Признаков болезней нет",
    age: "2 года",
    videoCount: 3,
    ustukanCount: 12,
    eventSuitability: ["Той", "Кудай тамак", "Туулган кун"],
    rating: 5.0,
    reviewCount: 27,
    seller: {
      id: "seller-5",
      name: "Уланбек Сыдыков",
      farmName: "Ферма «Кант Береке»",
      trustScore: 5.0,
      dealsCompleted: 46,
      memberSince: "2025",
      phone: "+996 500 778 899",
      badge: "Проверено Torqu",
      isVerifiedSupplier: true,
    },
    vaccines: [
      { name: "Ветеринарный паспорт", date: "30.10.2026", status: "valid" },
    ],
  },
  {
    id: "live-3",
    title: "Бычок, 2 года",
    titleRu: "Бычок, 2 года",
    titleKy: "Букачар, 2 жаш",
    category: "bulls",
    breed: "Ала-Тоо",
    liveWeightKg: 360,
    cleanMeatKg: 195,
    priceKgs: 142000,
    region: "Naryn",
    regionKy: "Нарын",
    regionRu: "Нарын",
    location: "Нарын · Ат-Башы",
    imageUrl: TORQU_IMAGES.bullBarn,
    verified: true,
    vetCertificateNumber: "KG-VET-2026-1055",
    earTagNumber: "KG-NR-1055",
    vetInspector: "Б. Касымов",
    inspectionDate: "27.10.2026",
    reportNumber: "№ 1055",
    deliveryFeeKgs: 5500,
    bodyConditionScore: "8.8 / 10",
    healthStatus: "Признаков болезней нет",
    age: "2 года",
    videoCount: 3,
    ustukanCount: 14,
    eventSuitability: ["Той", "Куран окутуу", "Кудай тамак"],
    rating: 4.8,
    reviewCount: 23,
    seller: {
      id: "seller-3",
      name: "Бакытбек Асанов",
      farmName: "Ферма «Сокулук Береке»",
      trustScore: 4.8,
      dealsCompleted: 64,
      memberSince: "2024",
      phone: "+996 700 889 911",
      badge: "Проверено Torqu",
      isVerifiedSupplier: true,
    },
    vaccines: [
      { name: "Ветеринарный паспорт", date: "27.10.2026", status: "valid" },
    ],
  },
  {
    id: "live-4",
    title: "Козы, 5 голов",
    titleRu: "Козы, 5 голов",
    titleKy: "Эчкилер, 5 баш",
    category: "goats",
    breed: "Горная порода",
    liveWeightKg: 48,
    cleanMeatKg: 24,
    priceKgs: 7500,
    region: "Talas",
    regionKy: "Талас",
    regionRu: "Талас",
    location: "Талас · Бакай-Ата",
    imageUrl: TORQU_IMAGES.goatFlock,
    verified: true,
    vetCertificateNumber: "KG-VET-2026-1061",
    earTagNumber: "KG-TL-1061",
    vetInspector: "А. Токтогулов",
    inspectionDate: "26.10.2026",
    reportNumber: "№ 1061",
    deliveryFeeKgs: 3000,
    bodyConditionScore: "8.6 / 10",
    healthStatus: "Признаков болезней нет",
    age: "2 года",
    videoCount: 2,
    ustukanCount: 12,
    eventSuitability: ["Туулган кун", "Кудай тамак"],
    rating: 4.7,
    reviewCount: 19,
    seller: {
      id: "seller-4",
      name: "Нурлан Касымов",
      farmName: "Ферма «Талас Арашан»",
      trustScore: 4.7,
      dealsCompleted: 29,
      memberSince: "2025",
      phone: "+996 772 443 211",
      badge: "Проверено Torqu",
      isVerifiedSupplier: true,
    },
    vaccines: [
      { name: "Ветеринарный паспорт", date: "26.10.2026", status: "valid" },
    ],
  },
];

const INITIAL_SELLER_THREADS: SellerChatThread[] = [
  {
    id: "thread-1",
    sellerId: "seller-1",
    farmName: "Ферма «Ак-Булак»",
    farmerInitials: "АБ",
    livestockId: "live-1",
    livestockTitle: "Жеребец, 4 года",
    priceKgs: 185000,
    unreadCount: 1,
    messages: [
      {
        id: "m-1",
        sender: "buyer",
        text: "Здравствуйте! Жеребец 420 кг — это точный вес на весах?",
        timestamp: "14:10",
      },
      {
        id: "m-2",
        sender: "seller",
        text: "Добрый день! Да, инспектор А. Токтогулов взвесил на фермерских весах 28 октября (отчёт № 1042). Упитанность отличная, на казы выйдет богато.",
        timestamp: "14:12",
      },
    ],
  },
  {
    id: "thread-2",
    sellerId: "seller-3",
    farmName: "Ферма «Сокулук Береке»",
    farmerInitials: "СБ",
    livestockId: "live-3",
    livestockTitle: "Бычок, 2 года",
    priceKgs: 142000,
    unreadCount: 0,
    messages: [
      {
        id: "m-3",
        sender: "buyer",
        text: "Здравствуйте, возможна ли доставка до мкр Джал в Бишкеке?",
        timestamp: "Вчера",
      },
      {
        id: "m-4",
        sender: "seller",
        text: "Здравствуйте! Да, возможна доставка прямо по адресу со всеми ветдокументами.",
        timestamp: "Вчера",
      },
    ],
  },
];

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem("torqu_user_profile");
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return null;
  });

  // Screen 01 · Вход opens first if no profile is saved
  const [isRegistrationOpen, setIsRegistrationOpen] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("torqu_user_profile");
      return !saved;
    } catch {
      return true;
    }
  });

  const userRole: UserRole = userProfile?.role || "buyer";

  const [activeTab, setActiveTab] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("torqu_user_profile");
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.role === "seller" ? "farmer_dashboard" : "catalog";
      }
    } catch {
      // ignore
    }
    return "catalog";
  });

  // Persisted KY / RU language state
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem("torqu_language");
      if (saved === "ky" || saved === "ru") return saved;
    } catch {
      // ignore
    }
    return "ru";
  });
  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("torqu_language", lang);
      document.documentElement.lang = lang;
    } catch {
      // ignore
    }
  };
  const ui = getUI(language);

  const [livestockList, setLivestockList] =
    useState<Livestock[]>(INITIAL_LIVESTOCK);

  // Favorites merged inside Catalog
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("torqu_favorites");
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return ["live-1"];
  });

  const handleToggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem("torqu_favorites", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Seller Chat Threads State
  const [sellerThreads, setSellerThreads] = useState<SellerChatThread[]>(
    INITIAL_SELLER_THREADS
  );
  const [activeSellerThreadId, setActiveSellerThreadId] = useState<
    string | null
  >(null);

  const [orders, setOrders] = useState<OrderItem[]>([
    {
      id: "1042",
      livestockId: "live-1",
      livestockTitle: "Жеребец, 4 года",
      livestockCategory: "horses",
      priceKgs: 185000,
      deliveryFee: 6500,
      totalAmount: 191500,
      buyerName: "Покупатель Torqu",
      buyerPhone: "+996 700 000 000",
      sellerName: "Ферма «Ак-Булак»",
      sellerPhone: "+996 700 889 911",
      status: "Confirmed",
      escrowStatus: "Деньги у Torqu, пока вы не подтвердите приёмку",
      deliveryType: "Доставка",
      deliveryAddress: "г. Бишкек, мкр Джал, 12",
      eventDate: "3 ноя",
      eventType: "Доставка",
      vetInspectionVerified: true,
      certificateNumber: "KG-VET-2026-1042",
      createdAt: "2026-10-28",
    },
  ]);

  const handleRoleChange = (newRole: UserRole) => {
    const updated: UserProfile = userProfile
      ? { ...userProfile, role: newRole }
      : {
          id: "usr-" + Date.now(),
          name:
            newRole === "seller" ? "Ферма «Ак-Булак»" : "Покупатель Torqu",
          phone: "+996 700 000 000",
          role: newRole,
          region: "Чуйская область",
          farmName: newRole === "seller" ? "Ферма «Ак-Булак»" : undefined,
          registeredAt: new Date().toISOString().split("T")[0],
        };

    setUserProfile(updated);
    try {
      localStorage.setItem("torqu_user_profile", JSON.stringify(updated));
    } catch {
      // ignore
    }

    if (newRole === "seller") {
      setActiveTab("farmer_dashboard");
    } else {
      setActiveTab("catalog");
    }
  };

  const handleRegister = (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    try {
      localStorage.setItem("torqu_user_profile", JSON.stringify(newProfile));
    } catch {
      // ignore
    }
    setIsRegistrationOpen(false);
    if (newProfile.role === "seller") {
      setActiveTab("farmer_dashboard");
    } else {
      setActiveTab("catalog");
    }
  };

  const handleLogout = () => {
    setIsRegistrationOpen(true);
  };

  // Modals & Screen Transitions
  const [selectedLivestock, setSelectedLivestock] = useState<Livestock | null>(
    null
  );
  const [inspectedLivestock, setInspectedLivestock] =
    useState<Livestock | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInitialPrompt, setChatInitialPrompt] = useState<
    string | undefined
  >(undefined);
  const [isVetModalOpen, setIsVetModalOpen] = useState(false);
  const [vetInitialCert, setVetInitialCert] = useState<string | undefined>(
    "KG-VET-2026-1042"
  );
  const [isAddLivestockOpen, setIsAddLivestockOpen] = useState(false);
  const [checkoutLivestock, setCheckoutLivestock] = useState<Livestock | null>(
    null
  );

  // Buying a lot opens the upgraded Torqu Checkout (inline address, slaughter/ustukan breakdown, escrow info, tracking screen)
  const handleBuyLivestock = (item: Livestock) => {
    setSelectedLivestock(null);
    setIsVetModalOpen(false);
    setCheckoutLivestock(item);
  };

  const handleOrderCompleted = (newOrder: OrderItem) => {
    setOrders((prev) => [newOrder, ...prev]);
  };

  // Open direct chat with a seller from Screen 04 (only when clicking the chat icon next to the farm)
  const handleOpenSellerChatFromLot = (item: Livestock) => {
    setSelectedLivestock(null);
    if (userRole === "seller") {
      return;
    }
    const existing = sellerThreads.find((t) => t.livestockId === item.id);
    if (existing) {
      setActiveSellerThreadId(existing.id);
    } else {
      const initials = item.seller.farmName
        .replace(/[«»"']/g, "")
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase();
      const newThread: SellerChatThread = {
        id: "thread-" + Date.now(),
        sellerId: item.seller.id,
        farmName: item.seller.farmName,
        farmerInitials: initials || "АБ",
        livestockId: item.id,
        livestockTitle: item.titleRu || item.title,
        priceKgs: item.priceKgs,
        unreadCount: 0,
        messages: [
          {
            id: "m-welcome-" + Date.now(),
            sender: "seller",
            text: `Здравствуйте! Вы интересуетесь лотом «${
              item.titleRu || item.title
            }» (${item.liveWeightKg} кг). Задавайте любые вопросы по скоту и осмотру.`,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ],
      };
      setSellerThreads((prev) => [newThread, ...prev]);
      setActiveSellerThreadId(newThread.id);
    }
    setActiveTab("chats");
  };

  const handleSendSellerMessage = (threadId: string, text: string) => {
    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setSellerThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          unreadCount: 0,
          messages: [
            ...t.messages,
            {
              id: "msg-b-" + Date.now(),
              sender: "buyer",
              text,
              timestamp: now,
            },
            {
              id: "msg-s-" + (Date.now() + 1),
              sender: "seller",
              text: "Принято! Скот прошёл проверку инспектора Torqu, все документы и бирка совпадают. Можем подготовить к отправке в удобный для вас день.",
              timestamp: now,
            },
          ],
        };
      })
    );
  };

  const handleOpenChat = (prompt?: string) => {
    setChatInitialPrompt(prompt);
    setIsChatOpen(true);
  };

  const handleOpenVetModal = (certNum?: string, item?: Livestock) => {
    if (certNum) setVetInitialCert(certNum);
    if (item) setInspectedLivestock(item);
    setIsVetModalOpen(true);
  };

  const handleLivestockAdded = (newAnimal: Livestock) => {
    setLivestockList((prev) => [newAnimal, ...prev]);
    setActiveTab("farmer_livestock");
  };

  const unreadSellerCount = sellerThreads.reduce(
    (acc, t) => acc + t.unreadCount,
    0
  );

  return (
    <div className="min-h-screen bg-[#fff5e4] text-[#280e12]">
      {/* ================= DESKTOP-NATIVE UI (>= 1024px) ================= */}
      <DesktopNativeApp
        userRole={userRole}
        userProfile={userProfile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        livestockList={livestockList}
        favoriteIds={favoriteIds}
        onToggleFavorite={handleToggleFavorite}
        orders={orders}
        sellerThreads={sellerThreads}
        activeSellerThreadId={activeSellerThreadId}
        onSelectSellerThread={(id) => {
          setActiveSellerThreadId(id);
          if (id) {
            setSellerThreads((prev) =>
              prev.map((t) => (t.id === id ? { ...t, unreadCount: 0 } : t))
            );
          }
        }}
        onSendSellerMessage={handleSendSellerMessage}
        onBuyLivestock={handleBuyLivestock}
        onOpenSellerChatFromLot={handleOpenSellerChatFromLot}
        onRoleChange={handleRoleChange}
        onOpenRegistration={() => setIsRegistrationOpen(true)}
        onOpenAddLivestock={() => setIsAddLivestockOpen(true)}
        onLogout={handleLogout}
      />

      {/* ================= PHONE / MOBILE UI (< 1024px) ================= */}
      <div className="lg:hidden min-h-screen bg-[radial-gradient(circle_at_top_right,#f5e4d7_0%,#fff5e4_45%,#f9eee2_100%)] text-[#280e12] flex flex-col overflow-x-hidden">
        {/* Top Header (Logo + KY/RU Language Switch + Login) */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          language={language}
          onLanguageChange={setLanguage}
          setLanguage={setLanguage}
          userRole={userRole}
          onRoleChange={handleRoleChange}
          userProfile={userProfile}
          onOpenRegistration={() => setIsRegistrationOpen(true)}
          onOpenVetModal={() => handleOpenVetModal()}
        />

        {/* Main Content Container */}
        <main className="flex-1 max-w-[440px] sm:max-w-3xl w-full mx-auto px-4 pt-3 pb-36">
          {userRole === "buyer" ? (
            /* ================= BUYER INTERFACE ================= */
            <>
              {!["orders", "chats", "profile"].includes(activeTab) && (
                <MarketplaceView
                  livestockList={livestockList}
                  onSelectLivestock={(item) => setSelectedLivestock(item)}
                  language={language}
                  onOpenVetModal={() => handleOpenVetModal()}
                  favoriteIds={favoriteIds}
                  onToggleFavorite={handleToggleFavorite}
                  userRegion={userProfile?.region || "Чуйская область"}
                />
              )}

            {activeTab === "orders" && (
              <OrdersView
                orders={orders}
                language={language}
                onOpenVetModal={(cert) => handleOpenVetModal(cert, livestockList[0])}
              />
            )}

            {activeTab === "chats" && (
              <SellerChatsView
                threads={sellerThreads}
                activeThreadId={activeSellerThreadId}
                onSelectThread={(id) => {
                  setActiveSellerThreadId(id);
                  if (id) {
                    setSellerThreads((prev) =>
                      prev.map((t) =>
                        t.id === id ? { ...t, unreadCount: 0 } : t
                      )
                    );
                  }
                }}
                onSendMessage={handleSendSellerMessage}
                onOpenLot={(lotId) => {
                  const found = livestockList.find((l) => l.id === lotId);
                  if (found) setSelectedLivestock(found);
                }}
                livestockList={livestockList}
                language={language}
              />
            )}

            {activeTab === "profile" && (
              <ProfileView
                userProfile={
                  userProfile || {
                    id: "buyer-default",
                    name: language === "ky" ? "Сатып алуучу Torqu" : "Покупатель Torqu",
                    phone: "+996 700 000 000",
                    role: "buyer",
                    region: "Чуйская область",
                    preferredEvent: "Той · 150 гостей",
                    registeredAt: "2026-10-28",
                  }
                }
                language={language}
                onLanguageChange={setLanguage}
                onBack={() => setActiveTab("catalog")}
                orders={orders}
                livestockList={livestockList}
                onSwitchRole={() => handleRoleChange("seller")}
                onEditProfile={() => setIsRegistrationOpen(true)}
                onLogout={handleLogout}
              />
            )}
          </>
        ) : (
          /* ================= SELLER / FARMER INTERFACE (Screens 09 & 10) ================= */
          <>
            {!["farmer_livestock", "farmer_orders", "profile"].includes(activeTab) && (
              <SellerDashboard
                language={language}
                onOpenAddModal={() => setIsAddLivestockOpen(true)}
                orders={orders}
                livestockList={livestockList}
                onSelectLivestock={(item) => setSelectedLivestock(item)}
              />
            )}

            {activeTab === "farmer_livestock" && (
              <FarmerLivestockManager
                livestockList={livestockList}
                language={language}
                onOpenAddModal={() => setIsAddLivestockOpen(true)}
                onSelectLivestock={(item) => setSelectedLivestock(item)}
                userProfile={userProfile || undefined}
              />
            )}

            {activeTab === "farmer_orders" && (
              <FarmerOrdersView
                orders={orders}
                language={language}
                userProfile={userProfile || undefined}
              />
            )}

            {activeTab === "profile" && (
              <ProfileView
                userProfile={
                  userProfile || {
                    id: "seller-default",
                    name: "Азамат Бектуров",
                    phone: "+996 700 000 000",
                    role: "seller",
                    region: "Иссык-Куль",
                    farmName: "Ферма «Ак-Булак»",
                    registeredAt: "2026-10-28",
                  }
                }
                language={language}
                onLanguageChange={setLanguage}
                onBack={() => setActiveTab("farmer_dashboard")}
                orders={orders}
                livestockList={livestockList}
                onSwitchRole={() => handleRoleChange("buyer")}
                onEditProfile={() => setIsRegistrationOpen(true)}
                onLogout={handleLogout}
                onOpenAddLivestock={() => setIsAddLivestockOpen(true)}
              />
            )}
          </>
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav
        aria-label="Нижняя навигация"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md pt-2.5 px-3 pb-[calc(0.65rem+env(safe-area-inset-bottom,0px))] sm:pb-2.5 shadow-[0_-4px_20px_rgba(40,14,18,0.06)]"
      >
        <div
          className={`max-w-[440px] mx-auto grid items-end ${
            userRole === "buyer" ? "grid-cols-5" : "grid-cols-4"
          }`}
        >
          {userRole === "buyer" ? (
            /* Buyer 5-Tab Bar: Каталог (+Избранное), Заказы, [✦ AI-Аксакал], Чаты, Профиль */
            <>
              {(() => {
                const isCatalogActive =
                  activeTab === "catalog" ||
                  activeTab === "home" ||
                  activeTab === "market";
                return (
                  <button
                    id="nav-btn-catalog"
                    type="button"
                    onClick={() => setActiveTab("catalog")}
                    className={`flex flex-col items-center justify-center pt-1 pb-0.5 rounded-xl transition-all cursor-pointer ${
                      isCatalogActive
                        ? "text-[#661a21]"
                        : "text-[#661a21]/75 hover:text-[#661a21]"
                    }`}
                  >
                    <LayoutGrid
                      className="w-[23px] h-[23px]"
                      strokeWidth={isCatalogActive ? 2.5 : 1.75}
                    />
                    <span
                      className={`text-[10.5px] mt-1 leading-none ${
                        isCatalogActive ? "font-extrabold" : "font-normal"
                      }`}
                    >
                      {ui.navCatalog}
                    </span>
                  </button>
                );
              })()}

              {(() => {
                const isOrdersActive = activeTab === "orders";
                return (
                  <button
                    id="nav-btn-orders"
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className={`flex flex-col items-center justify-center pt-1 pb-0.5 rounded-xl transition-all cursor-pointer ${
                      isOrdersActive
                        ? "text-[#661a21]"
                        : "text-[#661a21]/75 hover:text-[#661a21]"
                    }`}
                  >
                    <Package
                      className="w-[23px] h-[23px]"
                      strokeWidth={isOrdersActive ? 2.5 : 1.75}
                    />
                    <span
                      className={`text-[10.5px] mt-1 leading-none ${
                        isOrdersActive ? "font-extrabold" : "font-normal"
                      }`}
                    >
                      {ui.navOrders}
                    </span>
                  </button>
                );
              })()}

              {/* Center Protruding Maroon Circle with Gemini 4-point Star -> Opens Screen 08 (AI-Аксакал) */}
              <button
                id="nav-btn-aksakal-center"
                type="button"
                onClick={() => handleOpenChat()}
                aria-label="AI-Аксакал"
                className="flex flex-col items-center justify-center -mt-8 mb-0.5 group cursor-pointer"
              >
                <div className="w-[58px] h-[58px] rounded-full bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] flex items-center justify-center border-[3.5px] border-white shadow-[0_8px_24px_rgba(102,26,33,0.42)] group-active:scale-[0.98] transition-all">
                  <GeminiSparkIcon className="w-7 h-7" />
                </div>
              </button>

              {/* Right of Center: Seller Chats ("Чаты с продавцами") */}
              {(() => {
                const isChatsActive = activeTab === "chats";
                return (
                  <button
                    id="nav-btn-chats"
                    type="button"
                    onClick={() => setActiveTab("chats")}
                    className={`flex flex-col items-center justify-center pt-1 pb-0.5 rounded-xl transition-all relative cursor-pointer ${
                      isChatsActive
                        ? "text-[#661a21]"
                        : "text-[#661a21]/75 hover:text-[#661a21]"
                    }`}
                  >
                    <MessageCircle
                      className="w-[23px] h-[23px]"
                      strokeWidth={isChatsActive ? 2.5 : 1.75}
                    />
                    <span
                      className={`text-[10.5px] mt-1 leading-none ${
                        isChatsActive ? "font-extrabold" : "font-normal"
                      }`}
                    >
                      {ui.navChats}
                    </span>
                    {unreadSellerCount > 0 && (
                      <span className="absolute top-1 right-1/4 w-2 h-2 rounded-full bg-[#a13949]" />
                    )}
                  </button>
                );
              })()}

              {(() => {
                const isProfileActive = activeTab === "profile";
                return (
                  <button
                    id="nav-btn-profile"
                    type="button"
                    onClick={() => setActiveTab("profile")}
                    className={`flex flex-col items-center justify-center pt-1 pb-0.5 rounded-xl transition-all cursor-pointer ${
                      isProfileActive
                        ? "text-[#661a21]"
                        : "text-[#661a21]/75 hover:text-[#661a21]"
                    }`}
                  >
                    <User
                      className="w-[23px] h-[23px]"
                      strokeWidth={isProfileActive ? 2.5 : 1.75}
                    />
                    <span
                      className={`text-[10.5px] mt-1 leading-none ${
                        isProfileActive ? "font-extrabold" : "font-normal"
                      }`}
                    >
                      {ui.navProfile}
                    </span>
                  </button>
                );
              })()}
            </>
          ) : (
            /* Seller / Farmer 4-Tab Bar (Evenly aligned 4 columns: Главная, Лоты, Заказы, Профиль) */
            <>
              {(() => {
                const isDashActive = activeTab === "farmer_dashboard";
                return (
                  <button
                    id="nav-btn-farmer-dash"
                    type="button"
                    onClick={() => setActiveTab("farmer_dashboard")}
                    className={`flex flex-col items-center justify-center pt-1 pb-0.5 rounded-xl transition-all cursor-pointer ${
                      isDashActive
                        ? "text-[#661a21]"
                        : "text-[#661a21]/75 hover:text-[#661a21]"
                    }`}
                  >
                    <Home
                      className="w-[23px] h-[23px]"
                      strokeWidth={isDashActive ? 2.5 : 1.75}
                    />
                    <span
                      className={`text-[10.5px] mt-1 leading-none ${
                        isDashActive ? "font-extrabold" : "font-normal"
                      }`}
                    >
                      {ui.navHome}
                    </span>
                  </button>
                );
              })()}

              {(() => {
                const isLotsActive = activeTab === "farmer_livestock";
                return (
                  <button
                    id="nav-btn-farmer-lots"
                    type="button"
                    onClick={() => setActiveTab("farmer_livestock")}
                    className={`flex flex-col items-center justify-center pt-1 pb-0.5 rounded-xl transition-all cursor-pointer ${
                      isLotsActive
                        ? "text-[#661a21]"
                        : "text-[#661a21]/75 hover:text-[#661a21]"
                    }`}
                  >
                    <List
                      className="w-[23px] h-[23px]"
                      strokeWidth={isLotsActive ? 2.5 : 1.75}
                    />
                    <span
                      className={`text-[10.5px] mt-1 leading-none ${
                        isLotsActive ? "font-extrabold" : "font-normal"
                      }`}
                    >
                      {ui.navLots}
                    </span>
                  </button>
                );
              })()}

              {(() => {
                const isFarmerOrdersActive = activeTab === "farmer_orders";
                return (
                  <button
                    id="nav-btn-farmer-orders"
                    type="button"
                    onClick={() => setActiveTab("farmer_orders")}
                    className={`flex flex-col items-center justify-center pt-1 pb-0.5 rounded-xl transition-all cursor-pointer ${
                      isFarmerOrdersActive
                        ? "text-[#661a21]"
                        : "text-[#661a21]/75 hover:text-[#661a21]"
                    }`}
                  >
                    <Package
                      className="w-[23px] h-[23px]"
                      strokeWidth={isFarmerOrdersActive ? 2.5 : 1.75}
                    />
                    <span
                      className={`text-[10.5px] mt-1 leading-none ${
                        isFarmerOrdersActive ? "font-extrabold" : "font-normal"
                      }`}
                    >
                      {ui.navOrders}
                    </span>
                  </button>
                );
              })()}

              {(() => {
                const isFarmerProfileActive = activeTab === "profile";
                return (
                  <button
                    id="nav-btn-farmer-profile"
                    type="button"
                    onClick={() => setActiveTab("profile")}
                    className={`flex flex-col items-center justify-center pt-1 pb-0.5 rounded-xl transition-all cursor-pointer ${
                      isFarmerProfileActive
                        ? "text-[#661a21]"
                        : "text-[#661a21]/75 hover:text-[#661a21]"
                    }`}
                  >
                    <User
                      className="w-[23px] h-[23px]"
                      strokeWidth={isFarmerProfileActive ? 2.5 : 1.75}
                    />
                    <span
                      className={`text-[10.5px] mt-1 leading-none ${
                        isFarmerProfileActive ? "font-extrabold" : "font-normal"
                      }`}
                    >
                      {ui.navProfile}
                    </span>
                  </button>
                );
              })()}
            </>
          )}
        </div>
      </nav>
      </div>

      {/* Screen 01 · Вход / Registration Modal */}
      <RegistrationModal
        isOpen={isRegistrationOpen}
        onClose={() => setIsRegistrationOpen(false)}
        language={language}
        onLanguageChange={setLanguage}
        onRegister={handleRegister}
        initialRole={userRole}
        isSwitching={!!userProfile}
      />

      {/* Screen 08 · AI-Аксакал Chat Modal */}
      <AksakalChatModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        language={language}
        initialPrompt={chatInitialPrompt}
        onBrowseLots={() => setActiveTab("catalog")}
      />

      {/* Screen 04 · Карточка лота */}
      <LivestockDetailModal
        livestock={selectedLivestock}
        onClose={() => setSelectedLivestock(null)}
        language={language}
        userRole={userRole}
        userRegion={userProfile?.region || "Чуйская область"}
        isFavorite={
          selectedLivestock
            ? favoriteIds.includes(selectedLivestock.id)
            : false
        }
        onToggleFavorite={handleToggleFavorite}
        onBuyLivestock={handleBuyLivestock}
        onOpenSellerChat={handleOpenSellerChatFromLot}
        onVerifyCertificate={(certNum, item) => {
          setSelectedLivestock(null);
          handleOpenVetModal(certNum, item);
        }}
      />

      {/* Unified Checkout, Cart Breakdown, Escrow Protection & Status Tracking */}
      <EscrowCheckoutModal
        livestock={checkoutLivestock}
        isOpen={!!checkoutLivestock}
        onClose={() => setCheckoutLivestock(null)}
        language={language}
        userProfile={userProfile}
        onOrderCompleted={handleOrderCompleted}
        onOpenSellerChat={handleOpenSellerChatFromLot}
        onGoToOrders={() =>
          setActiveTab(userRole === "seller" ? "farmer_orders" : "orders")
        }
      />

      {/* Screen 05 · Отчёт о проверке */}
      <VetVerificationModal
        isOpen={isVetModalOpen}
        onClose={() => setIsVetModalOpen(false)}
        language={language}
        userRole={userRole}
        initialCertNumber={vetInitialCert}
        livestock={inspectedLivestock || selectedLivestock || livestockList[0]}
        onBuyLivestock={handleBuyLivestock}
      />

      {/* Screen 10 · Новый лот (Farmer Add Lot) */}
      <AddLivestockModal
        isOpen={isAddLivestockOpen}
        onClose={() => setIsAddLivestockOpen(false)}
        language={language}
        onLivestockAdded={handleLivestockAdded}
      />
    </div>
  );
}
