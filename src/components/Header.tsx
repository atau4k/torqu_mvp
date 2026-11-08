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
 * Clean Top Bar without Buyer/Seller switcher and without Language switcher.
 * Features the maroon TorquLogo (#661a21) with the 'T' crossbar and a button to open Screen 01 · Вход.
 */
export const Header: React.FC<HeaderProps> = ({
  onOpenRegistration,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#fff5e4]/95 backdrop-blur-md px-4 py-2.5">
      <div className="max-w-[440px] sm:max-w-3xl mx-auto flex items-center justify-between gap-4">
        {/* Zone 1: Maroon Torqu Logo (#661a21) */}
        <button
          type="button"
          onClick={onOpenRegistration}
          className="hover:opacity-90 transition-opacity flex items-center shrink-0 cursor-pointer"
          title="Экран входа (01 · Вход)"
        >
          <TorquLogo className="h-8" color="#661a21" />
        </button>

        {/* Zone 2: Quick access to Login Screen 01 */}
        <button
          type="button"
          onClick={onOpenRegistration}
          className="w-9 h-9 rounded-2xl bg-[#f5e6e0] text-[#661a21] flex items-center justify-center hover:bg-[#661a21] hover:text-[#fff5e4] transition-colors cursor-pointer shrink-0"
          title="Экран 01 · Вход"
        >
          <UserCheck className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
