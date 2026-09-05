import React, { useState } from "react";
import { Livestock, Language } from "../types";
import { CATEGORIES, REGIONS, TRANSLATIONS } from "../data/culturalData";
import {
  Search,
  SlidersHorizontal,
  CheckCircle,
  Star,
  MapPin,
  Scale,
  ShieldCheck,
  X,
  Sparkles,
} from "lucide-react";

interface MarketplaceViewProps {
  livestockList: Livestock[];
  onSelectLivestock: (item: Livestock) => void;
  language: Language;
  onOpenVetModal: () => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  livestockList,
  onSelectLivestock,
  language,
  onOpenVetModal,
}) => {
  const t = TRANSLATIONS[language];

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [minWeight, setMinWeight] = useState(40);
  const [maxPrice, setMaxPrice] = useState(2500000);
  const [showFiltersModal, setShowFiltersModal] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // Filter items
  const filteredItems = livestockList.filter((item) => {
    // category
    if (selectedCategory !== "all" && item.category !== selectedCategory) return false;
    // region
    if (selectedRegion !== "all" && !item.region.toLowerCase().includes(selectedRegion.toLowerCase()))
      return false;
    // weight
    if (item.liveWeightKg < minWeight) return false;
    // price
    if (item.priceKgs > maxPrice) return false;
    // verified
    if (verifiedOnly && !item.verified) return false;
    // search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const inTitle = item.titleKy.toLowerCase().includes(q) || item.title.toLowerCase().includes(q);
      const inBreed = item.breed.toLowerCase().includes(q);
      const inLoc = item.location.toLowerCase().includes(q) || item.regionKy.toLowerCase().includes(q);
      if (!inTitle && !inBreed && !inLoc) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Search and Filter Trigger Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#888177] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-marketplace-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9.5 pr-4 py-2.5 bg-white border border-[#D5CEC2] rounded-xl text-xs sm:text-sm text-[#1E1B18] placeholder-[#9E978E] focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/30 shadow-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888177] hover:text-[#1E1B18]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          id="btn-open-marketplace-filters"
          onClick={() => setShowFiltersModal(true)}
          className={`px-3 py-2.5 rounded-xl border flex items-center gap-1.5 text-xs font-semibold shadow-xs transition-all ${
            selectedCategory !== "all" || selectedRegion !== "all" || verifiedOnly
              ? "bg-[#8B1E1E] text-white border-[#8B1E1E]"
              : "bg-white text-[#4A453E] border-[#D5CEC2] hover:bg-[#FAF7F2]"
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{language === "ky" ? "Чыпкалар" : "Фильтры"}</span>
        </button>
      </div>

      {/* Category Pills Bar (matching screenshot) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              id={`btn-category-${cat.id}`}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                isSelected
                  ? "bg-[#8B1E1E] text-[#FAF7F2] shadow-sm"
                  : "bg-white text-[#4A453E] border border-[#D5CEC2] hover:bg-[#FAF7F2]"
              }`}
            >
              <span>{language === "ky" ? cat.nameKy : cat.nameRu}</span>
            </button>
          );
        })}
      </div>

      {/* Verification & Trust Banner */}
      <div className="bg-gradient-to-r from-[#FAF3EA] to-[#F5EFEB] rounded-xl p-2.5 border border-[#E5DFD5] flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-[#4A453E]">
          <ShieldCheck className="w-4 h-4 text-[#D97706] flex-shrink-0" />
          <span className="text-[11px] sm:text-xs">
            {language === "ky"
              ? "Бардык малдар Госветинспекция тарабынан тастыкталган"
              : "100% скота проверено вет-службами КР"}
          </span>
        </div>
        <button
          id="btn-verify-cert-banner"
          onClick={onOpenVetModal}
          className="text-[11px] font-bold text-[#8B1E1E] hover:underline flex-shrink-0"
        >
          {language === "ky" ? "Сертификат текшерүү →" : "Проверить сертификат →"}
        </button>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#6B655D] px-1">
        <span>
          {language === "ky" ? "Табылган мал саны" : "Найдено предложений"}:{" "}
          <strong className="text-[#1E1B18]">{filteredItems.length}</strong>
        </span>
        {(selectedCategory !== "all" || selectedRegion !== "all") && (
          <button
            onClick={() => {
              setSelectedCategory("all");
              setSelectedRegion("all");
              setVerifiedOnly(false);
            }}
            className="text-[11px] text-[#8B1E1E] hover:underline"
          >
            {language === "ky" ? "Чыпкаларды тазалоо" : "Сбросить фильтры"}
          </button>
        )}
      </div>

      {/* Livestock Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-2xl border border-[#E5DFD5] p-6 space-y-2">
          <p className="text-sm font-semibold text-[#1E1B18]">
            {language === "ky" ? "Бул чыпкалар боюнча мал табылган жок" : "По вашему запросу ничего не найдено"}
          </p>
          <p className="text-xs text-[#6B655D]">
            {language === "ky"
              ? "Чыпкаларды кеңейтиңиз же башка аймакты тандаңыз."
              : "Попробуйте изменить параметры поиска или сбросить фильтры."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              id={`livestock-card-${item.id}`}
              onClick={() => onSelectLivestock(item)}
              className="group bg-white rounded-2xl border border-[#E5DFD5] hover:border-[#8B1E1E]/50 shadow-xs hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col"
            >
              {/* Photo & Badge */}
              <div className="relative h-44 w-full bg-[#EFE9DF] overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Verified Pill */}
                {item.verified && (
                  <div className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-xs text-[#16A34A] text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1 border border-emerald-200">
                    <CheckCircle className="w-3 h-3 text-[#16A34A]" />
                    <span>{t.verifiedBadge}</span>
                  </div>
                )}

                {/* Ustukan suitability tag */}
                <div className="absolute bottom-2.5 left-2.5 bg-black/70 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-[#F59E0B]" />
                  <span>{item.ustukanCount} устукан</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
                <div>
                  <div className="flex items-start justify-between gap-1">
                    <h3 className="font-bold text-sm text-[#1E1B18] line-clamp-1 group-hover:text-[#8B1E1E] transition-colors">
                      {language === "ky" ? item.titleKy : (item.titleRu || item.title)}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-[#6B655D] mt-1 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Scale className="w-3 h-3 text-[#888177]" />
                      <strong>{item.liveWeightKg} кг</strong> ({language === "ky" ? "эт" : "мясо"}: ~{item.cleanMeatKg} кг)
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-0.5 text-amber-600 font-semibold">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                      {item.rating} ({item.reviewCount})
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-[#888177] mt-1">
                    <MapPin className="w-3 h-3 text-[#8B1E1E] flex-shrink-0" />
                    <span className="line-clamp-1">
                      {language === "ky" ? (item.regionKy || item.location) : (item.regionRu || item.location)}
                    </span>
                  </div>
                </div>

                {/* Footer: Price & Quick Action */}
                <div className="pt-2 border-t border-[#F0EAE1] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[#888177] block leading-none mb-0.5">
                      {language === "ky" ? "Баасы:" : "Цена:"}
                    </span>
                    <span className="text-base font-bold text-[#8B1E1E]">
                      {item.priceKgs.toLocaleString()} KGS
                    </span>
                  </div>

                  <button
                    id={`btn-card-view-${item.id}`}
                    type="button"
                    className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#8B1E1E] text-[#1E1B18] hover:text-white font-semibold text-xs border border-[#D5CEC2] transition-all"
                  >
                    {language === "ky" ? "Паспорт" : "Паспорт"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filter Modal */}
      {showFiltersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-[#FAF7F2] w-full max-w-md rounded-2xl p-4 sm:p-5 border border-[#8B1E1E]/30 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5DFD5] pb-2.5">
              <h3 className="font-bold text-base text-[#1E1B18] font-['Cinzel',serif]">
                {language === "ky" ? "Чыпкалар" : "Фильтры поиска"}
              </h3>
              <button
                onClick={() => setShowFiltersModal(false)}
                className="p-1 rounded-lg text-[#888177] hover:text-[#1E1B18]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Weight Slider */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-[#4A453E] mb-1">
                <span>{language === "ky" ? "Тирүүлөй салмак (мин.)" : "Живой вес (мин.)"}:</span>
                <span className="text-[#8B1E1E]">{minWeight} кг +</span>
              </div>
              <input
                id="range-filter-weight"
                type="range"
                min="40"
                max="450"
                step="10"
                value={minWeight}
                onChange={(e) => setMinWeight(Number(e.target.value))}
                className="w-full accent-[#8B1E1E]"
              />
              <div className="flex justify-between text-[10px] text-[#888177]">
                <span>40 кг (Кой)</span>
                <span>200 кг (Бука)</span>
                <span>450 кг (Жылкы)</span>
              </div>
            </div>

            {/* Max Price */}
            <div>
              <label className="block text-xs font-semibold text-[#4A453E] mb-1">
                {language === "ky" ? "Максималдуу баа" : "Максимальная цена"} (KGS)
              </label>
              <select
                id="select-filter-max-price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs text-[#1E1B18]"
              >
                <option value={40000}>40 000 KGS чейин</option>
                <option value={70000}>70 000 KGS чейин</option>
                <option value={150000}>150 000 KGS чейин</option>
                <option value={220000}>220 000 KGS чейин</option>
                <option value={2500000}>Баардык баалар (2 500 000 сомго чейин)</option>
              </select>
            </div>

            {/* Region */}
            <div>
              <label className="block text-xs font-semibold text-[#4A453E] mb-1">
                {t.region}
              </label>
              <select
                id="select-filter-region"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs text-[#1E1B18]"
              >
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {language === "ky" ? r.nameKy : language === "ru" ? r.nameRu : r.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Verified Only Checkbox */}
            <label className="flex items-center gap-2 text-xs font-medium text-[#1E1B18] cursor-pointer">
              <input
                id="checkbox-filter-verified"
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 accent-[#8B1E1E] rounded"
              />
              <span>{language === "ky" ? "Ветеринардык тастыктамасы бар гана малдар" : "Только с ветеринарным сертификатом"}</span>
            </label>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-2 border-t border-[#E5DFD5]">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSelectedRegion("all");
                  setMinWeight(40);
                  setMaxPrice(2500000);
                  setVerifiedOnly(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-white border border-[#D5CEC2] text-xs font-semibold text-[#6B655D] hover:bg-[#EFE9DF]"
              >
                {language === "ky" ? "Тазалоо" : "Сбросить"}
              </button>
              <button
                type="button"
                onClick={() => setShowFiltersModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#8B1E1E] text-white text-xs font-semibold hover:bg-[#781717] shadow-sm"
              >
                {language === "ky" ? `Көрсөтүү (${filteredItems.length})` : `Показать (${filteredItems.length})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
