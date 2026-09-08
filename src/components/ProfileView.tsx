import React from "react";
import { UserProfile, Language, OrderItem, Livestock } from "../types";
import { KyrgyzOrnament } from "./KyrgyzOrnament";
import {
  ShoppingBag,
  Store,
  Phone,
  MapPin,
  Calendar,
  Building2,
  RefreshCw,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  Package,
  Award,
  ExternalLink,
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

export const ProfileView: React.FC<ProfileViewProps> = ({
  userProfile,
  language,
  orders,
  livestockList,
  onSwitchRole,
  onEditProfile,
  onLogout,
  onOpenAddLivestock,
}) => {
  const isKy = language === "ky";
  const isFarmer = userProfile.role === "seller";

  const userOrders = orders.filter((o) =>
    isFarmer
      ? o.sellerName?.toLowerCase().includes(userProfile.name.toLowerCase().split(" ")[0]) || true
      : o.buyerName?.toLowerCase().includes(userProfile.name.toLowerCase().split(" ")[0]) || true
  );

  return (
    <div className="space-y-4">
      {/* Profile Banner */}
      <div className="bg-gradient-to-r from-[#1E1B18] to-[#342D26] text-[#FAF7F2] rounded-2xl p-4 sm:p-6 border border-[#484037] shadow-md relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-[#8B1E1E] border-2 border-white/20 p-1 flex items-center justify-center shadow-md flex-shrink-0">
              {isFarmer ? (
                <Store className="w-8 h-8 text-white" />
              ) : (
                <ShoppingBag className="w-8 h-8 text-white" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold font-['Cinzel',serif] tracking-wide">
                  {userProfile.name}
                </h2>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    isFarmer
                      ? "bg-[#D97706] text-white"
                      : "bg-[#8B1E1E] text-white"
                  }`}
                >
                  {isFarmer
                    ? (isKy ? "Фермердик аккаунт" : "Кабинет фермера")
                    : (isKy ? "Сатып алуучу" : "Покупатель")}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-[#C5BCB0] mt-1.5">
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#8B1E1E]" />
                  {userProfile.phone}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#D97706]" />
                  {userProfile.region}
                </span>
                {isFarmer && userProfile.farmName && (
                  <span className="flex items-center gap-1 text-[#FAF7F2] font-semibold">
                    <Building2 className="w-3.5 h-3.5 text-amber-400" />
                    {userProfile.farmName}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Switch Role Quick Button */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={onSwitchRole}
              id="btn-switch-role-in-profile"
              className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-bold text-white flex items-center gap-1.5 transition-all shadow-xs"
              title={isKy ? "Башка эсепти тандоо" : "Сменить тип аккаунта"}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>
                {isFarmer
                  ? (isKy ? "Сатып алуучуга өтүү" : "Перейти в Покупателя")
                  : (isKy ? "Фермер режимине өтүү" : "Перейти в Фермера")}
              </span>
            </button>

            <button
              onClick={onLogout}
              id="btn-logout"
              className="p-2 rounded-xl bg-red-900/40 hover:bg-red-800/60 border border-red-500/30 text-red-200 text-xs transition-all"
              title={isKy ? "Чыгуу" : "Выйти"}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Role-Specific Information Card */}
      {isFarmer ? (
        /* Farmer Profile Details */
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white p-4 rounded-xl border border-[#E5DFD5] shadow-xs">
            <span className="text-[11px] text-[#888177] block">
              {isKy ? "Чарба статусу:" : "Статус хозяйства:"}
            </span>
            <div className="flex items-center gap-1.5 mt-1 text-emerald-700 font-bold text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>{isKy ? "Верификацияланган фермер" : "Верифицированный поставщик"}</span>
            </div>
            <p className="text-[11px] text-[#6B655D] mt-1">
              {userProfile.specialization || (isKy ? "Бодо мал & Койлор" : "КРС и МРС")}
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#E5DFD5] shadow-xs">
            <span className="text-[11px] text-[#888177] block">
              {isKy ? "Малдардын саны:" : "Всего лотов в базе:"}
            </span>
            <strong className="text-xl font-black text-[#1E1B18] mt-1 block">
              {livestockList.length} {isKy ? "баш" : "голов"}
            </strong>
            <span className="text-[10px] text-emerald-600 font-semibold">
              {isKy ? "Бардыгы вет-көзөмөлдөн өткөн" : "100% ветконтроль"}
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#E5DFD5] shadow-xs">
            <span className="text-[11px] text-[#888177] block">
              {isKy ? "Эскроу кепилдик фонду:" : "Гарантийный эскроу:"}
            </span>
            <strong className="text-xl font-black text-[#8B1E1E] mt-1 block">
              352 000 KGS
            </strong>
            <span className="text-[10px] text-[#6B655D]">
              {isKy ? "Кардарлар тарабынан бекитилген" : "Заморожено на депозитах"}
            </span>
          </div>
        </div>
      ) : (
        /* Buyer Profile Details */
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white p-4 rounded-xl border border-[#E5DFD5] shadow-xs">
            <span className="text-[11px] text-[#888177] block">
              {isKy ? "Салтанатка даярдык:" : "Планируемое событие:"}
            </span>
            <div className="flex items-center gap-1.5 mt-1 text-[#8B1E1E] font-bold text-sm">
              <Award className="w-4 h-4" />
              <span>{userProfile.preferredEvent || (isKy ? "Чоң той" : "Большой той")}</span>
            </div>
            <p className="text-[11px] text-[#6B655D] mt-1">
              {isKy ? "Аксакал менен эсептелген" : "Рассчитано с Аксакалом"}
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#E5DFD5] shadow-xs">
            <span className="text-[11px] text-[#888177] block">
              {isKy ? "Менин буйрутмаларым:" : "Активных сделок:"}
            </span>
            <strong className="text-xl font-black text-[#1E1B18] mt-1 block">
              {orders.length}
            </strong>
            <span className="text-[10px] text-emerald-600 font-semibold">
              {isKy ? "Эскроу коргоосунда" : "Защищены эскроу"}
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#E5DFD5] shadow-xs">
            <span className="text-[11px] text-[#888177] block">
              {isKy ? "Вет-паспорт текшерүү:" : "Проверка справок:"}
            </span>
            <div className="flex items-center gap-1.5 mt-1 text-emerald-700 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4" />
              <span>Форма №1 КР</span>
            </div>
            <span className="text-[10px] text-[#6B655D]">
              {isKy ? "Акысыз онлайн текшерүү" : "Бесплатная проверка"}
            </span>
          </div>
        </div>
      )}

      {/* Account Settings & Quick Action */}
      <div className="bg-white rounded-2xl border border-[#E5DFD5] p-4 sm:p-5 space-y-3">
        <h3 className="font-bold text-sm text-[#1E1B18]">
          {isKy ? "Аккаунттун мүмкүнчүлүктөрү" : "Возможности текущего аккаунта"}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#4A453E]">
          {isFarmer ? (
            <>
              <div className="p-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DFD5] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isKy ? "Чарбаңыздын малдарын түз базарга чыгаруу" : "Прямая публикация скота с фото и весом"}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DFD5] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isKy ? "Кардарлардан келген эскроу буйрутмаларды башкаруу" : "Управление заказами и эскроу-выплатами"}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DFD5] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isKy ? "КР боюнча мал базарларынын орточо баа барометри" : "Аналитический барометр цен по Кыргызстану"}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DFD5] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isKy ? "AI-Аксакал зоотехник & тоюттандыруу рациону" : "AI-Аксакал зоотехник и рационы откорма"}</span>
              </div>
            </>
          ) : (
            <>
              <div className="p-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DFD5] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isKy ? "Той/ашка адам башына таза этти эсептөө калькулятору" : "Калькулятор выхода мяса и устуканов под гостей"}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DFD5] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isKy ? "Ветеринардык паспорту бар таза малдардын каталогу" : "Каталог проверенного скота от фермеров"}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DFD5] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isKy ? "Банктык эскроу кепилдиги менен коопсуз төлөм" : "Безопасная сделка через эскроу (заморозка денег)"}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF7F2] border border-[#E5DFD5] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{isKy ? "Санарип Аксакалдан нарктуу кеңештер жана устукан тартиби" : "Консультации Аксакала по традициям и обрядам"}</span>
              </div>
            </>
          )}
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            onClick={onEditProfile}
            id="btn-edit-profile-open"
            className="px-4 py-2 rounded-xl bg-[#FAF7F2] hover:bg-[#F0EAE1] border border-[#D5CEC4] text-xs font-bold text-[#1E1B18] transition-all"
          >
            {isKy ? "Маалыматтарды оңдоо" : "Редактировать данные"}
          </button>

          {isFarmer && onOpenAddLivestock && (
            <button
              onClick={onOpenAddLivestock}
              id="btn-profile-add-lot"
              className="px-4 py-2 rounded-xl bg-[#8B1E1E] hover:bg-[#731717] text-xs font-bold text-white transition-all shadow-xs"
            >
              {isKy ? "+ Жаңы мал кошуу" : "+ Добавить скот"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
