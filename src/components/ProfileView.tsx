import React from "react";
import { UserProfile, Language, OrderItem, Livestock } from "../types";
import { PhotoPlaceholder, TorquLogo, TORQU_IMAGES } from "./BrandAssets";
import { getUI } from "../utils/i18n";
import {
  Phone,
  MapPin,
  RefreshCw,
  LogOut,
  ShieldCheck,
  ChevronLeft,
  Globe,
} from "lucide-react";

interface ProfileViewProps {
  userProfile: UserProfile;
  language: Language;
  onLanguageChange?: (lang: Language) => void;
  onBack?: () => void;
  orders: OrderItem[];
  livestockList: Livestock[];
  onSwitchRole: () => void;
  onEditProfile: () => void;
  onLogout: () => void;
  onOpenAddLivestock?: () => void;
}

/**
 * Экран Профиля:
 * - Явная контрастная кнопка «Назад» (мин. 48×48px)
 * - Переключатель языка (Кыргызча / Русский)
 * - Переключение аккаунта Покупатель <-> Продавец
 */
export const ProfileView: React.FC<ProfileViewProps> = ({
  userProfile,
  language,
  onLanguageChange,
  onBack,
  orders,
  livestockList,
  onSwitchRole,
  onEditProfile,
  onLogout,
  onOpenAddLivestock,
}) => {
  const isFarmer = userProfile.role === "seller";
  const isKy = language === "ky";
  const ui = getUI(language);

  return (
    <div className="space-y-4">
      {/* Prominent High-Contrast Back Button (min 48x48 hit target) */}
      {onBack && (
        <div className="flex items-center gap-3 pt-1">
          <button
            id="btn-profile-back"
            type="button"
            onClick={onBack}
            aria-label={ui.back}
            className="min-h-[48px] min-w-[48px] px-4 rounded-2xl bg-[#280e12] hover:bg-[#661a21] text-[#fff5e4] font-bold text-sm flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>{ui.back}</span>
          </button>
          <h1 className="text-lg font-extrabold text-[#280e12]">
            {ui.navProfile}
          </h1>
        </div>
      )}

      {/* Top Profile Card in Brand Maroon */}
      <div className="bg-gradient-to-br from-[#661a21] to-[#280e12] text-[#fff5e4] rounded-[28px] p-5 space-y-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <PhotoPlaceholder
              src={TORQU_IMAGES.aksakalAvatar}
              alt={userProfile.name}
              dark
              rounded="rounded-full"
              className="w-14 h-14 shrink-0"
            />
            <div className="min-w-0">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#caa77b]">
                {isFarmer ? ui.profileAccountSeller : ui.profileAccountBuyer}
              </span>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#fff5e4] leading-tight truncate">
                {isFarmer
                  ? userProfile.farmName || userProfile.name
                  : userProfile.name}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-sm text-[#caa77b] mt-1">
                <span className="flex items-center gap-1 tabular-nums">
                  <Phone className="w-3.5 h-3.5" />
                  {userProfile.phone}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {userProfile.region}
                </span>
              </div>
            </div>
          </div>

          <TorquLogo iconOnly className="h-8 shrink-0" color="#caa77b" />
        </div>

        {/* Role Switcher (Buyer <-> Seller) in Profile */}
        <div className="pt-3 border-t border-[#fff5e4]/15 flex flex-wrap items-center gap-2.5">
          <button
            id="btn-switch-role-in-profile"
            type="button"
            onClick={onSwitchRole}
            className="flex-1 min-h-[48px] py-2.5 px-4 rounded-2xl bg-[#fff5e4] text-[#280e12] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer hover:bg-[#caa77b] transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>
              {isFarmer
                ? isKy
                  ? "Сатып алуучуга өтүү"
                  : "Переключить на Покупателя"
                : isKy
                ? "Сатуучуга (Фермер) өтүү"
                : "Переключить на Продавца"}
            </span>
          </button>

          <button
            id="btn-logout"
            type="button"
            onClick={onLogout}
            className="min-h-[48px] py-2.5 px-4 rounded-2xl bg-[#a13949]/50 hover:bg-[#a13949] text-[#fff5e4] font-semibold text-sm flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>{isKy ? "Кирүү" : "Вход"}</span>
          </button>
        </div>
      </div>

      {/* Language Switcher Card (Кыргызча / Русский) */}
      <div className="bg-[#f5e6e0] rounded-[24px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white text-[#661a21] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-[#280e12]">
              {ui.profileLangTitle}
            </div>
            <div className="text-xs text-[#91653d]">{ui.profileLangSub}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white shrink-0">
          <button
            type="button"
            id="btn-profile-lang-ky"
            onClick={() => onLanguageChange?.("ky")}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              isKy
                ? "bg-[#661a21] text-[#fff5e4]"
                : "text-[#280e12] hover:bg-[#f5e6e0]"
            }`}
          >
            Кыргызча
          </button>
          <button
            type="button"
            id="btn-profile-lang-ru"
            onClick={() => onLanguageChange?.("ru")}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              !isKy
                ? "bg-[#661a21] text-[#fff5e4]"
                : "text-[#280e12] hover:bg-[#f5e6e0]"
            }`}
          >
            Русский
          </button>
        </div>
      </div>

      {/* Stats Grid (Borderless reddish-beige panels) */}
      <div className="grid grid-cols-2 gap-3.5">
        <div className="bg-[#f5e6e0] rounded-[22px] p-4">
          <span className="text-xs font-medium text-[#91653d] block">
            {isFarmer
              ? isKy
                ? "Активдүү лоттор"
                : "Активных лотов"
              : isKy
              ? "Буйрутмалар"
              : "Моих заказов"}
          </span>
          <strong className="text-2xl font-extrabold text-[#280e12] mt-1 block tabular-nums">
            {isFarmer ? livestockList.length : orders.length}
          </strong>
        </div>

        <div className="bg-[#f5e6e0] rounded-[22px] p-4">
          <span className="text-xs font-medium text-[#91653d] block">
            {isKy ? "Текшерүү статусу" : "Статус проверки"}
          </span>
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#661a21] mt-2">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <span>{ui.verified}</span>
          </div>
        </div>
      </div>

      {/* Actions (Borderless reddish-beige panel) */}
      <div className="bg-[#f5e6e0] rounded-[24px] p-4 flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-[#280e12]">
            {isKy ? "Аккаунт жөндөөлөрү" : "Настройки аккаунта и роли"}
          </div>
          <div className="text-xs text-[#91653d] mt-0.5">
            {isKy
              ? "Телефон номерин же ролду өзгөртүү"
              : "Сменить номер телефона или выбрать роль"}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isFarmer && onOpenAddLivestock && (
            <button
              type="button"
              onClick={onOpenAddLivestock}
              className="min-h-[48px] px-4 py-2 rounded-2xl bg-[#661a21] text-[#fff5e4] text-sm font-bold cursor-pointer"
            >
              + {isKy ? "Лот" : "Лот"}
            </button>
          )}
          <button
            type="button"
            onClick={onEditProfile}
            className="min-h-[48px] px-4 py-2 rounded-2xl bg-white text-[#280e12] text-sm font-bold cursor-pointer hover:bg-[#edd8d0] transition-colors"
          >
            {isKy ? "Ачуу" : "Открыть"}
          </button>
        </div>
      </div>
    </div>
  );
};
