import React, { useState, useEffect } from "react";
import { KyrgyzOrnament } from "./KyrgyzOrnament";
import { Language, UserRole, UserProfile } from "../types";
import { TRANSLATIONS } from "../data/culturalData";
import { ShieldCheck, User, Store, ShoppingBag, RefreshCw, Sparkles, AlertCircle } from "lucide-react";

interface HeaderProps {
  language: Language;
  onLanguageChange?: (lang: Language) => void;
  setLanguage?: (lang: Language) => void;
  userRole?: UserRole;
  onRoleChange?: (role: UserRole) => void;
  onOpenVetModal: () => void;
  activeTab?: string;
  setActiveTab?: (tab: any) => void;
  phoneFrameMode?: boolean;
  onTogglePhoneFrame?: () => void;
  userName?: string;
  userProfile?: UserProfile | null;
  onOpenRegistration?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageChange,
  setLanguage,
  userRole = "buyer",
  onRoleChange,
  onOpenVetModal,
  activeTab,
  setActiveTab,
  userProfile,
  onOpenRegistration,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.ky;
  const isKy = language === "ky";
  const isFarmer = userRole === "seller";

  const [aiStatus, setAiStatus] = useState<"active" | "fallback" | "loading">("loading");
  const [aiProviderName, setAiProviderName] = useState<string>("AI");

