import React, { useState } from "react";
import { Language, UserProfile, UserRole } from "../types";
import { TorquLogo, TORQU_IMAGES, GeminiSparkIcon } from "./BrandAssets";
import { getUI } from "../utils/i18n";
import {
  CheckCircle2,
  ShieldCheck,
  Truck,
  ChevronRight,
  Phone,
  Building2,
  UserCheck,
  MapPin,
  X,
  Globe,
} from "lucide-react";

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
 * - Mobile (< 1024px, lg:hidden): Unchanged palette with added KY/RU language switch & 48px tap targets.
 * - Desktop (>= 1024px, hidden lg:grid): Full-screen widescreen editorial split layout
 *   with cinematic livestock showcase on the left and warm cream authentication panel on the right.
 */
export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  language,
  onLanguageChange,
  onRegister,
  initialRole = "buyer",
  isSwitching = false,
}) => {
  const ui = getUI(language);
  const isKy = language === "ky";
  const [phone, setPhone] = useState("+996 700 000 000");
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [farmName, setFarmName] = useState("");
  const [region, setRegion] = useState("Чуйская область");

  if (!isOpen) return null;

  const completeAuth = (roleToUse: UserRole) => {
    const cleanPhone = phone.trim() || "+996 700 000 000";
    const defaultName =
      roleToUse === "seller" ? "Ферма «Ак-Булак»" : "Покупатель Torqu";

    const newProfile: UserProfile = {
      id: "usr-" + Date.now(),
      name:
        roleToUse === "seller"
          ? farmName.trim() || defaultName
          : defaultName,
      phone: cleanPhone,
      role: roleToUse,
      region,
      farmName:
        roleToUse === "seller"
          ? farmName.trim() || "Ферма «Ак-Булак»"
          : undefined,
      registeredAt: new Date().toISOString().split("T")[0],
    };

    onRegister(newProfile);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#280e12]">
      {/* =====================================================================
          DESKTOP-NATIVE FULL-SCREEN LOGIN (>= 1024px)
      ===================================================================== */}
      <div className="hidden lg:grid lg:grid-cols-12 w-screen h-screen overflow-hidden">
        {/* Left 7 Columns: Cinematic Editorial Hero & Value Showcase */}
        <div className="lg:col-span-7 relative h-full bg-[#280e12] text-[#fff5e4] flex flex-col justify-between p-12 xl:p-16 overflow-hidden select-none">
          {/* Full-Bleed Background Photography */}
          <div className="absolute inset-0 pointer-events-none">
            <img
              src={TORQU_IMAGES.stallionBarn}
              alt="Скот без базара — Torqu"
              className="w-full h-full object-cover object-center scale-102"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#280e12]/90 via-[#280e12]/70 to-[#280e12]/85" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#280e12] via-[#280e12]/35 to-[#280e12]/50" />
          </div>

          {/* Top Brand Bar */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <TorquLogo className="h-10" color="#fff5e4" />
              <span className="h-5 w-px bg-[#fff5e4]/20" />
              <span className="text-xs font-medium tracking-wide text-[#caa77b]">
                Национальный маркетплейс скота · Кыргызстан
              </span>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#661a21]/80 text-[#fff5e4] text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#caa77b]" />
              <span>100% выездной ветосмотр</span>
            </div>
          </div>

          {/* Center Editorial Headline & 3 Pillar Cards */}
          <div className="relative z-10 max-w-2xl my-auto py-6">
            <p className="text-xs font-mono tracking-widest uppercase text-[#caa77b] mb-3">
              {isKy
                ? "// ОРТОМЧУЛАРСЫЗ ТҮЗ МАЛ СООДАСЫ"
                : "// ПРЯМАЯ ТОРГОВЛЯ СКОТОМ БЕЗ ПОСРЕДНИКОВ"}
            </p>
            <h1 className="text-6xl xl:text-7xl font-extrabold leading-[0.98] tracking-tight text-[#fff5e4]">
              {isKy ? (
                <>
                  Базарсыз <span className="text-[#caa77b]">мал</span> соодасы
                </>
              ) : (
                <>
                  Скот <span className="text-[#caa77b]">без</span> базара
                </>
              )}
            </h1>
            <p className="mt-5 text-base xl:text-lg text-[#fff5e4]/85 leading-relaxed max-w-xl">
              {isKy
                ? "Ысык-Көл, Нарын, Чүй жана Талас фермаларынан текшерилген жылкы, бука, кой жана эчкилерди инспектордун тараза актысы, коопсуз төлөм жана үйгө чейин жеткирүү менен тандаңыз."
                : "Выбирайте проверенных лошадей, бычков, овец и коз напрямую с ферм Иссык-Куля, Нарына, Чуя и Таласа с весовым актом инспектора, безопасной оплатой и доставкой до вашего двора."}
            </p>

            {/* 3 Desktop Feature Cards */}
            <div className="grid grid-cols-3 gap-4 mt-8">
              <div className="p-4 rounded-2xl bg-[#280e12]/75 backdrop-blur-md">
                <div className="w-9 h-9 rounded-xl bg-[#661a21] flex items-center justify-center mb-3">
                  <CheckCircle2 className="w-5 h-5 text-[#caa77b]" />
                </div>
                <p className="text-sm font-bold text-[#fff5e4]">
                  Напрямую от фермера
                </p>
                <p className="text-xs text-[#fff5e4]/70 mt-1 leading-relaxed">
                  Честная цена без наценок перекупщиков и скотного рынка
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#280e12]/75 backdrop-blur-md">
                <div className="w-9 h-9 rounded-xl bg-[#661a21] flex items-center justify-center mb-3">
                  <ShieldCheck className="w-5 h-5 text-[#caa77b]" />
                </div>
                <p className="text-sm font-bold text-[#fff5e4]">
                  Проверка до сделки
                </p>
                <p className="text-xs text-[#fff5e4]/70 mt-1 leading-relaxed">
                  Инспектор проверяет ветпаспорт, бирку и вес на весах фермы
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#280e12]/75 backdrop-blur-md">
                <div className="w-9 h-9 rounded-xl bg-[#661a21] flex items-center justify-center mb-3">
                  <Truck className="w-5 h-5 text-[#caa77b]" />
                </div>
                <p className="text-sm font-bold text-[#fff5e4]">
                  Логистика и гарантия
                </p>
                <p className="text-xs text-[#fff5e4]/70 mt-1 leading-relaxed">
                  Деньги хранятся у Torqu до приёмки скота по вашему адресу
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Strip: Live Catalog Preview & AI-Aksakal Badge */}
          <div className="relative z-10 flex items-center justify-between pt-4">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2.5">
                <img
                  src={TORQU_IMAGES.stallionBarn}
                  alt="Жеребец"
                  className="w-10 h-10 rounded-xl object-cover ring-2 ring-[#280e12]"
                />
                <img
                  src={TORQU_IMAGES.sheepFlock}
                  alt="Овцы"
                  className="w-10 h-10 rounded-xl object-cover ring-2 ring-[#280e12]"
                />
                <img
                  src={TORQU_IMAGES.bullBarn}
                  alt="Бычок"
                  className="w-10 h-10 rounded-xl object-cover ring-2 ring-[#280e12]"
                />
                <img
                  src={TORQU_IMAGES.goatFlock}
                  alt="Козы"
                  className="w-10 h-10 rounded-xl object-cover ring-2 ring-[#280e12]"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-[#fff5e4]">
                  24 проверенных лота в каталоге
                </p>
                <p className="text-[11px] text-[#caa77b]">
                  Иссык-Куль · Чуй · Нарын · Талас · Ош
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-[#280e12]/80 backdrop-blur-md">
              <div className="w-7 h-7 rounded-lg bg-[#661a21] flex items-center justify-center text-[#fff5e4]">
                <GeminiSparkIcon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#fff5e4]">
                  AI-Аксакал внутри
                </p>
                <p className="text-[10px] text-[#caa77b]">
                  Расчёт мяса и 12 жиликов по обычаям
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Warm Cream Desktop Authentication Workspace */}
        <div className="lg:col-span-5 h-full bg-[#fff5e4] text-[#280e12] flex flex-col justify-between px-12 xl:px-16 py-10 overflow-y-auto relative">
          {/* Top Right Language Toggle & Close Button */}
          <div className="flex items-center justify-between gap-3">
            <div
              className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#f5e6e0]"
              role="group"
              aria-label={isKy ? "Тилди тандоо" : "Выбор языка"}
            >
              <Globe className="w-4 h-4 text-[#661a21] ml-2 mr-1" />
              <button
                type="button"
                id="btn-lang-ky-desktop"
                onClick={() => onLanguageChange?.("ky")}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isKy
                    ? "bg-[#661a21] text-[#fff5e4] shadow-xs"
                    : "text-[#280e12] hover:bg-white/60"
                }`}
              >
                Кыргызча
              </button>
              <button
                type="button"
                id="btn-lang-ru-desktop"
                onClick={() => onLanguageChange?.("ru")}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  !isKy
                    ? "bg-[#661a21] text-[#fff5e4] shadow-xs"
                    : "text-[#280e12] hover:bg-white/60"
                }`}
              >
                Русский
              </button>
            </div>

            {isSwitching && (
              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] flex items-center gap-1.5 px-4 rounded-xl bg-[#f5e6e0] hover:bg-[#ead6cd] text-[#280e12] text-sm font-bold cursor-pointer transition-all"
              >
                <span>{isKy ? "Тиркемеге кайтуу" : "Вернуться"}</span>
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Center Form Container */}
          <div className="my-auto py-6 max-w-md w-full mx-auto">
            <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-[#280e12]">
              {ui.loginTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#280e12]/75 mt-2 leading-relaxed">
              {ui.loginSub}
            </p>

            {/* Role Selection Cards */}
            <div className="mt-7">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#280e12]/60 font-bold mb-2.5">
                {isKy ? "АККАУНТТУН ТҮРҮ" : "ТИП АККАУНТА"}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedRole("buyer")}
                  className={`p-4 rounded-2xl text-left transition-all cursor-pointer ${
                    selectedRole === "buyer"
                      ? "bg-[#661a21] text-[#fff5e4] shadow-md"
                      : "bg-[#f5e6e0] text-[#280e12] hover:bg-[#ead6cd]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <UserCheck
                      className={`w-5 h-5 ${
                        selectedRole === "buyer"
                          ? "text-[#caa77b]"
                          : "text-[#661a21]"
                      }`}
                    />
                    {selectedRole === "buyer" && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[#280e12]/40 text-[#caa77b]">
                        {isKy ? "Тандалды" : "Выбрано"}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-extrabold">{ui.buyerRole}</p>
                  <p
                    className={`text-[11px] mt-0.5 leading-snug ${
                      selectedRole === "buyer"
                        ? "text-[#fff5e4]/80"
                        : "text-[#280e12]/65"
                    }`}
                  >
                    {isKy
                      ? "Мал каталогу, жеткирүү жана AI-Аксакал"
                      : "Каталог скота, заказ доставки и AI-Аксакал"}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole("seller")}
                  className={`p-4 rounded-2xl text-left transition-all cursor-pointer ${
                    selectedRole === "seller"
                      ? "bg-[#661a21] text-[#fff5e4] shadow-md"
                      : "bg-[#f5e6e0] text-[#280e12] hover:bg-[#ead6cd]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Building2
                      className={`w-5 h-5 ${
                        selectedRole === "seller"
                          ? "text-[#caa77b]"
                          : "text-[#661a21]"
                      }`}
                    />
                    {selectedRole === "seller" && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[#280e12]/40 text-[#caa77b]">
                        {isKy ? "Тандалды" : "Выбрано"}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-extrabold">{ui.sellerRole}</p>
                  <p
                    className={`text-[11px] mt-0.5 leading-snug ${
                      selectedRole === "seller"
                        ? "text-[#fff5e4]/80"
                        : "text-[#280e12]/65"
                    }`}
                  >
                    {isKy
                      ? "Лот коюу, инспектор чакыруу жана төлөм"
                      : "Размещение лотов, выезд инспектора и выплаты"}
                  </p>
                </button>
              </div>
            </div>

            {/* Seller Farm Name Input */}
            {selectedRole === "seller" && (
              <div className="mt-4">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#280e12]/60 font-bold mb-1.5">
                  {isKy
                    ? "ФЕРМАНЫН ЖЕ ЧАРБАНЫН АТЫ"
                    : "НАЗВАНИЕ ФЕРМЫ ИЛИ ХОЗЯЙСТВА"}
                </label>
                <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#f5e6e0]">
                  <Building2 className="w-4 h-4 text-[#661a21] shrink-0" />
                  <input
                    type="text"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    placeholder={
                      isKy
                        ? "Мисалы: «Ак-Булак» фермасы"
                        : "Например: Ферма «Ак-Булак»"
                    }
                    className="w-full bg-transparent text-sm font-semibold text-[#280e12] placeholder-[#280e12]/45 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Region Selector */}
            <div className="mt-4">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#280e12]/60 font-bold mb-1.5">
                {isKy ? "СИЗДИН ОБЛУС / АЙМАК" : "ВАША ОБЛАСТЬ / РЕГИОН"}
              </label>
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#f5e6e0]">
                <MapPin className="w-4 h-4 text-[#661a21] shrink-0" />
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold text-[#280e12] focus:outline-none cursor-pointer"
                >
                  <option value="Чуйская область">
                    {isKy ? "Чүй облусу (Бишкек ш.)" : "Чуйская область (г. Бишкек)"}
                  </option>
                  <option value="Иссык-Куль">
                    {isKy ? "Ысык-Көл облусу" : "Иссык-Кульская область"}
                  </option>
                  <option value="Нарын">
                    {isKy ? "Нарын облусу" : "Нарынская область"}
                  </option>
                  <option value="Талас">
                    {isKy ? "Талас облусу" : "Таласская область"}
                  </option>
                  <option value="Ош">
                    {isKy ? "Ош облусу" : "Ошская область"}
                  </option>
                  <option value="Джалал-Абад">
                    {isKy ? "Жалал-Абад облусу" : "Джалал-Абадская область"}
                  </option>
                  <option value="Баткен">
                    {isKy ? "Баткен облусу" : "Баткенская область"}
                  </option>
                </select>
              </div>
            </div>

            {/* Phone Number Input */}
            <div className="mt-4">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#280e12]/60 font-bold mb-1.5">
                {isKy ? "ТЕЛЕФОН НОМЕРИ" : "НОМЕР ТЕЛЕФОНА"}
              </label>
              <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#f5e6e0]">
                <Phone className="w-4 h-4 text-[#661a21] shrink-0" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+996 700 000 000"
                  className="w-full bg-transparent text-base font-bold text-[#280e12] placeholder-[#280e12]/45 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Primary Desktop Action Button */}
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => completeAuth(selectedRole)}
                className="w-full min-h-[52px] py-4 px-6 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-bold text-base flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
              >
                <span>
                  {selectedRole === "seller" ? ui.enterFarmerBtn : ui.getCodeBtn}
                </span>
                <ChevronRight className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  completeAuth(selectedRole === "seller" ? "buyer" : "seller")
                }
                className="w-full min-h-[48px] py-3.5 px-5 rounded-2xl bg-[#f5e6e0] hover:bg-[#ead6cd] text-[#661a21] font-bold text-sm flex items-center justify-center transition-all cursor-pointer"
              >
                {selectedRole === "seller" ? ui.imBuyerBtn : ui.imFarmerBtn}
              </button>
            </div>
          </div>

          {/* Bottom Security Note */}
          <div className="p-4 rounded-2xl bg-[#f5e6e0] flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#661a21] shrink-0" />
            <p className="text-xs text-[#280e12]/80 leading-snug">
              <strong className="text-[#280e12]">Безопасная сделка Torqu:</strong>{" "}
              оплата резервируется и переводится продавцу только после осмотра и
              подтверждения приёмки.
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================================
          PHONE / MOBILE LOGIN (< 1024px, UNCHANGED SCREEN 01)
      ===================================================================== */}
      <div className="lg:hidden flex items-end sm:items-center justify-center w-full h-full bg-[#280e12]/90 backdrop-blur-xs p-0 sm:p-4 overflow-hidden">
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

          {/* Top Bar: Torqu Logo + Language Switcher (KY / RU) */}
          <div className="relative z-10 px-5 pt-[calc(1rem+env(safe-area-inset-top,0px))] sm:pt-5 pb-2 shrink-0 flex items-center justify-between gap-2">
            <TorquLogo className="h-8" color="#fff5e4" />

            <div
              className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#280e12]/70 backdrop-blur-md border border-[#fff5e4]/20"
              role="group"
              aria-label={isKy ? "Тил" : "Язык"}
            >
              <button
                type="button"
                id="btn-lang-ky-mobile"
                onClick={() => onLanguageChange?.("ky")}
                className={`min-h-[40px] min-w-[48px] px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  isKy
                    ? "bg-[#fff5e4] text-[#280e12]"
                    : "text-[#fff5e4]/85 hover:text-[#fff5e4]"
                }`}
              >
                КЫР
              </button>
              <button
                type="button"
                id="btn-lang-ru-mobile"
                onClick={() => onLanguageChange?.("ru")}
                className={`min-h-[40px] min-w-[48px] px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  !isKy
                    ? "bg-[#fff5e4] text-[#280e12]"
                    : "text-[#fff5e4]/85 hover:text-[#fff5e4]"
                }`}
              >
                РУС
              </button>
            </div>
          </div>

          {/* Center Typography & Value Props */}
          <div className="relative z-10 px-6 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-5 flex-1 min-h-0 flex flex-col justify-between">
            <div className="mt-auto mb-4">
              <p className="text-xs font-mono tracking-wider uppercase text-[#caa77b] mb-1.5">
                {isKy ? "// КЫРГЫЗСТАН · МАЛ БАЗАРЫ" : "// МОБИЛЬНЫЙ МАРКЕТПЛЕЙС СКОТА"}
              </p>
              <h1 className="text-4xl sm:text-[42px] font-extrabold leading-[1.04] tracking-tight text-[#fff5e4] drop-shadow-xs">
                {isKy ? (
                  <>
                    Мал <span className="text-[#caa77b]">базарсыз</span>
                    <br />
                    түз фермадан
                  </>
                ) : (
                  <>
                    Скот
                    <br />
                    <span className="text-[#caa77b]">без</span>
                    <br />
                    базара
                  </>
                )}
              </h1>

              <ul className="mt-4 space-y-2.5 text-sm text-[#fff5e4]/95">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#caa77b] shrink-0" />
                  <span>
                    {isKy
                      ? "Ортомчусуз: түз фермерден"
                      : "Без посредников: напрямую от фермера"}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#caa77b] shrink-0" />
                  <span>
                    {isKy
                      ? "Келишимге чейин вет-текшерүү"
                      : "Проверка качества до сделки"}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-[#caa77b] shrink-0" />
                  <span>
                    {isKy
                      ? "Эшикке чейин жеткирүү ичинде"
                      : "Логистика уже внутри"}
                  </span>
                </li>
              </ul>
            </div>

            {/* Bottom Auth Form & Role Selector */}
            <div className="space-y-2.5 pt-2 shrink-0">
              {/* Explicit Account Role Selector (Buyer vs Seller) */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#661a21]/65">
                <button
                  type="button"
                  onClick={() => setSelectedRole("buyer")}
                  className={`min-h-[44px] py-2 px-3 rounded-xl text-xs font-bold active:scale-[0.98] transition-all cursor-pointer ${
                    selectedRole === "buyer"
                      ? "bg-[#fff5e4] text-[#280e12]"
                      : "text-[#fff5e4]/85 hover:text-[#fff5e4]"
                  }`}
                >
                  {ui.buyerRole}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole("seller")}
                  className={`min-h-[44px] py-2 px-3 rounded-xl text-xs font-bold active:scale-[0.98] transition-all cursor-pointer ${
                    selectedRole === "seller"
                      ? "bg-[#caa77b] text-[#280e12]"
                      : "text-[#fff5e4]/85 hover:text-[#fff5e4]"
                  }`}
                >
                  {ui.sellerRole}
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
                className="w-full min-h-[50px] py-3.5 px-5 rounded-2xl bg-[#fff5e4] hover:bg-[#caa77b] text-[#280e12] font-extrabold text-base flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>
                  {selectedRole === "seller" ? ui.enterFarmerBtn : ui.getCodeBtn}
                </span>
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Secondary Button: Я фермер / Я покупатель */}
              <button
                id="btn-auth-farmer"
                type="button"
                onClick={() => completeAuth(selectedRole === "seller" ? "buyer" : "seller")}
                className="w-full min-h-[48px] py-2.5 px-4 rounded-2xl bg-[#661a21]/55 hover:bg-[#661a21]/80 text-[#fff5e4] font-semibold text-xs sm:text-sm flex items-center justify-center active:scale-[0.98] transition-all cursor-pointer"
              >
                {selectedRole === "seller" ? ui.imBuyerBtn : ui.imFarmerBtn}
              </button>

              {isSwitching && (
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full min-h-[44px] py-1 text-center text-xs text-[#caa77b] hover:underline cursor-pointer"
                >
                  {isKy ? "Жабуу жана кайтуу" : "Закрыть и вернуться"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
