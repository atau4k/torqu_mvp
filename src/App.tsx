import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { EventCalculator } from "./components/EventCalculator";
import { MarketplaceView } from "./components/MarketplaceView";
import { AksakalChatModal } from "./components/AksakalChatModal";
import { LivestockDetailModal } from "./components/LivestockDetailModal";
import { VetVerificationModal } from "./components/VetVerificationModal";
import { EscrowCheckoutModal } from "./components/EscrowCheckoutModal";
import { SellerDashboard } from "./components/SellerDashboard";
import { OrdersView } from "./components/OrdersView";
import { AddLivestockModal } from "./components/AddLivestockModal";
import { RegistrationModal } from "./components/RegistrationModal";
import { ProfileView } from "./components/ProfileView";
import { FarmerOrdersView } from "./components/FarmerOrdersView";
import { FarmerLivestockManager } from "./components/FarmerLivestockManager";
import { AiSetupGuideModal } from "./components/AiSetupGuideModal";
import { Livestock, Language, OrderItem, UserProfile, UserRole } from "./types";
import { TRANSLATIONS } from "./data/culturalData";
import {
  Home,
  ShoppingBag,
  Sparkles,
  ClipboardList,
  Store,
  ShieldCheck,
  LayoutDashboard,
  Layers,
  User,
} from "lucide-react";

