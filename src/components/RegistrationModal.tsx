import React, { useState } from "react";
import { Language, UserProfile, UserRole } from "../types";
import { TorquLogo, TORQU_IMAGES } from "./BrandAssets";
import { CheckCircle2, ShieldCheck, Truck, ChevronRight } from "lucide-react";

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onLanguageChange?: (lang: Language) => void;
  onRegister: (profile: UserProfile) => void;
  initialRole?: UserRole;
  isSwitching?: boolean;
}

/**
 * Screen 01 · Вход ("Скот без базара")
 * Full-bleed atmospheric stallion barn photography with warm dark burgundy scrim,
 * Russian-only interface, and Torqu logo at top-left matching Screen 01.
 */
export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  onRegister,
  initialRole = "buyer",
  isSwitching = false,
}) => {
  const [phone, setPhone] = useState("+996 700 000 000");
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [farmName, setFarmName] = useState("");

  if (!isOpen) return null;

  const completeAuth = (roleToUse: UserRole) => {
    const cleanPhone = phone.trim() || "+996 700 000 000";
    const defaultName =
      roleToUse === "seller" ? "Ферма «Ак-Булак»" : "Покупатель Torqu";

    const newProfile: UserProfile = {
      id: "usr-" + Date.now(),
      name: defaultName,
      phone: cleanPhone,
      role: roleToUse,
      region: "Чуйская область",
      farmName:
        roleToUse === "seller" ? farmName.trim() || "Ферма «Ак-Булак»" : undefined,
      registeredAt: new Date().toISOString().split("T")[0],
    };

    onRegister(newProfile);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#280e12]/90 backdrop-blur-xs p-0 sm:p-4 overflow-hidden">
      <div className="relative w-full max-w-[410px] h-[100dvh] max-h-[100dvh] sm:h-auto sm:rounded-[36px] bg-[#280e12] text-[#fff5e4] flex flex-col justify-between overflow-hidden shadow-2xl">
        {/* Full-bleed Stallion Barn Hero Photo + Dark Burgundy Gradient Scrim (matching Screen 01) */}
        <div className="absolute inset-x-0 top-0 h-[68%] pointer-events-none select-none overflow-hidden">
          <img
            src={TORQU_IMAGES.stallionBarn}
            alt="Скот без базара — Torqu"
            className="w-full h-full object-cover object-center scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#280e12]/45 via-[#280e12]/65 to-[#280e12]" />
        </div>

        {/* Top Bar: Torqu Logo */}
        <div className="relative z-10 px-6 pt-[calc(1rem+env(safe-area-inset-top,0px))] sm:pt-5 pb-2 shrink-0 flex items-center justify-between">
          <TorquLogo className="h-8" color="#fff5e4" />
        </div>

        {/* Center Typography & Value Props (matching Screen 01) */}
        <div className="relative z-10 px-6 pt-6 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-5 flex-1 min-h-0 flex flex-col justify-between">
          <div className="mt-auto mb-4">
            <p className="text-[10px] font-mono tracking-widest uppercase text-[#caa77b] mb-1.5">
              // МОБИЛЬНЫЙ МАРКЕТПЛЕЙС СКОТА
            </p>
            <h1 className="text-4xl sm:text-[42px] font-extrabold leading-[1.02] tracking-tight text-[#fff5e4] drop-shadow-xs">
              Скот
              <br />
              <span className="text-[#caa77b]">без</span>
              <br />
              базара
            </h1>

            <ul className="mt-4 space-y-2 text-xs text-[#fff5e4]/95">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#caa77b] shrink-0" />
                <span>Без посредников: напрямую от фермера</span>
              </li>
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#caa77b] shrink-0" />
                <span>Проверка качества до сделки</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-[#caa77b] shrink-0" />
                <span>Логистика уже внутри</span>
              </li>
            </ul>
          </div>

          {/* Bottom Auth Form & Role Selector */}
          <div className="space-y-2 pt-3 shrink-0">
            {/* Explicit Account Role Selector (Buyer vs Seller) */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#661a21]/65">
              <button
                type="button"
                onClick={() => setSelectedRole("buyer")}
                className={`py-2 px-3 rounded-xl text-xs font-semibold active:scale-[0.98] transition-all cursor-pointer ${
                  selectedRole === "buyer"
                    ? "bg-[#fff5e4] text-[#280e12]"
                    : "text-[#fff5e4]/80 hover:text-[#fff5e4]"
                }`}
              >
                Аккаунт покупателя
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole("seller")}
                className={`py-2 px-3 rounded-xl text-xs font-semibold active:scale-[0.98] transition-all cursor-pointer ${
                  selectedRole === "seller"
                    ? "bg-[#caa77b] text-[#280e12]"
                    : "text-[#fff5e4]/80 hover:text-[#fff5e4]"
                }`}
              >
                Аккаунт продавца
              </button>
            </div>

            {selectedRole === "seller" && (
              <input
                type="text"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                placeholder="Название фермы (напр., Ферма «Ак-Булак»)"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#661a21]/55 text-xs text-[#fff5e4] placeholder-[#fff5e4]/50 focus:outline-none"
              />
            )}

            {/* Phone Input matching Screen 01 */}
            <div>
              <input
                id="input-auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+996 700 000 000"
                className="w-full px-4 py-3 rounded-2xl bg-[#661a21]/65 text-sm font-medium text-[#fff5e4] placeholder-[#fff5e4]/50 focus:outline-none tabular-nums"
              />
            </div>

            {/* Primary Cream Button: Получить код > */}
            <button
              id="btn-auth-submit"
              type="button"
              onClick={() => completeAuth(selectedRole)}
              className="w-full py-3.5 px-5 rounded-2xl bg-[#fff5e4] hover:bg-[#caa77b] text-[#280e12] font-bold text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>
                {selectedRole === "seller"
                  ? "Войти как продавец (фермер)"
                  : "Получить код"}
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Secondary Button: Я фермер: хочу продавать скот */}
            <button
              id="btn-auth-farmer"
              type="button"
              onClick={() => completeAuth("seller")}
              className="w-full py-2.5 px-4 rounded-2xl bg-[#661a21]/45 hover:bg-[#661a21]/70 text-[#fff5e4]/90 font-medium text-xs flex items-center justify-center active:scale-[0.98] transition-all cursor-pointer"
            >
              Я фермер: хочу продавать скот
            </button>

            {isSwitching && (
              <button
                type="button"
                onClick={onClose}
                className="w-full py-1 text-center text-[11px] text-[#caa77b] hover:underline cursor-pointer"
              >
                Закрыть и вернуться
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
