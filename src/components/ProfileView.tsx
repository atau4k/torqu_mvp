import React from "react";
import { UserProfile, Language, OrderItem, Livestock } from "../types";
import { PhotoPlaceholder, TorquLogo, TORQU_IMAGES } from "./BrandAssets";
import {
  Phone,
  MapPin,
  RefreshCw,
  LogOut,
  ShieldCheck,
} from "lucide-react";

interface ProfileViewProps {
  userProfile: UserProfile;
  language: Language;
  orders: OrderItem[];
  livestockList: Livestock[];
  onSwitchRole: () => void;
  onEditProfile: () => void;
  onLogout: () => void;
  onOpenAddLivestock?: () => void;
}

/**
 * Экран Профиля:
 * - Единственное место переключения аккаунта Покупатель <-> Продавец
 * - Только русский язык
 * - Панели с красновато-бежевым оттенком (#f5e6e0) без обводки
 */
export const ProfileView: React.FC<ProfileViewProps> = ({
  userProfile,
  orders,
  livestockList,
  onSwitchRole,
  onEditProfile,
  onLogout,
  onOpenAddLivestock,
}) => {
  const isFarmer = userProfile.role === "seller";

  return (
    <div className="space-y-4">
      {/* Top Profile Card in Brand Maroon */}
      <div className="bg-gradient-to-br from-[#661a21] to-[#280e12] text-[#fff5e4] rounded-[28px] p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            {/* Profile Avatar */}
            <PhotoPlaceholder
              src={TORQU_IMAGES.aksakalAvatar}
              alt={userProfile.name}
              dark
              rounded="rounded-full"
              className="w-14 h-14 shrink-0"
            />
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#caa77b]">
                {isFarmer ? "АККАУНТ ПРОДАВЦА" : "АККАУНТ ПОКУПАТЕЛЯ"}
              </span>
              <h2 className="text-lg font-extrabold text-[#fff5e4] leading-tight">
                {isFarmer
                  ? userProfile.farmName || userProfile.name
                  : userProfile.name}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#caa77b] mt-1">
                <span className="flex items-center gap-1 tabular-nums">
                  <Phone className="w-3 h-3" />
                  {userProfile.phone}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {userProfile.region}
                </span>
              </div>
            </div>
          </div>

          <TorquLogo iconOnly className="h-8" color="#caa77b" />
        </div>

        {/* Role Switcher (Buyer <-> Seller) in Profile */}
        <div className="pt-3 border-t border-[#fff5e4]/15 flex flex-wrap items-center gap-2">
          <button
            id="btn-switch-role-in-profile"
            type="button"
            onClick={onSwitchRole}
            className="flex-1 py-2.5 px-3.5 rounded-2xl bg-[#fff5e4] text-[#280e12] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#caa77b] transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>
              {isFarmer
                ? "Переключить на Покупателя"
                : "Переключить на Продавца (Фермера)"}
            </span>
          </button>

          <button
            id="btn-logout"
            type="button"
            onClick={onLogout}
            className="py-2.5 px-3.5 rounded-2xl bg-[#a13949]/40 hover:bg-[#a13949] text-[#fff5e4] font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Экран входа</span>
          </button>
        </div>
      </div>

      {/* Stats Grid (Borderless reddish-beige panels) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#f5e6e0] rounded-[22px] p-4">
          <span className="text-[11px] text-[#91653d] block">
            {isFarmer ? "Активных лотов" : "Моих заказов"}
          </span>
          <strong className="text-2xl font-extrabold text-[#280e12] mt-1 block tabular-nums">
            {isFarmer ? livestockList.length : orders.length}
          </strong>
        </div>

        <div className="bg-[#f5e6e0] rounded-[22px] p-4">
          <span className="text-[11px] text-[#91653d] block">
            Статус проверки
          </span>
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#661a21] mt-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Проверено Torqu</span>
          </div>
        </div>
      </div>

      {/* Actions (Borderless reddish-beige panel) */}
      <div className="bg-[#f5e6e0] rounded-[24px] p-4 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs sm:text-sm font-bold text-[#280e12]">
            Настройки аккаунта и роли
          </div>
          <div className="text-[11px] text-[#91653d]">
            Сменить номер телефона или выбрать роль на экране входа
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isFarmer && onOpenAddLivestock && (
            <button
              type="button"
              onClick={onOpenAddLivestock}
              className="px-3.5 py-2 rounded-xl bg-[#661a21] text-[#fff5e4] text-xs font-bold cursor-pointer"
            >
              + Лот
            </button>
          )}
          <button
            type="button"
            onClick={onEditProfile}
            className="px-3.5 py-2 rounded-xl bg-white text-[#280e12] text-xs font-bold cursor-pointer hover:bg-[#edd8d0] transition-colors"
          >
            Открыть
          </button>
        </div>
      </div>
    </div>
  );
};
