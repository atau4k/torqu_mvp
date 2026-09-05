import React, { useState } from "react";
import { Livestock, Language } from "../types";
import { TRANSLATIONS } from "../data/culturalData";
import {
  X,
  ShieldCheck,
  Star,
  MapPin,
  Scale,
  Calendar,
  Phone,
  CheckCircle2,
  QrCode,
  Award,
  Sparkles,
  ShoppingBag,
} from "lucide-react";
import { KyrgyzOrnament } from "./KyrgyzOrnament";

interface LivestockDetailModalProps {
  livestock: Livestock | null;
  onClose: () => void;
  language: Language;
  onOpenCheckout: (livestock: Livestock) => void;
  onVerifyCertificate: (certNum: string) => void;
}

export const LivestockDetailModal: React.FC<LivestockDetailModalProps> = ({
  livestock,
  onClose,
  language,
  onOpenCheckout,
  onVerifyCertificate,
}) => {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<"passport" | "expert" | "seller" | "reviews">("passport");

  if (!livestock) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[92vh] bg-[#FAF7F2] rounded-3xl shadow-2xl flex flex-col border border-[#8B1E1E]/30 overflow-hidden">
        {/* Top Header with Back/Close */}
        <div className="relative h-56 w-full bg-[#1E1B18] overflow-hidden flex-shrink-0">
          <img
            src={livestock.imageUrl}
            alt={livestock.title}
            className="w-full h-full object-cover opacity-95"
          />

          <button
            id="btn-close-detail-modal"
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 backdrop-blur-xs transition-all z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Badges on photo */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            {livestock.verified && (
              <span className="bg-emerald-600/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                <CheckCircle2 className="w-3 h-3" />
                <span>{t.verifiedBadge}</span>
              </span>
            )}
            <span className="bg-black/60 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
              {livestock.breed}
            </span>
          </div>

          <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between text-white">
            <div>
              <span className="text-[11px] bg-[#8B1E1E] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                {livestock.category === "bulls"
                  ? language === "ky" ? "Бука" : "Бык"
                  : livestock.category === "cows"
                  ? language === "ky" ? "Уй" : "Корова"
                  : livestock.category === "sheep"
                  ? language === "ky" ? "Кой" : "Баран"
                  : language === "ky" ? "Жылкы" : "Лошадь"}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-white mt-1 drop-shadow-md line-clamp-1">
                {language === "ky" ? livestock.titleKy : (livestock.titleRu || livestock.title)}
              </h2>
            </div>
            <div className="text-right flex-shrink-0">
              <span className="text-lg sm:text-xl font-black text-[#F59E0B] drop-shadow-md whitespace-nowrap">
                {livestock.priceKgs.toLocaleString()} KGS
              </span>
            </div>
          </div>
        </div>

        {/* Quick specs bar */}
        <div className="bg-[#FAF7F2] px-3 sm:px-4 py-2 sm:py-2.5 border-b border-[#E5DFD5] flex items-center justify-between text-xs">
          <div className="flex items-center gap-1 text-[#6B655D] truncate">
            <MapPin className="w-3.5 h-3.5 text-[#8B1E1E] flex-shrink-0" />
            <span className="truncate">
              {language === "ky" ? livestock.location : (livestock.regionRu || livestock.location)}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[#D97706] font-bold flex-shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#D97706]" />
            <span>{livestock.rating}</span>
            <span className="text-[#888177] font-normal">
              ({livestock.reviewCount} {language === "ky" ? "пикир" : "отзывов"})
            </span>
          </div>
        </div>

        {/* 4 Tabs Navigation */}
        <div className="bg-[#F5EFEB] border-b border-[#E5DFD5] px-3 flex gap-1 text-xs font-semibold overflow-x-auto scrollbar-none">
          <button
            id="tab-passport"
            onClick={() => setActiveTab("passport")}
            className={`py-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "passport"
                ? "border-[#8B1E1E] text-[#8B1E1E] font-bold bg-[#FAF7F2]"
                : "border-transparent text-[#6B655D] hover:text-[#1E1B18]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t.digitalPassport}</span>
          </button>

          <button
            id="tab-expert"
            onClick={() => setActiveTab("expert")}
            className={`py-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "expert"
                ? "border-[#8B1E1E] text-[#8B1E1E] font-bold bg-[#FAF7F2]"
                : "border-transparent text-[#6B655D] hover:text-[#1E1B18]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.expertReport}</span>
          </button>

          <button
            id="tab-seller"
            onClick={() => setActiveTab("seller")}
            className={`py-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "seller"
                ? "border-[#8B1E1E] text-[#8B1E1E] font-bold bg-[#FAF7F2]"
                : "border-transparent text-[#6B655D] hover:text-[#1E1B18]"
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>{t.trustedSeller}</span>
          </button>

          <button
            id="tab-reviews"
            onClick={() => setActiveTab("reviews")}
            className={`py-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "reviews"
                ? "border-[#8B1E1E] text-[#8B1E1E] font-bold bg-[#FAF7F2]"
                : "border-transparent text-[#6B655D] hover:text-[#1E1B18]"
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>{t.reviews}</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs text-[#1E1B18] bg-[#FAF7F2]">
          {/* 1. DIGITAL PASSPORT */}
          {activeTab === "passport" && (
            <div className="space-y-3">
              {/* Official Seal / Registration banner */}
              <div className="p-3 bg-white rounded-xl border border-[#E5DFD5] shadow-xs flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] text-[#888177] block font-mono">
                    КР ВЕТ-РЕЕСТР №
                  </span>
                  <strong className="text-sm font-bold text-[#8B1E1E] font-mono">
                    {livestock.vetCertificateNumber}
                  </strong>
                  <p className="text-[10px] text-[#6B655D] mt-0.5">
                    Инспектор: {livestock.vetInspector}
                  </p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-[#FAF7F2] border border-[#D5CEC2] rounded-lg p-1 flex items-center justify-center">
                    <QrCode className="w-10 h-10 text-[#8B1E1E]" />
                  </div>
                  <button
                    onClick={() => onVerifyCertificate(livestock.vetCertificateNumber)}
                    className="text-[9px] font-bold text-[#8B1E1E] underline mt-0.5"
                  >
                    Текшерүү
                  </button>
                </div>
              </div>

              {/* Passport Specs Grid */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 bg-white rounded-xl border border-[#E5DFD5]">
                  <span className="text-[10px] text-[#888177] block">{t.healthStatus}</span>
                  <span className="font-bold text-emerald-700 text-xs">
                    {livestock.healthStatus}
                  </span>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-[#E5DFD5]">
                  <span className="text-[10px] text-[#888177] block">{t.bodyCondition}</span>
                  <span className="font-bold text-[#8B1E1E] text-xs">
                    {livestock.bodyConditionScore}
                  </span>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-[#E5DFD5]">
                  <span className="text-[10px] text-[#888177] block">{t.ustukanSuitability}</span>
                  <span className="font-bold text-[#1E1B18] text-xs">
                    {livestock.ustukanCount} устукан (Баш, жамбаш, жиликтер)
                  </span>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-[#E5DFD5]">
                  <span className="text-[10px] text-[#888177] block">{t.age}</span>
                  <span className="font-bold text-[#1E1B18] text-xs">{livestock.age}</span>
                </div>
              </div>

              {/* Vaccine Records */}
              <div className="bg-white rounded-xl p-3 border border-[#E5DFD5] space-y-2">
                <h4 className="font-bold text-xs text-[#1E1B18] flex items-center gap-1.5 border-b border-[#F0EAE1] pb-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Милдеттүү эмдөөлөр жана кан анализдери (КР Санитардык талаптары)</span>
                </h4>
                <div className="space-y-1.5">
                  {livestock.vaccines.map((v, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between text-[11px] py-1 border-b border-[#F5EFEB] last:border-none"
                    >
                      <span className="font-medium text-[#4A453E]">{v.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[#888177]">{v.date}</span>
                        <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 text-[9px] font-bold rounded">
                          Валиддүү
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. EXPERT REPORT */}
          {activeTab === "expert" && (
            <div className="space-y-3">
              <div className="p-3 bg-white rounded-xl border border-[#E5DFD5] space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-[#8B1E1E]">
                    Көз карандысыз эксперттин баалоосу
                  </h4>
                  <span className="text-[10px] text-[#888177]">
                    Текшерилген күн: 15.02.2026
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#4A453E]">
                  Бул мал клиникалык кароодон жана өлчөөдөн толук өттү. Эт жана майдын катышы
                  идеалдуу (58% таза эт чыгышы). Устукандардын түзүлүшү туура, сөөгү сыртынан
                  сынбаган, тиштери толук, аш жана тойлордо сыйлуу меймандарга тартууга толук
                  жооп берет.
                </p>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#F0EAE1] text-[11px]">
                  <div>
                    <span className="text-[#888177] block text-[10px]">Таза эт чыгышы:</span>
                    <strong className="text-emerald-700 font-bold">
                      ~{livestock.cleanMeatKg} кг
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#888177] block text-[10px]">Май катмары:</span>
                    <strong className="text-[#8B1E1E] font-bold">Ортодон жогору (Семиз)</strong>
                  </div>
                  <div>
                    <span className="text-[#888177] block text-[10px]">Тоют чөйрөсү:</span>
                    <strong className="text-[#1E1B18] font-bold">Табигый тоо жайлоосу</strong>
                  </div>
                  <div>
                    <span className="text-[#888177] block text-[10px]">Ылайыктуу иш-чара:</span>
                    <strong className="text-[#D97706] font-bold">
                      {livestock.eventSuitability.join(", ")}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. TRUSTED SELLER */}
          {activeTab === "seller" && (
            <div className="space-y-3">
              <div className="p-3.5 bg-white rounded-xl border border-[#E5DFD5] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-[#1E1B18]">
                      {livestock.seller.name}
                    </h4>
                    <p className="text-[11px] text-[#6B655D]">{livestock.seller.farmName}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] bg-[#D97706]/15 text-[#D97706] font-bold px-2 py-0.5 rounded-full">
                      {livestock.seller.badge}
                    </span>
                  </div>
                </div>

                {/* Rating Scale Breakdown */}
                <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E5DFD5] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#1E1B18]">Ишеним индекси:</span>
                    <span className="text-sm font-extrabold text-[#8B1E1E]">
                      {livestock.seller.trustScore} / 5.0 ★
                    </span>
                  </div>

                  {/* Progress bars */}
                  <div className="space-y-1.5 text-[10px]">
                    <div>
                      <div className="flex justify-between text-[#4A453E] mb-0.5">
                        <span>Салмактын тактыгы (Весы)</span>
                        <span className="font-bold">99%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#E5DFD5] rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full w-[99%]" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[#4A453E] mb-0.5">
                        <span>Ветеринардык тазалыгы</span>
                        <span className="font-bold">100%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#E5DFD5] rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full w-[100%]" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[#4A453E] mb-0.5">
                        <span>Жеткирүү ылдамдыгы</span>
                        <span className="font-bold">98%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#E5DFD5] rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full w-[98%]" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between text-[11px] text-[#6B655D] pt-1">
                  <span>Ийгиликтүү бүткөн соода: <strong>{livestock.seller.dealsCompleted} мал</strong></span>
                  <span>Платформада: <strong>{livestock.seller.memberSince}-жылдан бери</strong></span>
                </div>
              </div>
            </div>
          )}

          {/* 4. REVIEWS */}
          {activeTab === "reviews" && (
            <div className="space-y-2.5">
              <div className="p-3 bg-white rounded-xl border border-[#E5DFD5] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#1E1B18]">Канатбек У.</span>
                  <div className="flex text-amber-500">
                    <Star className="w-3 h-3 fill-amber-400" />
                    <Star className="w-3 h-3 fill-amber-400" />
                    <Star className="w-3 h-3 fill-amber-400" />
                    <Star className="w-3 h-3 fill-amber-400" />
                    <Star className="w-3 h-3 fill-amber-400" />
                  </div>
                </div>
                <p className="text-[11px] text-[#4A453E]">
                  «Кыз узатуу тоюна алдык. Сокулуктан Бишкекке чейин жиликтеп таза эт кылып
                  жеткирип беришти. Устукандар толук чыкты, кудалар аябай ыраазы болушту!»
                </p>
                <span className="text-[9px] text-[#888177]">2026-жыл, 20-февраль • Кыз узатуу</span>
              </div>

              <div className="p-3 bg-white rounded-xl border border-[#E5DFD5] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#1E1B18]">Эрмек Т.</span>
                  <div className="flex text-amber-500">
                    <Star className="w-3 h-3 fill-amber-400" />
                    <Star className="w-3 h-3 fill-amber-400" />
                    <Star className="w-3 h-3 fill-amber-400" />
                    <Star className="w-3 h-3 fill-amber-400" />
                    <Star className="w-3 h-3 fill-amber-400" />
                  </div>
                </div>
                <p className="text-[11px] text-[#4A453E]">
                  «Арашан кочкорун алганбыз. Вет-сертификаты QR менен текшерилди, бардык
                  прививкалары ордунда экен. Базардагыдай талашып-тартышпай, тынч алдык.»
                </p>
                <span className="text-[9px] text-[#888177]">2026-жыл, 12-февраль • Куран окутуу</span>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Action Footer */}
        <div className="p-3.5 bg-white border-t border-[#E5DFD5] flex items-center justify-between gap-3 shadow-lg">
          <div>
            <span className="text-[10px] text-[#888177] block">
              {language === "ky" ? "Толук баасы:" : "Итоговая цена:"}
            </span>
            <span className="text-lg sm:text-xl font-black text-[#8B1E1E]">
              {livestock.priceKgs.toLocaleString()} KGS
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`tel:${livestock.seller.phone}`}
              className="px-3 py-2.5 rounded-xl bg-[#FAF7F2] hover:bg-[#EFE9DF] text-[#1E1B18] font-semibold text-xs border border-[#D5CEC2] flex items-center gap-1.5 transition-all"
            >
              <Phone className="w-3.5 h-3.5 text-[#8B1E1E]" />
              <span className="hidden sm:inline">{t.contactSeller}</span>
            </a>

            <button
              id="btn-modal-buy-escrow"
              onClick={() => onOpenCheckout(livestock)}
              className="px-4 py-2.5 rounded-xl bg-[#8B1E1E] hover:bg-[#781717] active:scale-95 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t.buyNow}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
