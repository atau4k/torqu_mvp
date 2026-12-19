import React from "react";
import { Language, UserProfile, UserRole } from "../types";
import { TorquLogo } from "./BrandAssets";
import { UserCheck } from "lucide-react";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  setLanguage: (lang: Language) => void;
  userRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  userProfile: UserProfile | null;
  onOpenRegistration: () => void;
  onOpenVetModal: () => void;
}

/**
 * Clean Top Bar with compact KY/RU language toggle and quick access to Login Screen 01.
 * Minimum 44-48px tap targets for accessibility.
 */
export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageChange,
  onOpenRegistration,
}) => {
  const isKy = language === "ky";

  return (
    <header className="sticky top-0 z-30 bg-[#fff5e4]/95 backdrop-blur-md px-4 py-2 border-b border-[#f0e0d6]/70">
      <div className="max-w-[440px] sm:max-w-3xl mx-auto flex items-center justify-between gap-3">
        {/* Zone 1: Maroon Torqu Logo (#661a21) */}
        <button
          type="button"
          onClick={onOpenRegistration}
          className="min-h-[48px] hover:opacity-90 transition-opacity flex items-center shrink-0 cursor-pointer"
          title={isKy ? "Кирүү экраны" : "Экран входа"}
        >
          <TorquLogo className="h-8" color="#661a21" />
        </button>

        {/* Zone 2: Accessible KY/RU language switcher + Login button */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="inline-flex items-center p-1 rounded-2xl bg-[#f5e6e0]"
            role="group"
            aria-label={isKy ? "Тил" : "Язык"}
          >
            <button
              type="button"
              id="btn-header-lang-ky"
              onClick={() => onLanguageChange("ky")}
              className={`min-h-[38px] min-w-[44px] px-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                isKy
                  ? "bg-[#661a21] text-[#fff5e4] shadow-xs"
                  : "text-[#280e12] hover:bg-white/60"
              }`}
            >
              КЫР
            </button>
            <button
              type="button"
              id="btn-header-lang-ru"
              onClick={() => onLanguageChange("ru")}
              className={`min-h-[38px] min-w-[44px] px-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                !isKy
                  ? "bg-[#661a21] text-[#fff5e4] shadow-xs"
                  : "text-[#280e12] hover:bg-white/60"
              }`}
            >
              РУС
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenRegistration}
            aria-label={isKy ? "Кирүү" : "Аккаунт и вход"}
            className="w-12 h-12 rounded-2xl bg-[#f5e6e0] text-[#661a21] flex items-center justify-center hover:bg-[#661a21] hover:text-[#fff5e4] transition-colors cursor-pointer shrink-0"
            title={isKy ? "Кирүү экраны" : "Экран 01 · Вход"}
          >
            <UserCheck className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