// Default initial livestock to guarantee instant rendering before API returns
const INITIAL_LIVESTOCK: Livestock[] = [
  {
    id: "live-1",
    title: "Откормленный бык (3 года) • 180 кг",
    titleKy: "Семиз бука (3 жаш) • 180 кг • Чүй облусу",
    titleRu: "Откормленный бык (3 года) • 180 кг • Чуйская область",
    category: "bulls",
    breed: "Ала-Тоо тукуму (Ala-Too)",
    liveWeightKg: 180,
    cleanMeatKg: 120,
    priceKgs: 142000,
    region: "Chuy Region",
    regionKy: "Чүй облусу",
    regionRu: "Чуйская область",
    location: "Чүй облусу, Сокулук району",
    imageUrl:
      "https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80",
    verified: true,
    vetCertificateNumber: "KG-VET-2026-88412",
    vetInspector: "КР Ветинспекция, Бакытбек А.",
    bodyConditionScore: "8.5 / 10 (Жогорку семиздик)",
    healthStatus: "Мыкты, толук эмделген (Клиникалык таза)",
    age: "3 жаш",
    ustukanCount: 14,
    eventSuitability: ["Кыз узатуу", "Чоң той", "Аш", "Куран окутуу"],
    rating: 4.8,
    reviewCount: 23,
    seller: {
      id: "seller-1",
      name: "Бакытбек Асанов",
      farmName: "«Сокулук Берекеси» КХ",
      trustScore: 4.9,
      dealsCompleted: 64,
      memberSince: "2023",
      phone: "+996 700 889 911",
      badge: "Алтын сатуучу",
      isVerifiedSupplier: true,
    },
    vaccines: [
      { name: "Ящур (FMD)", date: "12.01.2026", status: "valid" },
      { name: "Сибирская язва", date: "10.12.2025", status: "valid" },
      { name: "Бруцеллез", date: "15.01.2026", status: "valid" },
    ],
  },
  {
    id: "live-2",
    title: "Упитанная корова • 160 кг • Иссык-Куль",
    titleKy: "Сүттүү-эттүү семиз уй • 160 кг • Ысык-Көл",
    titleRu: "Упитанная корова • 160 кг • Иссык-Кульская область",
    category: "cows",
    breed: "Аулие-Ата тукуму",
    liveWeightKg: 160,
    cleanMeatKg: 95,
    priceKgs: 115000,
    region: "Issyk-Kul Region",
    regionKy: "Ысык-Көл облусу",
    regionRu: "Иссык-Кульская область",
    location: "Ысык-Көл облусу, Түп району",
    imageUrl:
      "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80",
    verified: true,
    vetCertificateNumber: "KG-VET-2026-73190",
    vetInspector: "КР Ветинспекция, Касымов Н.",
    bodyConditionScore: "8.0 / 10",
    healthStatus: "Мыкты, табигый тоо чөбү менен багылган",
    age: "4 жаш",
    ustukanCount: 12,
    eventSuitability: ["Чоң той", "Куран окутуу"],
    rating: 4.7,
    reviewCount: 18,
    seller: {
      id: "seller-2",
      name: "Нурлан Касымов",
      farmName: "«Көл Чарба» фермердик кооперативи",
      trustScore: 4.8,
      dealsCompleted: 42,
      memberSince: "2022",
      phone: "+996 772 443 211",
      badge: "Ишенимдүү өнөктөш",
      isVerifiedSupplier: true,
    },
    vaccines: [
      { name: "Ящур (FMD)", date: "05.01.2026", status: "valid" },
      { name: "Бруцеллез", date: "20.12.2025", status: "valid" },
    ],
  },
  {
    id: "live-3",
    title: "Баран породы Арашан • 65 кг",
    titleKy: "Арашан кочкору • 65 кг • Талас облусу",
    titleRu: "Баран породы Арашан • 65 кг • Таласская область",
    category: "sheep",
    breed: "Арашан породасы (Элит кочкор)",
    liveWeightKg: 65,
    cleanMeatKg: 38,
    priceKgs: 42000,
    region: "Talas Region",
    regionKy: "Талас облусу",
    regionRu: "Таласская область",
    location: "Талас облусу, Бакай-Ата",
    imageUrl:
      "https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80",
    verified: true,
    vetCertificateNumber: "KG-VET-2026-99214",
    vetInspector: "КР Ветинспекция, Жолдошов Т.",
    bodyConditionScore: "9.2 / 10 (Элиталык куйруктуу)",
    healthStatus: "Санитардык көзөмөлдөн толук өткөн",
    age: "2 жаш",
    ustukanCount: 12,
    eventSuitability: ["Кыз узатуу", "Куран окутуу", "Сүннөт той"],
    rating: 4.9,
    reviewCount: 31,
    seller: {
      id: "seller-3",
      name: "Таалайбек Жолдошов",
      farmName: "«Талас Арашан» племенной репродуктору",
      trustScore: 4.9,
      dealsCompleted: 85,
      memberSince: "2021",
      phone: "+996 550 991 100",
      badge: "Асыл тукум чебери",
      isVerifiedSupplier: true,
    },
    vaccines: [
      { name: "Эктима", date: "10.01.2026", status: "valid" },
      { name: "Бруцеллез", date: "15.01.2026", status: "valid" },
      { name: "Сибирская язва", date: "01.02.2026", status: "valid" },
    ],
  },
  {
    id: "live-4",
    title: "Упитанная кобылица для тоя • 320 кг",
    titleKy: "Семиз байтал (Жылкы) • 320 кг • Нарын облусу",
    titleRu: "Упитанная кобылица для тоя • 320 кг • Нарынская область",
    category: "horses",
    breed: "Кыргыз жылкысы (Теңир-Тоо)",
    liveWeightKg: 320,
    cleanMeatKg: 190,
    priceKgs: 210000,
    region: "Naryn Region",
    regionKy: "Нарын облусу",
    regionRu: "Нарынская область",
    location: "Нарын облусу, Ат-Башы району",
    imageUrl:
      "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=800&q=80",
    verified: true,
    vetCertificateNumber: "KG-VET-2026-44102",
    vetInspector: "КР Ветинспекция, Нарын",
    bodyConditionScore: "9.0 / 10 (Казы-картасы калың)",
    healthStatus: "Таза жайлоодо багылган, ден соолугу бекем",
    age: "4 жаш",
    ustukanCount: 24,
    eventSuitability: ["Чоң той", "Кыз узатуу", "Аш"],
    rating: 5.0,
    reviewCount: 14,
    seller: {
      id: "seller-4",
      name: "Азамат Бектуров",
      farmName: "«Ат-Башы Жайлоосу» КХ",
      trustScore: 5.0,
      dealsCompleted: 52,
      memberSince: "2020",
      phone: "+996 705 332 211",
      badge: "Алтын сатуучу",
      isVerifiedSupplier: true,
    },
    vaccines: [
      { name: "Сап (Glanders)", date: "02.01.2026", status: "valid" },
      { name: "Инфекционная анемия", date: "15.01.2026", status: "valid" },
    ],
  },
];

