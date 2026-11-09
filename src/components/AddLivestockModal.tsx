import React, { useState } from "react";
import { Livestock, Language } from "../types";
import {
  PhotoPlaceholder,
  TORQU_IMAGES,
  getLivestockImage,
} from "./BrandAssets";
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
  Camera,
  Video,
} from "lucide-react";

interface AddLivestockModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onLivestockAdded: (item: Livestock) => void;
}

/**
 * Screen 10 · Новый лот ("Фото и видео")
 * - Fits cleanly without vertical or horizontal scroll
 * - Borderless warm reddish-beige panels (#f5e6e0)
 * - 2x2 grid of pure dashed PhotoPlaceholders
 */
export const AddLivestockModal: React.FC<AddLivestockModalProps> = ({
  isOpen,
  onClose,
  onLivestockAdded,
}) => {
  const [step, setStep] = useState<3 | 4>(3);
  const [torquInspect, setTorquInspect] = useState(true);
  const [title, setTitle] = useState("Жеребец, 4 года");
  const [category, setCategory] = useState<Livestock["category"]>("horses");
  const [breed, setBreed] = useState("Кыргызская порода");
  const [weightKg, setWeightKg] = useState(420);
  const [priceKgs, setPriceKgs] = useState(185000);
  const [region, setRegion] = useState("Иссык-Куль · Чолпон-Ата");

  if (!isOpen) return null;

  const handlePublish = () => {
    const newItem: Livestock = {
      id: "live-" + Date.now(),
      category,
      title,
      titleRu: title,
      titleKy: title,
      breed,
      liveWeightKg: Number(weightKg) || 420,
      cleanMeatKg: Math.round((Number(weightKg) || 420) * 0.55),
      ustukanCount: 24,
      priceKgs: Number(priceKgs) || 185000,
      region: "Issyk-Kul",
      regionRu: "Иссык-Куль",
      regionKy: "Ысык-Көл",
      location: region,
      rating: 4.9,
      reviewCount: 38,
      imageUrl: getLivestockImage(`${title} ${category}`),
      age: "4 года",
      videoCount: 5,
      verified: torquInspect,
      healthStatus: "Признаков болезней нет",
      bodyConditionScore: "9.0 / 10",
      vetCertificateNumber: "KG-VET-2026-1042",
      vetInspector: "А. Токтогулов",
      inspectionDate: "28.10.2026",
      reportNumber: "№ 1042",
      deliveryFeeKgs: 6500,
      vaccines: [
        { name: "Ветеринарный паспорт", date: "28.10.2026", status: "valid" },
      ],
      seller: {
        id: "seller-akbulak",
        name: "Азамат Бектуров",
        phone: "+996 700 000 000",
        farmName: "Ферма «Ак-Булак»",
        trustScore: 4.9,
        dealsCompleted: 38,
        memberSince: "2026",
        badge: "Проверено Torqu",
        isVerifiedSupplier: true,
      },
      eventSuitability: ["Той", "Куран окутуу"],
    };

    onLivestockAdded(newItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#280e12]/75 backdrop-blur-xs p-0 sm:p-4 overflow-hidden animate-in fade-in duration-150">
      <div className="relative w-full max-w-[410px] h-[100dvh] max-h-[100dvh] sm:h-auto sm:rounded-[36px] bg-white shadow-2xl flex flex-col justify-between overflow-hidden px-5 pt-[calc(0.85rem+env(safe-area-inset-top,0px))] sm:pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-4 space-y-3">
        {/* Top Step Bar matching Screen 10 */}
        <div className="flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => (step === 4 ? setStep(3) : onClose())}
            className="w-9 h-9 rounded-full bg-[#f5e6e0] text-[#280e12] flex items-center justify-center active:scale-[0.98] cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-1.5 flex-1 max-w-[180px] mx-3">
            <span className="h-1 flex-1 rounded-full bg-[#661a21]" />
            <span className="h-1 flex-1 rounded-full bg-[#661a21]" />
            <span className="h-1 flex-1 rounded-full bg-[#661a21]" />
            <span
              className={`h-1 flex-1 rounded-full ${
                step === 4 ? "bg-[#661a21]" : "bg-[#f5e6e0]"
              }`}
            />
          </div>

          <span className="text-[10px] font-bold uppercase tracking-wider text-[#91653d] tabular-nums">
            ШАГ {step} / 4
          </span>
        </div>

        {/* Content Body */}
        <div className="space-y-3 overflow-y-auto scrollbar-none min-h-0">
          {step === 3 ? (
            <>
              <div>
                <h2 className="text-xl font-extrabold text-[#280e12]">
                  Фото и видео
                </h2>
                <p className="text-xs text-[#91653d] mt-0.5 leading-relaxed">
                  Покупатель выбирает глазами. Добавьте минимум 3 фото и короткое видео.
                </p>
              </div>

              {/* 2x2 Grid matching Screen 10: 2 uploaded photos + 2 dashed upload slots */}
              <div className="grid grid-cols-2 gap-2.5">
                {/* Slot 1: Главное */}
                <PhotoPlaceholder
                  src={TORQU_IMAGES.stallionBarn}
                  alt="Главное фото"
                  rounded="rounded-[20px]"
                  className="w-full h-24 sm:h-26 p-2.5 flex items-start justify-start"
                >
                  <span className="px-2.5 py-0.5 rounded-full bg-[#fff5e4]/95 text-[#280e12] text-[10px] font-bold shadow-xs">
                    Главное
                  </span>
                </PhotoPlaceholder>

                {/* Slot 2: Фото сбоку */}
                <PhotoPlaceholder
                  src={TORQU_IMAGES.horsePasture}
                  alt="Фото сбоку"
                  scrim
                  rounded="rounded-[20px]"
                  className="w-full h-24 sm:h-26 p-2.5 flex items-end justify-start"
                >
                  <span className="text-[10px] font-bold text-[#fff5e4] drop-shadow-xs">
                    Фото сбоку
                  </span>
                </PhotoPlaceholder>

                {/* Slot 3: Добавить фото (Dashed upload slot) */}
                <PhotoPlaceholder
                  dashed
                  rounded="rounded-[20px]"
                  className="w-full h-24 sm:h-26 flex flex-col items-center justify-center gap-1.5 text-[#91653d] hover:bg-[#edd8d0]/60 transition-colors cursor-pointer"
                >
                  <Camera className="w-5 h-5 text-[#661a21]" />
                  <span className="text-[11px] font-semibold text-[#280e12]">
                    Добавить фото
                  </span>
                </PhotoPlaceholder>

                {/* Slot 4: Видео до 30 с (Dashed upload slot) */}
                <PhotoPlaceholder
                  dashed
                  rounded="rounded-[20px]"
                  className="w-full h-24 sm:h-26 flex flex-col items-center justify-center gap-1.5 text-[#91653d] hover:bg-[#edd8d0]/60 transition-colors cursor-pointer"
                >
                  <Video className="w-5 h-5 text-[#661a21]" />
                  <span className="text-[11px] font-semibold text-[#280e12]">
                    Видео до 30 с
                  </span>
                </PhotoPlaceholder>
              </div>

              {/* Advice Callout matching Screen 10 (Borderless reddish-beige) */}
              <div className="bg-[#f5e6e0] rounded-2xl p-3 flex items-start gap-2.5">
                <Zap className="w-4 h-4 text-[#661a21] shrink-0 mt-0.5" />
                <p className="text-xs text-[#280e12] leading-relaxed">
                  Снимите животное сбоку, в полный рост и при дневном свете.
                  Такие лоты продаются быстрее.
                </p>
              </div>

              {/* Maroon Torqu Inspection Card matching Screen 10 */}
              <div className="bg-[#661a21] text-[#fff5e4] rounded-[22px] p-3.5 flex items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#caa77b] shrink-0" />
                  <div>
                    <div className="text-xs sm:text-sm font-bold">
                      Проверка Torqu
                    </div>
                    <div className="text-[11px] text-[#caa77b]">
                      Выезд инспектора: Пт 6 ноя
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={torquInspect}
                  onClick={() => setTorquInspect((v) => !v)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                    torquInspect ? "bg-[#caa77b]" : "bg-[#280e12]"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      torquInspect ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </>
          ) : (
            /* Step 4: Quick Lot Parameters Confirmation */
            <div className="space-y-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#280e12]">
                  Параметры лота
                </h2>
                <p className="text-xs text-[#91653d] mt-0.5">
                  Проверьте данные перед публикацией в каталоге Torqu
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2">
                  <label className="block text-[9px] font-bold uppercase text-[#91653d]">
                    Заголовок лота
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-[#280e12] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2">
                    <label className="block text-[9px] font-bold uppercase text-[#91653d]">
                      Вид скота
                    </label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as Livestock["category"])
                      }
                      className="w-full bg-transparent text-xs font-bold text-[#280e12] focus:outline-none"
                    >
                      <option value="horses">Лошади</option>
                      <option value="bulls">КРС</option>
                      <option value="sheep">Овцы</option>
                      <option value="goats">Козы</option>
                    </select>
                  </div>

                  <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2">
                    <label className="block text-[9px] font-bold uppercase text-[#91653d]">
                      Порода
                    </label>
                    <input
                      type="text"
                      value={breed}
                      onChange={(e) => setBreed(e.target.value)}
                      className="w-full bg-transparent text-xs font-bold text-[#280e12] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2">
                    <label className="block text-[9px] font-bold uppercase text-[#91653d]">
                      Живой вес (кг)
                    </label>
                    <input
                      type="number"
                      value={weightKg}
                      onChange={(e) => setWeightKg(Number(e.target.value))}
                      className="w-full bg-transparent text-xs font-bold text-[#280e12] focus:outline-none tabular-nums"
                    />
                  </div>

                  <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2">
                    <label className="block text-[9px] font-bold uppercase text-[#91653d]">
                      Цена (сом)
                    </label>
                    <input
                      type="number"
                      value={priceKgs}
                      onChange={(e) => setPriceKgs(Number(e.target.value))}
                      className="w-full bg-transparent text-xs font-bold text-[#280e12] focus:outline-none tabular-nums"
                    />
                  </div>
                </div>

                <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2">
                  <label className="block text-[9px] font-bold uppercase text-[#91653d]">
                    Регион и адрес фермы
                  </label>
                  <input
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-[#280e12] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Bar matching Screen 10: [ Назад ]  [ Далее > ] */}
        <div className="pt-1 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => (step === 4 ? setStep(3) : onClose())}
            className="px-6 py-3 rounded-2xl bg-[#f5e6e0] hover:bg-[#edd8d0] text-[#280e12] font-bold text-xs sm:text-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            Назад
          </button>

          <button
            type="button"
            onClick={() => (step === 3 ? setStep(4) : handlePublish())}
            className="flex-1 py-3 px-5 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>{step === 3 ? "Далее" : "Опубликовать лот"}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
