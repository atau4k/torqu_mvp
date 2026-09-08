import React, { useState } from "react";
import { UserProfile, UserRole, Language } from "../types";
import { KyrgyzOrnament } from "./KyrgyzOrnament";
import {
  ShoppingBag,
  Store,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  UserCheck,
  MapPin,
  Phone,
  Building2,
  X,
} from "lucide-react";

interface RegistrationModalProps {
  isOpen: boolean;
  onClose?: () => void;
  language: Language;
  onRegister: (profile: UserProfile) => void;
  initialRole?: UserRole;
  isSwitching?: boolean;
}

const REGIONS = [
  { id: "Chuy", nameKy: "Чүй облусу / Бишкек", nameRu: "Чуйская область / Бишкек" },
  { id: "Osh", nameKy: "Ош облусу / Ош шаары", nameRu: "Ошская область / г. Ош" },
  { id: "Jalal-Abad", nameKy: "Жалал-Абад облусу", nameRu: "Джалал-Абадская область" },
  { id: "Issyk-Kul", nameKy: "Ысык-Көл облусу", nameRu: "Иссык-Кульская область" },
  { id: "Naryn", nameKy: "Нарын облусу", nameRu: "Нарынская область" },
  { id: "Talas", nameKy: "Талас облусу", nameRu: "Таласская область" },
  { id: "Batken", nameKy: "Баткен облусу", nameRu: "Баткенская область" },
];

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  language,
  onRegister,
  initialRole = "buyer",
  isSwitching = false,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+996 ");
  const [region, setRegion] = useState("Chuy");
  const [farmName, setFarmName] = useState("");
  const [specialization, setSpecialization] = useState("Бука / Бодо мал");
  const [preferredEvent, setPreferredEvent] = useState("Үйлөнүү той / Чоң той");
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const isKy = language === "ky";

  // Fast 1-click Demo Fill
  const handleQuickDemo = (role: UserRole) => {
    if (role === "buyer") {
      const demoBuyer: UserProfile = {
        id: "usr-" + Date.now(),
        name: isKy ? "Айдана Өмүрова" : "Айдана Омурова",
        phone: "+996 700 123 456",
        role: "buyer",
        region: "Chuy",
        preferredEvent: isKy ? "Кыз узатуу той" : "Кыз узатуу (Свадьба)",
        registeredAt: new Date().toISOString().split("T")[0],
      };
      onRegister(demoBuyer);
    } else {
      const demoFarmer: UserProfile = {
        id: "usr-" + Date.now(),
        name: isKy ? "Бакытбек Асанов" : "Бакытбек Асанов",
        phone: "+996 772 889 911",
        role: "seller",
        region: "Chuy",
        farmName: "«Сокулук Берекеси» КХ",
        specialization: isKy ? "Семиз букалар & Арашан кочкорлору" : "Откорм быков и кочкоров Арашан",
        registeredAt: new Date().toISOString().split("T")[0],
      };
      onRegister(demoFarmer);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg(isKy ? "Аты-жөнүңүздү жазыңыз" : "Укажите ваше имя");
      return;
    }
    if (phone.trim().length < 8) {
      setErrorMsg(isKy ? "Телефон номериңизди толук жазыңыз" : "Укажите номер телефона");
      return;
    }

    const newProfile: UserProfile = {
      id: "usr-" + Date.now(),
      name: name.trim(),
      phone: phone.trim(),
      role: selectedRole,
      region,
      farmName: selectedRole === "seller" ? (farmName.trim() || (isKy ? "«Береке» фермердик чарбасы" : "КХ «Береке»")) : undefined,
      specialization: selectedRole === "seller" ? specialization : undefined,
      preferredEvent: selectedRole === "buyer" ? preferredEvent : undefined,
      registeredAt: new Date().toISOString().split("T")[0],
    };

    onRegister(newProfile);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl max-h-[92vh] bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#E5DFD5] overflow-y-auto flex flex-col">
        {/* Header Ribbon */}
        <div className="bg-[#8B1E1E] text-[#FAF7F2] p-4 sm:p-5 flex items-center justify-between border-b border-[#731717] relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-inner flex-shrink-0">
              <KyrgyzOrnament variant="bull-crest" color="#8B1E1E" className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold font-['Cinzel',serif] tracking-wide">
                  TORQU • {isKy ? "Аккаунт тандоо" : "Выбор аккаунта"}
                </h2>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FAF7F2]/20 font-bold">
                  КР
                </span>
              </div>
              <p className="text-xs text-[#FAF7F2]/80">
                {isKy
                  ? "Сизге ылайыктуу интерфейсти жана функцияларды тандаңыз"
                  : "Выберите профиль для настройки персонального интерфейса"}
              </p>
            </div>
          </div>

          {isSwitching && onClose && (
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all"
              aria-label="Жабуу"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-5">
          {/* Quick Demo Selector Ribbon */}
          <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D97706] flex-shrink-0" />
              <div className="text-xs">
                <span className="font-bold text-[#8B1E1E]">
                  {isKy ? "Тез демо-кирүү (1-тап менен):" : "Быстрый демо-вход в 1 клик:"}
                </span>
                <span className="text-[#6B655D] block sm:inline sm:ml-1">
                  {isKy ? "Каалаган ролду дароо сынап көрүңүз" : "Сразу испытайте интерфейс"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                id="btn-demo-buyer"
                onClick={() => handleQuickDemo("buyer")}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D97706]/40 hover:bg-[#FAF7F2] text-[#8B1E1E] text-xs font-bold shadow-xs active:scale-95 transition-all flex items-center gap-1"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{isKy ? "Сатып алуучу" : "Покупатель"}</span>
              </button>
              <button
                type="button"
                id="btn-demo-farmer"
                onClick={() => handleQuickDemo("seller")}
                className="px-2.5 py-1.5 rounded-lg bg-[#8B1E1E] hover:bg-[#731717] text-white text-xs font-bold shadow-xs active:scale-95 transition-all flex items-center gap-1"
              >
                <Store className="w-3.5 h-3.5" />
                <span>{isKy ? "Фермер" : "Фермер"}</span>
              </button>
            </div>
          </div>

          {/* Role Choice Cards */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#1E1B18] block">
              {isKy ? "1. Аккаунтуңуздун түрүн тандаңыз:" : "1. Выберите категорию вашего аккаунта:"}
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Card 1: Buyer */}
              <div
                id="card-role-buyer"
                onClick={() => setSelectedRole("buyer")}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all relative ${
                  selectedRole === "buyer"
                    ? "border-[#8B1E1E] bg-white shadow-md ring-2 ring-[#8B1E1E]/10"
                    : "border-[#E5DFD5] bg-white/70 hover:border-[#8B1E1E]/40"
                }`}
              >
                {selectedRole === "buyer" && (
                  <div className="absolute top-3 right-3 text-[#8B1E1E]">
                    <CheckCircle2 className="w-5 h-5 fill-[#8B1E1E] text-white" />
                  </div>
                )}
                <div className="w-10 h-10 rounded-xl bg-[#8B1E1E]/10 text-[#8B1E1E] flex items-center justify-center mb-3">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-[#1E1B18]">
                  {isKy ? "Сатып алуучу (Кардар)" : "Покупатель (Клиент)"}
                </h3>
                <p className="text-xs text-[#6B655D] mt-1 leading-relaxed">
                  {isKy
                    ? "Той-аштарга мал тандоо, Аксакалдан эт нормасын эсептөө жана коопсуз эскроу сатып алуу."
                    : "Подбор скота на торжества (той, аш), расчет выхода мяса и устуканов, безопасная покупка."}
                </p>

                <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] space-y-1 text-[11px] text-[#4A453E]">
                  <div className="flex items-center gap-1.5 text-emerald-700">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isKy ? "AI Той-калькулятор & Аксакал" : "AI Калькулятор мяса и Аксакал"}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-700">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isKy ? "Вет-паспортторду текшерүү" : "Проверка вет-паспортов Формы №1"}</span>
                  </div>
                </div>
              </div>

              {/* Card 2: Farmer / Seller */}
              <div
                id="card-role-seller"
                onClick={() => setSelectedRole("seller")}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all relative ${
                  selectedRole === "seller"
                    ? "border-[#8B1E1E] bg-white shadow-md ring-2 ring-[#8B1E1E]/10"
                    : "border-[#E5DFD5] bg-white/70 hover:border-[#8B1E1E]/40"
                }`}
              >
                {selectedRole === "seller" && (
                  <div className="absolute top-3 right-3 text-[#8B1E1E]">
                    <CheckCircle2 className="w-5 h-5 fill-[#8B1E1E] text-white" />
                  </div>
                )}
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-[#D97706] flex items-center justify-center mb-3">
                  <Store className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-[#1E1B18]">
                  {isKy ? "Фермер / Мал чарбасы" : "Фермер / Продавец"}
                </h3>
                <p className="text-xs text-[#6B655D] mt-1 leading-relaxed">
                  {isKy
                    ? "Малдарды базарга чыгаруу, сатуу аналитикасы, буйрутмалар жана кепилденген эскроу төлөмдөрү."
                    : "Размещение лотов, B2B панель фермера, управление заказами и вывод гарантированных средств."}
                </p>

                <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] space-y-1 text-[11px] text-[#4A453E]">
                  <div className="flex items-center gap-1.5 text-[#D97706]">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{isKy ? "B2B Дашборд жана лот башкаруу" : "B2B панель управления скотом"}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#D97706]">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{isKy ? "Кепилденген эскроу төлөмдөр" : "Прямые продажи без посредников"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-1">
            <label className="text-xs font-bold text-[#1E1B18] block">
              {isKy ? "2. Сиздин маалыматтарыңыз:" : "2. Ваши персональные данные:"}
            </label>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Full Name */}
              <div>
                <label className="text-[11px] font-semibold text-[#4A453E] block mb-1">
                  {isKy ? "Аты-жөнүңүз *" : "Ваше ФИО / Имя *"}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrorMsg("");
                    }}
                    placeholder={selectedRole === "buyer" ? (isKy ? "Мисалы: Айбек Исаев" : "Например: Айбек Исаев") : (isKy ? "Мисалы: Бакытбек Асанов" : "Например: Бакытбек Асанов")}
                    className="w-full bg-white border border-[#D5CEC4] rounded-xl px-3 py-2 text-xs text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/30 focus:border-[#8B1E1E]"
                  />
                  <UserCheck className="w-4 h-4 text-[#888177] absolute right-3 top-2.5" />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="text-[11px] font-semibold text-[#4A453E] block mb-1">
                  {isKy ? "Телефон номериңиз *" : "Номер телефона *"}
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setErrorMsg("");
                    }}
                    placeholder="+996 700 123 456"
                    className="w-full bg-white border border-[#D5CEC4] rounded-xl px-3 py-2 text-xs text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/30 focus:border-[#8B1E1E]"
                  />
                  <Phone className="w-4 h-4 text-[#888177] absolute right-3 top-2.5" />
                </div>
              </div>
            </div>

            {/* Region Selection */}
            <div>
              <label className="text-[11px] font-semibold text-[#4A453E] block mb-1">
                {isKy ? "Аймак / Облус" : "Регион / Область"}
              </label>
              <div className="relative">
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full bg-white border border-[#D5CEC4] rounded-xl px-3 py-2 text-xs text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/30 focus:border-[#8B1E1E]"
                >
                  {REGIONS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {isKy ? r.nameKy : r.nameRu}
                    </option>
                  ))}
                </select>
                <MapPin className="w-4 h-4 text-[#888177] absolute right-3 top-2.5 pointer-events-none" />
              </div>
            </div>

            {/* Specific Fields for Farmer */}
            {selectedRole === "seller" && (
              <div className="bg-[#FAF2E8] p-3.5 rounded-xl border border-[#E9DFD0] space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#8B1E1E]">
                  <Building2 className="w-4 h-4" />
                  <span>{isKy ? "Фермердик чарбанын маалыматы:" : "Информация о фермерском хозяйстве:"}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#4A453E] block mb-1">
                      {isKy ? "Чарбанын аталышы (КХ)" : "Название КХ / Фермы"}
                    </label>
                    <input
                      type="text"
                      value={farmName}
                      onChange={(e) => setFarmName(e.target.value)}
                      placeholder={isKy ? "Мисалы: «Сокулук Берекеси» КХ" : "Например: КХ «Ала-Тоо»"}
                      className="w-full bg-white border border-[#D5CEC4] rounded-xl px-3 py-2 text-xs text-[#1E1B18]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#4A453E] block mb-1">
                      {isKy ? "Негизги багыты" : "Специализация"}
                    </label>
                    <select
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      className="w-full bg-white border border-[#D5CEC4] rounded-xl px-3 py-2 text-xs text-[#1E1B18]"
                    >
                      <option value="Семиз букалар & Бодо мал">Семиз букалар & Бодо мал (КРС)</option>
                      <option value="Арашан & Гиссар кочкорлору">Арашан & Гиссар кочкорлору (МРС)</option>
                      <option value="Жылкылар & Байталдар">Жылкылар & Байталдар (Лошади)</option>
                      <option value="Аралаш мал чарбасы">Аралаш мал чарбасы (Смешанное)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Specific Fields for Buyer */}
            {selectedRole === "buyer" && (
              <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E5DFD5]">
                <label className="text-[11px] font-semibold text-[#4A453E] block mb-1">
                  {isKy ? "Кандай салтанатка мал издеп жатасыз?" : "К какому мероприятию планируете покупку?"}
                </label>
                <select
                  value={preferredEvent}
                  onChange={(e) => setPreferredEvent(e.target.value)}
                  className="w-full bg-white border border-[#D5CEC4] rounded-xl px-3 py-2 text-xs text-[#1E1B18]"
                >
                  <option value="Чоң той / Үйлөнүү той">{isKy ? "Чоң той / Үйлөнүү той" : "Большая свадьба / Үйлөнүү той"}</option>
                  <option value="Кыз узатуу">{isKy ? "Кыз узатуу" : "Проводы невесты (Кыз узатуу)"}</option>
                  <option value="Куран окутуу / Аш">{isKy ? "Куран окутуу / Аш" : "Поминальное мероприятие (Аш / Куран)"}</option>
                  <option value="Сүннөт той / Бешик той">{isKy ? "Сүннөт той / Бешик той" : "Сүннөт той / Бешик той"}</option>
                  <option value="Күнүмдүк / Согум">{isKy ? "Күнүмдүк керектөө / Согум" : "Согум / Сезонная заготовка мяса"}</option>
                </select>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              id="btn-submit-registration"
              className="w-full py-3 px-4 rounded-xl bg-[#8B1E1E] hover:bg-[#731717] text-white font-bold text-sm shadow-md active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              <span>
                {selectedRole === "seller"
                  ? (isKy ? "Фермер катары кирүү" : "Войти как фермер")
                  : (isKy ? "Сатып алуучу катары кирүү" : "Войти как покупатель")}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
