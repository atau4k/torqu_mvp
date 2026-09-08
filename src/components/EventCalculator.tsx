import React, { useState, useEffect } from "react";
import { EVENT_TYPES, REGIONS, TRANSLATIONS } from "../data/culturalData";
import { Language, EventCalculation, Livestock } from "../types";
import { Sparkles, Minus, Plus, ChevronRight, CheckCircle2, Info, AlertCircle, HelpCircle } from "lucide-react";
import { KyrgyzOrnament } from "./KyrgyzOrnament";

interface EventCalculatorProps {
  language: Language;
  onOpenAksakalChat: (initialPrompt?: string) => void;
  onSelectLivestock: (item: Livestock) => void;
  livestockList: Livestock[];
  onOpenAiGuide?: () => void;
}

export const EventCalculator: React.FC<EventCalculatorProps> = ({
  language,
  onOpenAksakalChat,
  onSelectLivestock,
  livestockList,
  onOpenAiGuide,
}) => {
  const t = TRANSLATIONS[language];

  const [aiStatus, setAiStatus] = useState<"active" | "fallback" | "loading">("loading");

  useEffect(() => {
    let mounted = true;
    fetch("/api/ai-status")
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        setAiStatus(data.status === "active" ? "active" : "fallback");
      })
      .catch(() => {
        if (mounted) setAiStatus("fallback");
      });
    return () => {
      mounted = false;
    };
  }, []);

  const [selectedEventType, setSelectedEventType] = useState("kyz_uzatuu");
  const [guestCount, setGuestCount] = useState(150);
  const [budget, setBudget] = useState(150000);
  const [selectedRegion, setSelectedRegion] = useState("Chuy Region");
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationResult, setCalculationResult] = useState<EventCalculation | null>(null);

  const handleGuestsChange = (delta: number) => {
    setGuestCount((prev) => Math.max(10, Math.min(1000, prev + delta)));
  };

  const handleCalculate = async () => {
    setIsCalculating(true);
    try {
      const res = await fetch("/api/calculate-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType: EVENT_TYPES.find((e) => e.id === selectedEventType)?.nameKy || "Той",
          guests: guestCount,
          budget,
          region: selectedRegion,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCalculationResult(data.calculation);
      }
    } catch (err) {
      console.error("Calculation failed:", err);
      // Fallback calculation
      const cleanMeat = Math.ceil(guestCount * 0.45);
      const liveWeight = Math.ceil(cleanMeat / 0.58);
      setCalculationResult({
        eventType: EVENT_TYPES.find((e) => e.id === selectedEventType)?.nameKy || "Той",
        guests: guestCount,
        requiredCleanMeatKg: cleanMeat,
        requiredLiveWeightKg: liveWeight,
        recommendedCategory: guestCount > 180 ? "horses" : guestCount > 60 ? "bulls" : "sheep",
        recommendedTitle: guestCount > 180 ? "Семиз байтал / Жылкы" : guestCount > 60 ? "Семиз бука" : "Арашан кочкор",
        ustukanPortions: guestCount > 180 ? 24 : 12,
        estimatedPriceKgs: Math.min(budget, guestCount * 950),
        explanationKy: `${guestCount} кишилик салтанатка болжол менен ${cleanMeat} кг таза эт керектелет жана устукандар толук табактарга жетет.`,
        explanationRu: `На ${guestCount} гостей потребуется около ${cleanMeat} кг чистого мяса с полным набором устуканов.`,
        matchedOptions: livestockList.slice(0, 2),
      });
    } finally {
      setIsCalculating(false);
    }
  };

  // Find livestock matching recommendation or fallback
  const matchedLivestock =
    calculationResult?.matchedOptions?.[0] ||
    livestockList.find((m) => m.category === calculationResult?.recommendedCategory) ||
    livestockList[0];

  return (
    <div className="space-y-4">
      {/* 1. Digital Aksakal Hero Card as shown in the top of home screen */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#8B1E1E] via-[#7B1515] to-[#5C1010] p-4 text-[#FAF7F2] shadow-lg border border-[#A52A2A]/40">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-36 h-36 opacity-15 pointer-events-none">
          <KyrgyzOrnament variant="bull-crest" color="#FAF7F2" className="w-full h-full" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#FAF7F2] p-0.5 shadow-md flex-shrink-0 border-2 border-[#D97706] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=240&q=80"
                alt="Aksakal"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-bold text-base sm:text-lg tracking-tight font-['Cinzel',serif]">
                  Digital Aksakal
                </h3>
                {aiStatus === "active" ? (
                  <span className="text-[10px] bg-emerald-700/80 text-emerald-100 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Gemini AI
                  </span>
                ) : (
                  <button
                    id="btn-hero-ai-guide"
                    onClick={onOpenAiGuide}
                    className="text-[10px] bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 border border-amber-400/40 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 transition-all"
                    title={language === "ky" ? "AI туташуу колдонмосу" : "Инструкция по подключению Gemini AI (401)"}
                  >
                    <AlertCircle className="w-2.5 h-2.5 text-amber-300" />
                    <span>{language === "ky" ? "Резерв (401) • Оңдоо" : "Резервный режим (401) • Инструкция"}</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-[#FAF7F2]/85 line-clamp-1">
                {language === "ky"
                  ? "Той-аштарга мал жана устукан эсеби боюнча акылман кеңеш"
                  : "Расчет скота и обычаев устуканов для ваших торжеств"}
              </p>
            </div>
          </div>

          <button
            id="btn-ask-aksakal-banner"
            onClick={() => onOpenAksakalChat()}
            className="self-start sm:self-auto flex-shrink-0 px-3.5 py-2 rounded-xl bg-[#FAF7F2] text-[#8B1E1E] font-semibold text-xs shadow-md hover:bg-white active:scale-95 transition-all flex items-center gap-1.5 border border-[#FAF7F2]/60"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
            <span>{t.askAiBtn}</span>
          </button>
        </div>
      </div>

      {/* 2. Event Calculator Form Card */}
      <div className="bg-[#FAF7F2] rounded-2xl p-4 sm:p-5 border border-[#E5DFD5] shadow-sm">
        <div className="flex items-center justify-between mb-3.5 border-b border-[#E8E1D5] pb-2.5">
          <div>
            <h2 className="text-base font-bold text-[#1E1B18] font-['Cinzel',serif] flex items-center gap-2">
              <span>{t.calculatorTitle}</span>
            </h2>
            <p className="text-xs text-[#6B655D]">{t.calculatorDesc}</p>
          </div>
          <div className="text-[11px] px-2 py-0.5 bg-[#8B1E1E]/10 text-[#8B1E1E] rounded-md font-medium whitespace-nowrap">
            {language === "ky" ? "Салттык норма" : "Обычаи и нормы"}
          </div>
        </div>

        <div className="space-y-3.5">
          {/* Event Type Select */}
          <div>
            <label className="block text-xs font-semibold text-[#4A453E] mb-1">
              {t.eventType}
            </label>
            <select
              id="select-event-type"
              value={selectedEventType}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedEventType(val);
                const found = EVENT_TYPES.find((et) => et.id === val);
                if (found) {
                  setGuestCount(found.guestsDefault);
                  setBudget(found.budgetDefault);
                }
              }}
              className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-sm text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/30"
            >
              {EVENT_TYPES.map((et) => (
                <option key={et.id} value={et.id}>
                  {language === "ky" ? et.nameKy : et.nameRu}
                </option>
              ))}
            </select>
          </div>

          {/* Guests Counter */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[#4A453E]">
                {t.guests}
              </label>
              <span className="text-xs font-bold text-[#8B1E1E]">
                {guestCount} {language === "ky" ? "адам" : "чел."}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                id="btn-guests-minus"
                type="button"
                onClick={() => handleGuestsChange(-25)}
                className="w-10 h-10 rounded-xl bg-white border border-[#D5CEC2] flex items-center justify-center text-[#1E1B18] active:bg-[#EFE9DF] hover:border-[#8B1E1E]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                id="input-guests"
                type="number"
                min="10"
                max="1000"
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value) || 10)}
                className="flex-1 bg-white border border-[#D5CEC2] rounded-xl py-2 text-center text-sm font-bold text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/30"
              />
              <button
                id="btn-guests-plus"
                type="button"
                onClick={() => handleGuestsChange(25)}
                className="w-10 h-10 rounded-xl bg-white border border-[#D5CEC2] flex items-center justify-center text-[#1E1B18] active:bg-[#EFE9DF] hover:border-[#8B1E1E]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Budget & Region Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4A453E] mb-1">
                {t.budget} (KGS)
              </label>
              <select
                id="select-budget"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/30"
              >
                <option value={35000}>35 000 KGS (Кой)</option>
                <option value={60000}>60 000 KGS (Арашан кочкор)</option>
                <option value={115000}>115 000 KGS (Уй)</option>
                <option value={150000}>150 000 KGS (Семиз бука)</option>
                <option value={200000}>200 000 KGS (Байтал / 2 бука)</option>
                <option value={300000}>300 000+ KGS (Чоң той)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A453E] mb-1">
                {t.region}
              </label>
              <select
                id="select-region"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs sm:text-sm text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/30"
              >
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {language === "ky" ? r.nameKy : language === "ru" ? r.nameRu : r.nameEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Calculate Button */}
          <button
            id="btn-calculate-event"
            type="button"
            onClick={handleCalculate}
            disabled={isCalculating}
            className="w-full py-3 rounded-xl bg-[#8B1E1E] hover:bg-[#781717] active:scale-[0.99] text-[#FAF7F2] font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2"
          >
            {isCalculating ? (
              <span className="inline-block animate-spin">⚪</span>
            ) : (
              <Sparkles className="w-4 h-4 text-[#F59E0B]" />
            )}
            <span>{isCalculating ? "Эсептелүүдө..." : t.calculateBtn}</span>
          </button>
        </div>
      </div>

      {/* 3. Recommendation Card (Rendered automatically or after calculation) */}
      <div className="bg-white rounded-2xl overflow-hidden border border-[#E5DFD5] shadow-md">
        <div className="p-3.5 bg-gradient-to-r from-[#FAF7F2] to-[#F2EDE4] border-b border-[#E5DFD5] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-pulse" />
            <h3 className="text-xs sm:text-sm font-bold text-[#1E1B18]">
              {language === "ky" ? "Сиздин иш-чараңызга сунуш" : "Рекомендация для вашего мероприятия"}
            </h3>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8B1E1E] text-white tracking-wide">
            {t.bestChoice}
          </span>
        </div>

        <div className="p-4">
          <div className="flex flex-col sm:flex-row gap-3.5 items-start">
            <div className="relative w-full sm:w-36 h-36 rounded-xl overflow-hidden flex-shrink-0 shadow-inner bg-[#EFE9DF]">
              <img
                src={matchedLivestock.imageUrl}
                alt={matchedLivestock.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-1.5 left-1.5 text-[9px] bg-black/70 text-white px-1.5 py-0.5 rounded font-medium backdrop-blur-xs flex items-center gap-1">
                <CheckCircle2 className="w-2.5 h-2.5 text-[#22C55E]" />
                Вет-паспорт
              </span>
            </div>

            <div className="flex-1 space-y-2">
              <div>
                <h4 className="font-bold text-base text-[#1E1B18] line-clamp-1">
                  {language === "ky" ? matchedLivestock.titleKy : (matchedLivestock.titleRu || matchedLivestock.title)}
                </h4>
                <p className="text-xs text-[#6B655D]">
                  {matchedLivestock.breed} • {language === "ky" ? matchedLivestock.regionKy : (matchedLivestock.regionRu || matchedLivestock.region)}
                </p>
              </div>

              {/* Specs pill list */}
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <div className="bg-[#FAF7F2] p-1.5 rounded-lg border border-[#E8E1D5]">
                  <span className="text-[#888177] block text-[10px]">
                    {language === "ky" ? "Тирүүлөй салмак:" : "Живой вес:"}
                  </span>
                  <span className="font-bold text-[#1E1B18]">
                    {calculationResult?.requiredLiveWeightKg || matchedLivestock.liveWeightKg} кг
                  </span>
                </div>
                <div className="bg-[#FAF7F2] p-1.5 rounded-lg border border-[#E8E1D5]">
                  <span className="text-[#888177] block text-[10px]">
                    {language === "ky" ? "Таза эт:" : "Чистое мясо:"}
                  </span>
                  <span className="font-bold text-[#16A34A]">
                    ~{calculationResult?.requiredCleanMeatKg || matchedLivestock.cleanMeatKg} кг
                  </span>
                </div>
                <div className="bg-[#FAF7F2] p-1.5 rounded-lg border border-[#E8E1D5]">
                  <span className="text-[#888177] block text-[10px]">
                    {language === "ky" ? "Устукан саны:" : "Устуканы:"}
                  </span>
                  <span className="font-bold text-[#1E1B18]">
                    {calculationResult?.ustukanPortions || matchedLivestock.ustukanCount} {language === "ky" ? "порция" : "порций"}
                  </span>
                </div>
                <div className="bg-[#FAF7F2] p-1.5 rounded-lg border border-[#E8E1D5]">
                  <span className="text-[#888177] block text-[10px]">
                    {language === "ky" ? "Санитардык баа:" : "Вет-оценка:"}
                  </span>
                  <span className="font-bold text-[#D97706]">
                    {matchedLivestock.bodyConditionScore.split(" ")[0]} / 10
                  </span>
                </div>
              </div>

              {/* Cultural quote / note */}
              {calculationResult && (
                <div className="p-2 rounded-lg bg-[#FAF7F2] border-l-2 border-[#8B1E1E] text-[11px] text-[#4A453E] flex items-start gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#8B1E1E] flex-shrink-0 mt-0.5" />
                  <p>
                    {language === "ky"
                      ? calculationResult.explanationKy
                      : calculationResult.explanationRu}
                  </p>
                </div>
              )}

              <div className="pt-1 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] text-[#888177] block">{t.estimatedPrice}:</span>
                  <span className="text-base sm:text-lg font-bold text-[#8B1E1E]">
                    {matchedLivestock.priceKgs.toLocaleString()} KGS
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    id="btn-ask-custom-event"
                    onClick={() =>
                      onOpenAksakalChat(
                        language === "ky"
                          ? `Мага ${guestCount} адамдык ${EVENT_TYPES.find((e) => e.id === selectedEventType)?.nameKy} үчүн мал тандоого толук устукандар эрежеси менен кеңеш бериңиз.`
                          : `Посоветуйте скот для ${EVENT_TYPES.find((e) => e.id === selectedEventType)?.nameRu || "тоя"} на ${guestCount} гостей с расчетом мяса и традиционных устуканов.`
                      )
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#EFE9DF] text-[#1E1B18] text-xs font-semibold border border-[#D5CEC2]"
                    title={language === "ky" ? "Аксакалдан суроо" : "Совет Аксакала"}
                  >
                    {language === "ky" ? "Аксакал кеңеши" : "Совет Аксакала"}
                  </button>

                  <button
                    id="btn-view-recommendation-details"
                    onClick={() => onSelectLivestock(matchedLivestock)}
                    className="px-3 py-1.5 rounded-xl bg-[#8B1E1E] hover:bg-[#781717] text-[#FAF7F2] text-xs font-semibold flex items-center gap-1 shadow-sm active:scale-95 transition-all"
                  >
                    <span>{t.viewOptions}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
