import React from "react";
import { KyrgyzOrnament } from "./KyrgyzOrnament";
import { Language, UserRole } from "../types";
import { TRANSLATIONS } from "../data/culturalData";
import { ShieldCheck, Bell, Smartphone, Monitor } from "lucide-react";

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  userRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  onOpenVetModal: () => void;
  phoneFrameMode: boolean;
  onTogglePhoneFrame: () => void;
  userName: string;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageChange,
  userRole,
  onRoleChange,
  onOpenVetModal,
  phoneFrameMode,
  onTogglePhoneFrame,
  userName,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <header className="sticky top-0 z-40 bg-[#8B1E1E] text-[#FAF7F2] shadow-md border-b border-[#731717]">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
        {/* Left: Brand Crest & Title */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-lg bg-[#FAF7F2] p-1 flex items-center justify-center shadow-inner">
            <KyrgyzOrnament variant="bull-crest" color="#8B1E1E" className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold tracking-wider text-sm sm:text-base font-['Cinzel',serif]">
                MAL-CONSULT
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FAF7F2]/20 font-medium tracking-wide">
                Кыргызстан
              </span>
            </div>
            <p className="text-[11px] text-[#FAF7F2]/80 leading-tight">
              MAL-TANDOO • Вет-көзөмөл
            </p>
          </div>
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Vet Verify Button */}
          <button
            id="btn-quick-vet-check"
            onClick={onOpenVetModal}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full bg-[#FAF7F2]/15 hover:bg-[#FAF7F2]/25 text-[#FAF7F2] border border-[#FAF7F2]/30 transition-all font-medium"
            title="Онлайн текшерүү"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>Вет-паспорт КР</span>
          </button>

          {/* Role Switcher Pill */}
          <div className="flex items-center bg-[#6E1616] p-0.5 rounded-lg border border-[#A02828] text-xs">
            <button
              id="btn-role-buyer"
              onClick={() => onRoleChange("buyer")}
              className={`px-2 py-1 rounded-md transition-all font-medium ${
                userRole === "buyer"
                  ? "bg-[#FAF7F2] text-[#8B1E1E] shadow-sm font-semibold"
                  : "text-[#FAF7F2]/80 hover:text-white"
              }`}
            >
              {language === "ky" ? "Сатып алуучу" : language === "ru" ? "Покупатель" : "Buyer"}
            </button>
            <button
              id="btn-role-seller"
              onClick={() => onRoleChange("seller")}
              className={`px-2 py-1 rounded-md transition-all font-medium ${
                userRole === "seller"
                  ? "bg-[#FAF7F2] text-[#8B1E1E] shadow-sm font-semibold"
                  : "text-[#FAF7F2]/80 hover:text-white"
              }`}
            >
              {language === "ky" ? "Фермер" : language === "ru" ? "Продавец" : "Farmer"}
            </button>
          </div>

          {/* Language Selector */}
          <select
            id="select-language"
            aria-label="Тил тандоо"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            className="bg-[#6E1616] border border-[#A02828] text-[#FAF7F2] text-xs rounded-md px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-[#F59E0B]"
          >
            <option value="ky">КЫР</option>
            <option value="ru">РУС</option>
            <option value="en">ENG</option>
          </select>

          {/* Device simulator toggle for desktop */}
          <button
            id="btn-toggle-device-view"
            onClick={onTogglePhoneFrame}
            className="hidden sm:flex items-center p-1.5 rounded-md bg-[#FAF7F2]/10 hover:bg-[#FAF7F2]/20 text-[#FAF7F2] border border-[#FAF7F2]/20 text-xs"
            title={phoneFrameMode ? "Толук экран режими" : "Телефон экраны режими"}
          >
            {phoneFrameMode ? (
              <Monitor className="w-3.5 h-3.5" />
            ) : (
              <Smartphone className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