  useEffect(() => {
    let mounted = true;
    fetch("/api/ai-status")
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        if (data.status === "active") {
          setAiStatus("active");
          if (data.activeProvider === "groq") setAiProviderName("Groq Llama 3.3");
          else if (data.activeProvider === "gemini") setAiProviderName("Gemini 3.8 Flash");
          else if (data.activeProvider === "openrouter") setAiProviderName("Llama 3.3");
          else setAiProviderName("AI Онлайн");
        } else {
          setAiStatus("fallback");
          setAiProviderName(isKy ? "Локалдык база" : "Локальная база");
        }
      })
      .catch(() => {
        if (mounted) {
          setAiStatus("fallback");
          setAiProviderName(isKy ? "Локалдык база" : "Локальная база");
        }
      });
    return () => {
      mounted = false;
    };
  }, [isKy]);

  const handleLangChange = (newLang: Language) => {
    if (onLanguageChange) onLanguageChange(newLang);
    if (setLanguage) setLanguage(newLang);
    try {
      localStorage.setItem("mal_consult_lang", newLang);
    } catch {
      // ignore
    }
  };

  const handleRoleToggle = (role: UserRole) => {
    if (onRoleChange) onRoleChange(role);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#8B1E1E] text-[#FAF7F2] shadow-md border-b border-[#731717]">
      <div className="max-w-6xl mx-auto px-2.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2">
        {/* Left: Brand Crest & Title */}
        <div
          className="flex items-center gap-2 cursor-pointer flex-shrink-0"
          onClick={() => setActiveTab && setActiveTab(isFarmer ? "seller" : "home")}
          title={isKy ? "Башкы бетке өтүү" : "На главную"}
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#FAF7F2] p-0.5 sm:p-1 flex items-center justify-center shadow-inner flex-shrink-0">
            <KyrgyzOrnament variant="bull-crest" color="#8B1E1E" className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="font-bold tracking-wider text-xs sm:text-sm md:text-base font-['Cinzel',serif] whitespace-nowrap">
                TORQU
              </span>
              <span className="text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0.5 rounded bg-[#FAF7F2]/20 font-medium tracking-wide">
                КР
              </span>
              {isFarmer && (
                <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded bg-[#D97706] text-white font-bold tracking-wide">
                  B2B
                </span>
              )}
            </div>
            <p className="text-[10px] sm:text-[11px] text-[#FAF7F2]/80 leading-none truncate">
              {isFarmer
                ? (isKy ? "Фермердик башкаруу" : "Кабинет фермера")
                : "Torqu • Вет-көзөмөл"}
            </p>
          </div>
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {/* AI Model Indicator Badge */}
          <div
            id="header-ai-indicator"
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs rounded-full bg-[#FAF7F2]/15 text-[#FAF7F2] border border-[#FAF7F2]/25 font-medium select-none"
            title={aiStatus === "active" ? (isKy ? "Нейротармак иштеп жатат" : "Нейросеть активна") : (isKy ? "Жергиликтүү билим базасы" : "Локальная база знаний")}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                aiStatus === "active" ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
              }`}
            />
            <Sparkles className="w-3 h-3 text-[#F59E0B]" />
            <span className="hidden sm:inline font-medium text-stone-100">
              {aiProviderName}
            </span>
          </div>

          {/* Quick Vet Verify Button (Buyer oriented, but available) */}
          <button
            id="btn-quick-vet-check"
            onClick={onOpenVetModal}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full bg-[#FAF7F2]/15 hover:bg-[#FAF7F2]/25 text-[#FAF7F2] border border-[#FAF7F2]/30 transition-all font-medium"
            title={isKy ? "Онлайн вет-паспорт текшерүү" : "Онлайн проверка вет-паспорта"}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span className="hidden lg:inline">{isKy ? "Вет-паспорт КР" : "Вет-паспорт КР"}</span>
          </button>

          {/* User Profile Badge & Quick Switch Button */}
          {userProfile ? (
            <button
              id="btn-header-profile-badge"
              onClick={onOpenRegistration}
              className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg bg-[#5F1212] hover:bg-[#4E0E0E] border border-[#A02828] text-xs transition-all"
              title={isKy ? "Профиль же эсепти алмаштыруу" : "Сменить аккаунт или профиль"}
            >
              {isFarmer ? (
                <Store className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
              ) : (
                <ShoppingBag className="w-3.5 h-3.5 text-[#FAF7F2] flex-shrink-0" />
              )}
              <span className="text-[11px] sm:text-xs font-semibold max-w-[100px] sm:max-w-[140px] truncate">
                {userProfile.name.split(" ")[0]} ({isFarmer ? (isKy ? "Фермер" : "Фермер") : (isKy ? "Кардар" : "Покупатель")})
              </span>
              <RefreshCw className="w-3 h-3 text-[#FAF7F2]/60 hidden sm:inline" />
            </button>
          ) : (
            <button
              onClick={onOpenRegistration}
              id="btn-header-register"
              className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all shadow-xs"
            >
              {isKy ? "Катталуу" : "Регистрация"}
            </button>
          )}

          {/* Role Switcher Pill (Direct toggle between Buyer and Farmer interfaces) */}
          <div className="flex items-center bg-[#6E1616] p-0.5 rounded-lg border border-[#A02828] text-xs">
            <button
              id="btn-role-buyer"
              type="button"
              onClick={() => handleRoleToggle("buyer")}
              className={`px-2 py-1 rounded-md transition-all text-[11px] sm:text-xs font-medium ${
                userRole === "buyer"
                  ? "bg-[#FAF7F2] text-[#8B1E1E] shadow-sm font-bold"
                  : "text-[#FAF7F2]/80 hover:text-white"
              }`}
              title={isKy ? "Сатып алуучу режимине өтүү" : "Режим покупателя"}
            >
              {isKy ? "Кардар" : "Покупатель"}
            </button>
            <button
              id="btn-role-seller"
              type="button"
              onClick={() => handleRoleToggle("seller")}
              className={`px-2 py-1 rounded-md transition-all text-[11px] sm:text-xs font-medium ${
                userRole === "seller"
                  ? "bg-[#FAF7F2] text-[#8B1E1E] shadow-sm font-bold"
                  : "text-[#FAF7F2]/80 hover:text-white"
              }`}
              title={isKy ? "Фермер режимине өтүү" : "Режим фермера"}
            >
              {isKy ? "Фермер" : "Фермер"}
            </button>
          </div>

          {/* 1-Tap Segmented Language Selector (KYR / RUS) */}
          <div
            id="segmented-language-selector"
            className="flex items-center bg-[#5F1212] p-0.5 rounded-lg border border-[#A02828] text-[11px] sm:text-xs shadow-inner"
          >
            <button
              id="btn-lang-ky"
              type="button"
              onClick={() => handleLangChange("ky")}
              className={`px-2 py-1 rounded font-bold transition-all ${
                language === "ky"
                  ? "bg-[#FAF7F2] text-[#8B1E1E] shadow-sm"
                  : "text-[#FAF7F2]/75 hover:text-white"
              }`}
            >
              КЫР
            </button>
            <button
              id="btn-lang-ru"
              type="button"
              onClick={() => handleLangChange("ru")}
              className={`px-2 py-1 rounded font-bold transition-all ${
                language === "ru"
                  ? "bg-[#FAF7F2] text-[#8B1E1E] shadow-sm"
                  : "text-[#FAF7F2]/75 hover:text-white"
              }`}
            >
              РУС
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