export default function App() {
  // User Profile & Role State (Persistent across sessions)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem("torqu_user_profile");
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return null;
  });

  // If no profile saved, show the role selection/registration modal at the beginning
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
        return parsed.role === "seller" ? "farmer_dashboard" : "home";
      }
    } catch {
      // ignore
    }
    return "home";
  });

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem("mal_consult_lang");
      if (saved === "ky" || saved === "ru" || saved === "en") return saved;
    } catch {
      // ignore
    }
    return "ky";
  });

  const [livestockList, setLivestockList] = useState<Livestock[]>(INITIAL_LIVESTOCK);
  const [orders, setOrders] = useState<OrderItem[]>([
    {
      id: "ORD-9412",
      livestockId: "live-1",
      livestockTitle: "Семиз бука (3 жаш) • 180 кг",
      buyerName: "Айдана Өмүрова",
      buyerPhone: "+996 700 123 456",
      totalAmount: 147000,
      status: "Confirmed",
      escrowStatus: "Каражат банк-гарант эсебинде бекитилди",
      deliveryType: "Жиликтеп таза эт кылып жеткирүү (Halal)",
      deliveryAddress: "Бишкек шаары, Асанбай кичирайону",
      eventDate: "2026-03-28",
      eventType: "Кыз узатуу",
      certificateNumber: "KG-VET-2026-88412",
      createdAt: "2026-03-01",
    },
  ]);

  const handleSetLanguage = (newLang: Language) => {
    setLanguage(newLang);
    try {
      localStorage.setItem("mal_consult_lang", newLang);
    } catch {
      // ignore
    }
  };

  // Switch between buyer & seller accounts
  const handleRoleChange = (newRole: UserRole) => {
    if (userProfile) {
      const updated: UserProfile = { ...userProfile, role: newRole };
      setUserProfile(updated);
      try {
        localStorage.setItem("torqu_user_profile", JSON.stringify(updated));
      } catch {
        // ignore
      }
    } else {
      const defaultProfile: UserProfile = {
        id: "usr-" + Date.now(),
        name: newRole === "seller" ? "Бакытбек Асанов" : "Айдана Өмүрова",
        phone: newRole === "seller" ? "+996 772 889 911" : "+996 700 123 456",
        role: newRole,
        region: "Chuy",
        farmName: newRole === "seller" ? "«Сокулук Берекеси» КХ" : undefined,
        registeredAt: new Date().toISOString().split("T")[0],
      };
      setUserProfile(defaultProfile);
      try {
        localStorage.setItem("torqu_user_profile", JSON.stringify(defaultProfile));
      } catch {
        // ignore
      }
    }

    if (newRole === "seller") {
      setActiveTab("farmer_dashboard");
    } else {
      setActiveTab("home");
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
      setActiveTab("home");
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("torqu_user_profile");
    } catch {
      // ignore
    }
    setUserProfile(null);
    setIsRegistrationOpen(true);
  };

  // Modal states
  const [selectedLivestock, setSelectedLivestock] = useState<Livestock | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInitialPrompt, setChatInitialPrompt] = useState<string | undefined>(undefined);
  const [isVetModalOpen, setIsVetModalOpen] = useState(false);
  const [vetInitialCert, setVetInitialCert] = useState<string | undefined>("KG-VET-2026-88412");
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutLivestock, setCheckoutLivestock] = useState<Livestock | null>(null);
  const [isAddLivestockOpen, setIsAddLivestockOpen] = useState(false);
  const [isAiGuideOpen, setIsAiGuideOpen] = useState(false);

  // Load livestock from server on mount
  useEffect(() => {
    fetch("/api/livestock")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.livestock) && data.livestock.length > 0) {
          setLivestockList(data.livestock);
        }
      })
      .catch((err) => console.log("Using cached initial livestock:", err));

    fetch("/api/orders")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.orders) && data.orders.length > 0) {
          setOrders(data.orders);
        }
      })
      .catch((err) => console.log("Orders fetch error:", err));
  }, []);

  const handleOpenChat = (prompt?: string) => {
    setChatInitialPrompt(prompt);
    setIsChatOpen(true);
  };

  const handleOpenVetModal = (certNum?: string) => {
    if (certNum) setVetInitialCert(certNum);
    setIsVetModalOpen(true);
  };

  const handleOpenCheckout = (item: Livestock) => {
    setCheckoutLivestock(item);
    setIsCheckoutOpen(true);
  };

  const handleOrderCompleted = (newOrder: OrderItem) => {
    setOrders((prev) => [newOrder, ...prev]);
    setIsCheckoutOpen(false);
    setActiveTab("orders");
  };

  const handleLivestockAdded = (newAnimal: Livestock) => {
    setLivestockList((prev) => [newAnimal, ...prev]);
    setActiveTab("market");
  };

  const t = TRANSLATIONS[language];

  return (
    <div className="min-h-screen bg-[#F5EFEB] text-[#1E1B18] flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Top Header with Role Switcher and User Profile */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        language={language}
        onLanguageChange={handleSetLanguage}
        setLanguage={handleSetLanguage}
        userRole={userRole}
        onRoleChange={handleRoleChange}
        userProfile={userProfile}
        onOpenRegistration={() => setIsRegistrationOpen(true)}
        onOpenVetModal={() => handleOpenVetModal()}
        onOpenAiGuide={() => setIsAiGuideOpen(true)}
      />

      {/* Main Content Area - Distinct interfaces for Farmer and Buyer */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-3 sm:p-5 pb-36 sm:pb-32 space-y-4">
        {userRole === "buyer" ? (
          /* ================= BUYER INTERFACE ================= */
          <>
            {/* Buyer Tab 1: Home (Toi Meat Calculator + Recommended Livestock + Aksakal) */}
            {activeTab === "home" && (
              <EventCalculator
                language={language}
                onOpenAksakalChat={(prompt) => handleOpenChat(prompt)}
                onSelectLivestock={(item) => setSelectedLivestock(item)}
                livestockList={livestockList}
                onOpenAiGuide={() => setIsAiGuideOpen(true)}
              />
            )}

            {/* Buyer Tab 2: Market (Search, Category Pills, Livestock Cards, Filters) */}
            {activeTab === "market" && (
              <MarketplaceView
                livestockList={livestockList}
                onSelectLivestock={(item) => setSelectedLivestock(item)}
                language={language}
                onOpenVetModal={() => handleOpenVetModal()}
              />
            )}

            {/* Buyer Tab 3: Orders (Escrow Deals, Logistics Tracking) */}
            {activeTab === "orders" && (
              <OrdersView
                orders={orders}
                language={language}
                onOpenVetModal={(cert) => handleOpenVetModal(cert)}
              />
            )}

            {/* Buyer Tab 4: Profile (Buyer settings, switch to Farmer, preferences) */}
            {activeTab === "profile" && (
              <ProfileView
                userProfile={
                  userProfile || {
                    id: "guest",
                    name: "Айдана Өмүрова",
                    phone: "+996 700 123 456",
                    role: "buyer",
                    region: "Chuy",
                    preferredEvent: "Кыз узатуу той",
                    registeredAt: "2026-03-01",
                  }
                }
                language={language}
                orders={orders}
                livestockList={livestockList}
                onSwitchRole={() => handleRoleChange("seller")}
                onEditProfile={() => setIsRegistrationOpen(true)}
                onLogout={handleLogout}
              />
            )}
          </>
        ) : (
          /* ================= FARMER / SELLER INTERFACE ================= */
          <>
            {/* Farmer Tab 1: Analytics Dashboard & Price Barometer */}
            {activeTab === "farmer_dashboard" && (
              <SellerDashboard
                language={language}
                onOpenAddModal={() => setIsAddLivestockOpen(true)}
                orders={orders}
                livestockList={livestockList}
              />
            )}

            {/* Farmer Tab 2: Livestock Lot Management */}
            {activeTab === "farmer_livestock" && (
              <FarmerLivestockManager
                livestockList={livestockList}
                language={language}
                onOpenAddModal={() => setIsAddLivestockOpen(true)}
                onSelectLivestock={(item) => setSelectedLivestock(item)}
                userProfile={userProfile || undefined}
              />
            )}

            {/* Farmer Tab 3: Incoming Escrow Customer Orders */}
            {activeTab === "farmer_orders" && (
              <FarmerOrdersView
                orders={orders}
                language={language}
                userProfile={userProfile || undefined}
              />
            )}

            {/* Farmer Tab 4: Farm Profile & Settings */}
            {activeTab === "profile" && (
              <ProfileView
                userProfile={
                  userProfile || {
                    id: "guest",
                    name: "Бакытбек Асанов",
                    phone: "+996 772 889 911",
                    role: "seller",
                    region: "Chuy",
                    farmName: "«Сокулук Берекеси» КХ",
                    specialization: "Семиз букалар & Арашан кочкорлору",
                    registeredAt: "2026-03-01",
                  }
                }
                language={language}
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

        {/* Bottom spacer to protect against dynamic overlays */}
        <div className="h-16 sm:h-12 w-full pointer-events-none" aria-hidden="true" />
      </main>

      {/* Mobile Bottom Navigation Bar (Customized per Role) */}
      <nav
        aria-label="Төмөнкү навигация"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5DFD5] shadow-lg py-1.5 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))]"
      >
        <div className="max-w-md mx-auto flex items-center justify-around">
          {userRole === "buyer" ? (
            /* Buyer Mobile Navigation */
            <>
              {/* Home */}
              <button
                id="nav-btn-home"
                type="button"
                onClick={() => setActiveTab("home")}
                className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all ${
                  activeTab === "home" ? "text-[#8B1E1E]" : "text-[#888177] hover:text-[#1E1B18]"
                }`}
              >
                <Home className="w-5 h-5" />
                <span className="text-[10px] font-semibold mt-0.5">
                  {language === "ky" ? "Башкы" : "Главная"}
                </span>
              </button>

              {/* Market */}
              <button
                id="nav-btn-market"
                type="button"
                onClick={() => setActiveTab("market")}
                className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all ${
                  activeTab === "market" ? "text-[#8B1E1E]" : "text-[#888177] hover:text-[#1E1B18]"
                }`}
              >
                <ShoppingBag className="w-5 h-5" />
                <span className="text-[10px] font-semibold mt-0.5">
                  {language === "ky" ? "Базар" : "Маркет"}
                </span>
              </button>

              {/* Digital Aksakal Button (Prominent Center) */}
              <button
                id="nav-btn-aksakal-center"
                type="button"
                onClick={() => handleOpenChat()}
                className="flex flex-col items-center -mt-5 group"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#8B1E1E] to-[#B32626] text-white flex items-center justify-center shadow-lg border-2 border-white group-active:scale-95 transition-transform">
                  <Sparkles className="w-6 h-6 text-[#F59E0B]" />
                </div>
                <span className="text-[10px] font-bold text-[#8B1E1E] mt-0.5">
                  AI-Аксакал
                </span>
              </button>

              {/* Orders */}
              <button
                id="nav-btn-orders"
                type="button"
                onClick={() => setActiveTab("orders")}
                className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all relative ${
                  activeTab === "orders" ? "text-[#8B1E1E]" : "text-[#888177] hover:text-[#1E1B18]"
                }`}
              >
                <ClipboardList className="w-5 h-5" />
                <span className="text-[10px] font-semibold mt-0.5">
                  {language === "ky" ? "Буйрутмалар" : "Заказы"}
                </span>
                {orders.length > 0 && (
                  <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-[#8B1E1E]" />
                )}
              </button>

              {/* Profile */}
              <button
                id="nav-btn-profile"
                type="button"
                onClick={() => setActiveTab("profile")}
                className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all ${
                  activeTab === "profile" ? "text-[#8B1E1E]" : "text-[#888177] hover:text-[#1E1B18]"
                }`}
              >
                <User className="w-5 h-5" />
                <span className="text-[10px] font-semibold mt-0.5">
                  {language === "ky" ? "Кабинет" : "Профиль"}
                </span>
              </button>
            </>
          ) : (
            /* Farmer Mobile Navigation */
            <>
              {/* Farmer Dashboard */}
              <button
                id="nav-btn-farmer-dash"
                type="button"
                onClick={() => setActiveTab("farmer_dashboard")}
                className={`flex flex-col items-center py-1 px-2 rounded-xl transition-all ${
                  activeTab === "farmer_dashboard" ? "text-[#8B1E1E]" : "text-[#888177] hover:text-[#1E1B18]"
                }`}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span className="text-[10px] font-semibold mt-0.5">
                  {language === "ky" ? "Дашборд" : "Панель"}
                </span>
              </button>

              {/* Farmer Lots */}
              <button
                id="nav-btn-farmer-lots"
                type="button"
                onClick={() => setActiveTab("farmer_livestock")}
                className={`flex flex-col items-center py-1 px-2 rounded-xl transition-all ${
                  activeTab === "farmer_livestock" ? "text-[#8B1E1E]" : "text-[#888177] hover:text-[#1E1B18]"
                }`}
              >
                <Layers className="w-5 h-5" />
                <span className="text-[10px] font-semibold mt-0.5">
                  {language === "ky" ? "Малдарым" : "Лоты"}
                </span>
              </button>

              {/* Digital Aksakal Advisor for Farmers */}
              <button
                id="nav-btn-aksakal-center"
                type="button"
                onClick={() =>
                  handleOpenChat(
                    language === "ky"
                      ? "Семиртүү рациону жана ветеринардык дарылоо нормалары боюнча кеңеш бериңизчи"
                      : "Подскажите рационы откорма и ветеринарные нормы"
                  )
                }
                className="flex flex-col items-center -mt-5 group"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#8B1E1E] to-[#B32626] text-white flex items-center justify-center shadow-lg border-2 border-white group-active:scale-95 transition-transform">
                  <Sparkles className="w-6 h-6 text-[#F59E0B]" />
                </div>
                <span className="text-[10px] font-bold text-[#8B1E1E] mt-0.5">
                  Зоотехник
                </span>
              </button>

              {/* Farmer Sales & Escrow Orders */}
              <button
                id="nav-btn-farmer-sales"
                type="button"
                onClick={() => setActiveTab("farmer_orders")}
                className={`flex flex-col items-center py-1 px-2 rounded-xl transition-all relative ${
                  activeTab === "farmer_orders" ? "text-[#8B1E1E]" : "text-[#888177] hover:text-[#1E1B18]"
                }`}
              >
                <ClipboardList className="w-5 h-5" />
                <span className="text-[10px] font-semibold mt-0.5">
                  {language === "ky" ? "Сатуулар" : "Заказы"}
                </span>
                {orders.length > 0 && (
                  <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-[#D97706]" />
                )}
              </button>

              {/* Farm Profile */}
              <button
                id="nav-btn-farmer-profile"
                type="button"
                onClick={() => setActiveTab("profile")}
                className={`flex flex-col items-center py-1 px-2 rounded-xl transition-all ${
                  activeTab === "profile" ? "text-[#8B1E1E]" : "text-[#888177] hover:text-[#1E1B18]"
                }`}
              >
                <Store className="w-5 h-5" />
                <span className="text-[10px] font-semibold mt-0.5">
                  {language === "ky" ? "Чарба" : "Чарба"}
                </span>
              </button>
            </>
          )}
        </div>
      </nav>

      {/* MODALS */}
      {/* 0. Registration & Role Onboarding Modal */}
      <RegistrationModal
        isOpen={isRegistrationOpen}
        onClose={() => setIsRegistrationOpen(false)}
        language={language}
        onRegister={handleRegister}
        initialRole={userRole}
        isSwitching={!!userProfile}
      />

      {/* 1. Digital Aksakal Chat Modal */}
      <AksakalChatModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        language={language}
        initialPrompt={chatInitialPrompt}
        onOpenAiGuide={() => setIsAiGuideOpen(true)}
      />

      {/* 2. Livestock Detail Modal */}
      <LivestockDetailModal
        livestock={selectedLivestock}
        onClose={() => setSelectedLivestock(null)}
        language={language}
        onOpenCheckout={(item) => {
          setSelectedLivestock(null);
          handleOpenCheckout(item);
        }}
        onVerifyCertificate={(certNum) => {
          setSelectedLivestock(null);
          handleOpenVetModal(certNum);
        }}
      />

      {/* 3. Online Veterinary Certificate Verification Modal */}
      <VetVerificationModal
        isOpen={isVetModalOpen}
        onClose={() => setIsVetModalOpen(false)}
        language={language}
        initialCertNumber={vetInitialCert}
      />

      {/* 4. Escrow Checkout Modal */}
      <EscrowCheckoutModal
        livestock={checkoutLivestock}
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        language={language}
        onOrderCompleted={handleOrderCompleted}
      />

      {/* 5. Add Livestock Modal (Farmer B2B) */}
      <AddLivestockModal
        isOpen={isAddLivestockOpen}
        onClose={() => setIsAddLivestockOpen(false)}
        language={language}
        onLivestockAdded={handleLivestockAdded}
      />

      {/* 6. AI Connection and Troubleshooting Guide Modal */}
      <AiSetupGuideModal
        isOpen={isAiGuideOpen}
        onClose={() => setIsAiGuideOpen(false)}
        language={language}
      />
    </div>
  );
}
