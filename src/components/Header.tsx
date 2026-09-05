import React from "react";
import { KyrgyzOrnament } from "./KyrgyzOrnament";
import { Language, UserRole } from "../types";
import { TRANSLATIONS } from "../data/culturalData";
import { ShieldCheck } from "lucide-react";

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
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.ky;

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
    if (setActiveTab) {
      if (role === "seller") {
        setActiveTab("seller");
      } else if (activeTab === "seller") {
        setActiveTab("market");
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#8B1E1E] text-[#FAF7F2] shadow-md border-b border-[#731717]">
      <div className="max-w-6xl mx-auto px-2.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2">
        {/* Left: Brand Crest & Title */}
        <div
          className="flex items-center gap-2 cursor-pointer flex-shrink-0"
          onClick={() => setActiveTab && setActiveTab("home")}
          title="Башкы бетке өтүү"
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
            </div>
            <p className="text-[10px] sm:text-[11px] text-[#FAF7F2]/80 leading-none truncate">
              Torqu • Вет-көзөмөл
            </p>
          </div>
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {/* Quick Vet Verify Button */}
          <button
            id="btn-quick-vet-check"
            onClick={onOpenVetModal}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full bg-[#FAF7F2]/15 hover:bg-[#FAF7F2]/25 text-[#FAF7F2] border border-[#FAF7F2]/30 transition-all font-medium"
            title={language === "ky" ? "Онлайн вет-паспорт текшерүү" : "Онлайн проверка вет-паспорта"}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span className="hidden md:inline">{language === "ky" ? "Вет-паспорт КР" : "Вет-паспорт КР"}</span>
          </button>

          {/* Role Switcher Pill (Visible on tablets and desktop; mobile uses bottom nav) */}
          <div className="hidden sm:flex items-center bg-[#6E1616] p-0.5 rounded-lg border border-[#A02828] text-xs">
            <button
              id="btn-role-buyer"
              type="button"
              onClick={() => handleRoleToggle("buyer")}
              className={`px-2 py-1 rounded-md transition-all text-[11px] sm:text-xs font-medium ${
                userRole === "buyer" && activeTab !== "seller"
                  ? "bg-[#FAF7F2] text-[#8B1E1E] shadow-sm font-bold"
                  : "text-[#FAF7F2]/80 hover:text-white"
              }`}
            >
              {language === "ky" ? "Сатып алуучу" : "Покупатель"}
            </button>
            <button
              id="btn-role-seller"
              type="button"
              onClick={() => handleRoleToggle("seller")}
              className={`px-2 py-1 rounded-md transition-all text-[11px] sm:text-xs font-medium ${
                userRole === "seller" || activeTab === "seller"
                  ? "bg-[#FAF7F2] text-[#8B1E1E] shadow-sm font-bold"
                  : "text-[#FAF7F2]/80 hover:text-white"
              }`}
            >
              {language === "ky" ? "Фермер" : "Фермер"}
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

