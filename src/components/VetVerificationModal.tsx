import React, { useState } from "react";
import { Livestock, Language, UserRole } from "../types";
import { PhotoPlaceholder, getLivestockImage } from "./BrandAssets";
import { ChevronLeft, Check, FileText, Play } from "lucide-react";

interface VetVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  userRole?: UserRole;
  initialCertNumber?: string;
  livestock?: Livestock | null;
  onBuyLivestock?: (livestock: Livestock) => void;
}

/**
 * Screen 05 · Проверка качества ("Отчёт о проверке")
 * - Compact layout fitting without internal scroll
 * - Borderless warm reddish-beige panels (#f5e6e0)
 * - Buyer mode: "Перейти к покупке" creates the order and opens Orders tab
 * - Seller mode: "Закрыть отчёт" closes the report modal
 */
export const VetVerificationModal: React.FC<VetVerificationModalProps> = ({
  isOpen,
  onClose,
  language,
  userRole = "buyer",
  livestock,
  onBuyLivestock,
}) => {
  const [pdfNotice, setPdfNotice] = useState(false);

  if (!isOpen) return null;

  const isKy = language === "ky";
  const title = livestock
    ? isKy
      ? livestock.titleKy || livestock.title
      : livestock.titleRu || livestock.title
    : isKy
    ? "Айгыр, 4 жаш"
    : "Жеребец, 4 года";

  const farmLine = livestock
    ? `${livestock.seller.farmName} · ${isKy ? livestock.regionKy || livestock.region : livestock.regionRu || livestock.region}`
    : isKy
    ? "«Ак-Булак» фермасы · Ысык-Көл"
    : "Ферма «Ак-Булак» · Иссык-Куль";

  const inspectionDate = livestock?.inspectionDate || "28.10.2026";
  const inspectorName = livestock?.vetInspector || "А. Токтогулов";
  const reportNum = livestock?.reportNumber || "№ 1042";
  const weightKg = livestock?.liveWeightKg || 420;
  const ageText = livestock?.age || "4 года";

  const checklistRows = isKy
    ? [
        {
          title: "Ветеринардык паспорт",
          subtitle: "Эмдөөлөрү жарактуу",
          rightValue: null,
        },
        {
          title: "Бирка жана идентификация",
          subtitle: `№ ${livestock?.earTagNumber || "KG-1042"} · дал келет`,
          rightValue: null,
        },
        {
          title: "Салмагы",
          subtitle: "Фермадагы тараза",
          rightValue: `${weightKg} кг`,
        },
        {
          title: "Жашы",
          subtitle: "Тиши жана документтери боюнча",
          rightValue: ageText,
        },
        {
          title: "Ден соолук кароосу",
          subtitle: "Оору белгилери жок",
          rightValue: null,
        },
      ]
    : [
        {
          title: "Ветеринарный паспорт",
          subtitle: "Прививки актуальны",
          rightValue: null,
        },
        {
          title: "Бирка и идентификация",
          subtitle: `№ ${livestock?.earTagNumber || "KG-1042"} · совпадает`,
          rightValue: null,
        },
        {
          title: "Вес",
          subtitle: "Весы на ферме",
          rightValue: `${weightKg} кг`,
        },
        {
          title: "Возраст",
          subtitle: "По зубам и документам",
          rightValue: ageText,
        },
        {
          title: "Осмотр здоровья",
          subtitle: "Признаков болезней нет",
          rightValue: null,
        },
      ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#280e12]/75 backdrop-blur-xs p-0 sm:p-4 overflow-hidden animate-in fade-in duration-150">
      <div className="relative w-full max-w-[430px] h-[100dvh] max-h-[100dvh] sm:h-auto sm:rounded-[34px] bg-white shadow-2xl flex flex-col justify-between overflow-hidden px-4 pt-[calc(0.85rem+env(safe-area-inset-top,0px))] sm:pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-4 space-y-3">
        {/* Top Bar: explicit high-contrast Back button >=48x48 */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            id="btn-vet-back"
            type="button"
            onClick={onClose}
            aria-label={language === "ky" ? "Артка" : "Назад"}
            className="min-w-[48px] min-h-[48px] px-3.5 rounded-full bg-[#280e12] text-[#fff5e4] font-bold text-sm flex items-center justify-center gap-1 hover:bg-[#661a21] active:scale-[0.98] transition-all cursor-pointer shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>{language === "ky" ? "Артка" : "Назад"}</span>
          </button>
          <h2 className="text-base sm:text-lg font-extrabold text-[#280e12]">
            {language === "ky" ? "Текшерүү отчёту" : "Отчёт о проверке"}
          </h2>
        </div>

        {/* Maroon Certificate Header Card matching Screen 05 */}
        <div className="bg-gradient-to-br from-[#661a21] to-[#280e12] text-[#fff5e4] rounded-[24px] p-4 space-y-2.5 shadow-xs shrink-0">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#fff5e4]/15 text-[#caa77b] text-[10px] font-bold uppercase tracking-wider">
            <Check className="w-3 h-3 stroke-[2.5]" />
            <span>ПРОВЕРЕНО</span>
          </div>

          <div>
            <h3 className="text-lg font-extrabold text-[#fff5e4] leading-tight">
              {title}
            </h3>
            <p className="text-xs text-[#caa77b] mt-0.5">{farmLine}</p>
          </div>

          <div className="pt-2.5 border-t border-[#fff5e4]/15 grid grid-cols-3 gap-2 text-left">
            <div>
              <span className="block text-[9px] uppercase tracking-wider text-[#caa77b]/80">
                ДАТА
              </span>
              <span className="text-xs font-bold text-[#fff5e4] tabular-nums">
                {inspectionDate}
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase tracking-wider text-[#caa77b]/80">
                ИНСПЕКТОР
              </span>
              <span className="text-xs font-bold text-[#fff5e4] truncate block">
                {inspectorName}
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase tracking-wider text-[#caa77b]/80">
                ОТЧЁТ
              </span>
              <span className="text-xs font-bold text-[#fff5e4] tabular-nums">
                {reportNum}
              </span>
            </div>
          </div>
        </div>

        {/* 5 Verification Rows in Borderless Reddish-Beige Cards (#f5e6e0) */}
        <div className="space-y-1.5 overflow-y-auto scrollbar-none min-h-0">
          {checklistRows.map((row, idx) => (
            <div
              key={idx}
              className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-6 h-6 rounded-full bg-white text-[#661a21] flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#280e12]">
                    {row.title}
                  </div>
                  <div className="text-[10px] text-[#91653d]">
                    {row.subtitle}
                  </div>
                </div>
              </div>

              {row.rightValue && (
                <span className="text-xs font-extrabold text-[#280e12] shrink-0 tabular-nums">
                  {row.rightValue}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Video Inspection Preview matching Screen 05 */}
        <div className="shrink-0">
          <PhotoPlaceholder
            src={getLivestockImage(
              title || livestock?.category,
              livestock?.imageUrl
            )}
            alt={`Видео осмотра — ${title}`}
            scrim
            rounded="rounded-2xl"
            className="w-full h-22 sm:h-24 flex flex-col justify-between p-3 relative"
          >
            <div className="flex-1 flex items-center justify-center">
              <div className="w-9 h-9 rounded-full bg-[#fff5e4]/95 text-[#661a21] flex items-center justify-center shadow-md">
                <Play className="w-4 h-4 fill-[#661a21] ml-0.5" />
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] font-semibold text-[#fff5e4] drop-shadow-xs">
              <span>Видео осмотра · 1:24</span>
              <span className="font-mono opacity-85">{reportNum}</span>
            </div>
          </PhotoPlaceholder>
        </div>

        {pdfNotice && (
          <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2 text-xs text-[#280e12] flex items-center justify-between shrink-0">
            <span>Отчёт {reportNum} ({inspectorName}) сформирован в PDF.</span>
            <button
              type="button"
              onClick={() => setPdfNotice(false)}
              className="text-[#661a21] font-bold ml-2 cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        {/* Bottom Bar: [ PDF ]  [ Перейти к покупке / Закрыть отчёт ] */}
        <div className="pt-1 flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setPdfNotice(true)}
            className="px-4 py-3 rounded-2xl bg-[#f5e6e0] hover:bg-[#edd8d0] text-[#280e12] font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer shrink-0"
          >
            <FileText className="w-4 h-4 text-[#661a21]" />
            <span>PDF</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              if (userRole !== "seller" && livestock && onBuyLivestock) {
                onBuyLivestock(livestock);
              }
            }}
            className="flex-1 py-3 px-5 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-bold text-xs sm:text-sm flex items-center justify-center shadow-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            {userRole === "seller" ? "Закрыть отчёт" : "Перейти к покупке"}
          </button>
        </div>
      </div>
    </div>
  );
};
