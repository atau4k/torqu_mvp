import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Livestock, Language } from "../types";
import {
  PhotoPlaceholder,
  DualRangeSlider,
  getLivestockImage,
} from "./BrandAssets";
import {
  Search,
  SlidersHorizontal,
  Heart,
  MapPin,
  ChevronDown,
  Bell,
  Check,
  Star,
} from "lucide-react";

interface MarketplaceViewProps {
  livestockList: Livestock[];
  onSelectLivestock: (item: Livestock) => void;
  language: Language;
  onOpenVetModal: () => void;
  favoriteIds?: string[];
  onToggleFavorite?: (id: string) => void;
}

const REGION_OPTIONS = [
  { id: "all", ru: "Все области КР" },
  { id: "chuy", ru: "Чуйская область" },
  { id: "issyk-kul", ru: "Иссык-Куль" },
  { id: "naryn", ru: "Нарын" },
  { id: "talas", ru: "Талас" },
  { id: "osh", ru: "Ош" },
];

const CATEGORY_CHIPS = [
  { id: "horses", ru: "Лошади" },
  { id: "bulls", ru: "КРС" },
  { id: "sheep", ru: "Овцы" },
  { id: "goats", ru: "Козы" },
];

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  livestockList,
  onSelectLivestock,
  favoriteIds = [],
  onToggleFavorite,
}) => {
  // Search & Region Header state
  const [searchQuery, setSearchQuery] = useState("");
  const [headerRegion, setHeaderRegion] = useState("chuy");
  const [showRegionDropdown, setShowRegionDropdown] = useState(false);

  // Unified Catalog + Favorites toggle
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Screen 03 · Фильтры state (with dual-thumb range sliders)
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [selectedSpecies, setSelectedSpecies] = useState<string>("all");
  const [minAge, setMinAge] = useState<number>(2);
  const [maxAge, setMaxAge] = useState<number>(6);
  const [minWeight, setMinWeight] = useState<number>(40);
  const [maxWeight, setMaxWeight] = useState<number>(500);
  const [minPriceStr, setMinPriceStr] = useState<string>("5000");
  const [maxPriceStr, setMaxPriceStr] = useState<string>("250000");
  const [filterRegion, setFilterRegion] = useState<string>("all");
  const [onlyVerifiedTorqu, setOnlyVerifiedTorqu] = useState<boolean>(true);

  const minPriceVal = Number(minPriceStr.replace(/\s+/g, "")) || 0;
  const maxPriceVal = Number(maxPriceStr.replace(/\s+/g, "")) || 1000000;

  const filteredItems = livestockList.filter((item) => {
    if (showFavoritesOnly && !favoriteIds.includes(item.id)) return false;

    if (selectedSpecies !== "all") {
      if (selectedSpecies === "bulls") {
        if (item.category !== "bulls" && item.category !== "cows") return false;
      } else if (item.category !== selectedSpecies) {
        return false;
      }
    }

    if (filterRegion !== "all") {
      const regText = `${item.region} ${item.regionRu || ""} ${item.location}`.toLowerCase();
      if (filterRegion === "chuy" && !regText.includes("чуй") && !regText.includes("chuy"))
        return false;
      if (filterRegion === "issyk-kul" && !regText.includes("иссык") && !regText.includes("issyk"))
        return false;
      if (filterRegion === "naryn" && !regText.includes("нарын") && !regText.includes("naryn"))
        return false;
      if (filterRegion === "talas" && !regText.includes("талас") && !regText.includes("talas"))
        return false;
      if (filterRegion === "osh" && !regText.includes("ош") && !regText.includes("osh"))
        return false;
    }

    if (item.liveWeightKg < minWeight || item.liveWeightKg > maxWeight) return false;
    if (item.priceKgs < minPriceVal || item.priceKgs > maxPriceVal) return false;
    if (onlyVerifiedTorqu && !item.verified) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const haystack = `${item.title} ${item.titleRu || ""} ${item.breed} ${item.location} ${item.seller.farmName}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  const handleResetFilters = () => {
    setSelectedSpecies("all");
    setMinAge(2);
    setMaxAge(6);
    setMinWeight(40);
    setMaxWeight(500);
    setMinPriceStr("5000");
    setMaxPriceStr("250000");
    setFilterRegion("all");
    setOnlyVerifiedTorqu(true);
  };

  const currentHeaderRegion =
    REGION_OPTIONS.find((r) => r.id === headerRegion) || REGION_OPTIONS[1];

  return (
    <div className="space-y-4">
      {/* Screen 02 Top Greeting & Region Selector */}
      <div className="flex items-center justify-between pt-1">
        <div className="relative">
          <span className="block text-[10px] font-semibold tracking-wider uppercase text-[#91653d]">
            ДОБРЫЙ ДЕНЬ
          </span>
          <button
            type="button"
            onClick={() => setShowRegionDropdown((prev) => !prev)}
            className="flex items-center gap-1.5 text-sm font-bold text-[#280e12] mt-0.5 hover:text-[#661a21] transition-colors cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-[#661a21]" />
            <span>{currentHeaderRegion.ru}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#91653d]" />
          </button>

          {showRegionDropdown && (
            <div className="absolute left-0 top-12 z-30 w-52 bg-white rounded-2xl shadow-xl py-1.5">
              {REGION_OPTIONS.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => {
                    setHeaderRegion(reg.id);
                    setFilterRegion(reg.id === "all" ? "all" : reg.id);
                    setShowRegionDropdown(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs font-medium flex items-center justify-between cursor-pointer ${
                    headerRegion === reg.id
                      ? "bg-[#f5e6e0] text-[#661a21] font-bold"
                      : "text-[#280e12] hover:bg-[#f5e6e0]/50"
                  }`}
                >
                  <span>{reg.ru}</span>
                  {headerRegion === reg.id && <Check className="w-3.5 h-3.5 text-[#661a21]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Bell / Favorites Trigger */}
        <button
          type="button"
          onClick={() => setShowFavoritesOnly((prev) => !prev)}
          className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all relative cursor-pointer ${
            showFavoritesOnly
              ? "bg-[#661a21] text-[#fff5e4]"
              : "bg-[#f5e6e0] text-[#280e12] hover:bg-[#edd8d0]"
          }`}
          title="Избранное"
        >
          <Bell className="w-4 h-4" />
          {favoriteIds.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#a13949] text-white text-[9px] font-bold flex items-center justify-center">
              {favoriteIds.length}
            </span>
          )}
        </button>
      </div>

      {/* Screen 02 Search Bar (Square with rounded ends: rounded-2xl) + Filter Button */}
      <div className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#91653d] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-marketplace-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Порода, вид, регион"
            className="w-full pl-10 pr-4 py-3 bg-[#f5e6e0] rounded-2xl text-xs sm:text-sm text-[#280e12] placeholder-[#91653d] focus:outline-none focus:bg-white transition-colors"
          />
        </div>

        {/* Square with rounded ends Maroon Filter Button -> Opens Screen 03 (Фильтры) */}
        <button
          id="btn-open-marketplace-filters"
          type="button"
          onClick={() => setIsFilterSheetOpen(true)}
          aria-label="Фильтры"
          className="w-11 h-11 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] flex items-center justify-center shadow-xs active:scale-[0.98] transition-all shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Merged Catalog + Favorites Sub-Toggle Row (Reddish-beige tint, no border) */}
      <div className="flex items-center justify-between px-0.5">
        <div className="inline-flex items-center gap-1 bg-[#f5e6e0] p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => setShowFavoritesOnly(false)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              !showFavoritesOnly
                ? "bg-[#661a21] text-[#fff5e4]"
                : "text-[#280e12]/75 hover:text-[#280e12]"
            }`}
          >
            Все лоты
          </button>
          <button
            type="button"
            onClick={() => setShowFavoritesOnly(true)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              showFavoritesOnly
                ? "bg-[#661a21] text-[#fff5e4]"
                : "text-[#280e12]/75 hover:text-[#280e12]"
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                showFavoritesOnly ? "fill-[#fff5e4] text-[#fff5e4]" : "text-[#a13949]"
              }`}
            />
            <span>
              Избранное{favoriteIds.length > 0 ? ` (${favoriteIds.length})` : ""}
            </span>
          </button>
        </div>

        <span className="text-xs font-medium text-[#91653d] tabular-nums">
          {filteredItems.length} лота
        </span>
      </div>

      {/* Screen 02 Catalog Cards List */}
      {filteredItems.length === 0 ? (
        <div className="bg-[#f5e6e0] rounded-3xl p-8 text-center space-y-2">
          <p className="text-sm font-bold text-[#280e12]">
            {showFavoritesOnly
              ? "В избранном пока нет сохранённых лотов"
              : "По выбранным фильтрам лотов не найдено"}
          </p>
          <button
            type="button"
            onClick={() => {
              setShowFavoritesOnly(false);
              handleResetFilters();
            }}
            className="mt-2 px-4 py-2 rounded-2xl bg-[#661a21] text-[#fff5e4] text-xs font-semibold cursor-pointer"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const isFav = favoriteIds.includes(item.id);
            const displayTitle = item.titleRu || item.title;
            const displayRegion = (item.regionRu || item.region).toUpperCase();
            const initials = item.seller.farmName
              .replace(/[«»"']/g, "")
              .split(/\s+/)
              .slice(0, 2)
              .map((w) => w[0])
              .join("")
              .toUpperCase();

            return (
              <div
                key={item.id}
                id={`livestock-card-${item.id}`}
                onClick={() => onSelectLivestock(item)}
                className="bg-white rounded-[26px] shadow-[0_8px_26px_rgba(40,14,18,0.07)] hover:shadow-[0_12px_32px_rgba(40,14,18,0.12)] transition-all overflow-hidden cursor-pointer flex flex-col"
              >
                {/* Livestock Photo Slot (Screen 02) */}
                <PhotoPlaceholder
                  src={getLivestockImage(
                    displayTitle || item.category,
                    item.imageUrl
                  )}
                  alt={displayTitle}
                  scrim
                  rounded="rounded-none"
                  className="w-full h-48 flex flex-col justify-between p-3.5"
                >
                  <div className="flex items-center justify-between w-full">
                    {item.verified ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#fff5e4]/95 text-[#280e12] text-[11px] font-semibold shadow-xs">
                        <Check className="w-3 h-3 text-[#661a21] stroke-[2.5]" />
                        <span>Проверено Torqu</span>
                      </span>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      aria-label="В избранное"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite?.(item.id);
                      }}
                      className="w-8 h-8 rounded-full bg-[#fff5e4]/95 flex items-center justify-center text-[#280e12] hover:scale-105 transition-transform shadow-xs cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFav
                            ? "fill-[#661a21] text-[#661a21]"
                            : "text-[#280e12]"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Bottom-left metadata overlay matching Screen 02 */}
                  <div className="text-[10px] font-bold tracking-wider uppercase text-[#fff5e4] drop-shadow-xs self-start px-1 py-0.5">
                    {displayRegion}
                  </div>
                </PhotoPlaceholder>

                {/* Card Content matching Screen 02 */}
                <div className="p-4 space-y-3">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-base font-bold text-[#280e12] leading-snug">
                        {displayTitle}
                      </h3>
                      <span className="text-base font-extrabold text-[#661a21] whitespace-nowrap tabular-nums">
                        {item.priceKgs.toLocaleString("ru-RU")} с
                      </span>
                    </div>

                    <p className="text-xs text-[#91653d] mt-1">
                      {item.breed} · {item.liveWeightKg} кг · с доставкой
                    </p>
                  </div>

                  <div className="pt-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-[#280e12] text-[#fff5e4] text-[10px] font-bold flex items-center justify-center shrink-0">
                        {initials || "АБ"}
                      </span>
                      <span className="font-medium text-[#280e12] truncate">
                        {item.seller.farmName}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-semibold text-[#280e12] shrink-0 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#caa77b] text-[#caa77b]" />
                      <span>{item.rating.toFixed(1)}</span>
                      <span className="text-[#91653d]">· {item.reviewCount}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =====================================================================
          Screen 03 · Фильтры (iOS-style bottom sheet "шторка" animation)
          - Slides up from bottom with Apple spring curve & swipe-down to close
          - Compact layout so everything fits without any vertical or horizontal scroll
          - 1 slider with 2 points per attribute (DualRangeSlider)
          - Reddish-beige borderless panels (#f5e6e0)
         ===================================================================== */}
      <AnimatePresence>
        {isFilterSheetOpen && (
          <motion.div
            key="filter-sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
            className="fixed inset-0 z-50 bg-[#280e12]/60 backdrop-blur-xs flex items-end justify-center overflow-hidden"
            onClick={() => setIsFilterSheetOpen(false)}
          >
            <motion.div
              key="filter-sheet-panel"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{
                type: "spring",
                damping: 32,
                stiffness: 380,
                mass: 0.8,
              }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_e, info) => {
                if (info.offset.y > 90 || info.velocity.y > 450) {
                  setIsFilterSheetOpen(false);
                }
              }}
              className="w-full max-w-[430px] bg-white rounded-t-[32px] px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] space-y-3.5 shadow-[0_-12px_40px_rgba(40,14,18,0.22)] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* iOS Grabber Handle */}
              <div className="w-10 h-1.5 bg-[#e5d5ce] rounded-full mx-auto cursor-grab active:cursor-grabbing" />

              {/* Header: Фильтры | Сбросить */}
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#280e12]">Фильтры</h2>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-[#91653d] hover:text-[#661a21] cursor-pointer"
                >
                  Сбросить
                </button>
              </div>

              {/* 1. ВИД */}
              <div className="space-y-1.5">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#91653d]">
                  ВИД
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORY_CHIPS.map((cat) => {
                    const active = selectedSpecies === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() =>
                          setSelectedSpecies(active ? "all" : cat.id)
                        }
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? "bg-[#661a21] text-[#fff5e4]"
                            : "bg-[#f5e6e0] text-[#280e12] hover:bg-[#edd8d0]"
                        }`}
                      >
                        {cat.ru}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. ВОЗРАСТ (1 slider with 2 points) */}
              <div className="space-y-1" onPointerDownCapture={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#91653d]">
                    ВОЗРАСТ
                  </span>
                  <span className="text-xs font-bold text-[#280e12] tabular-nums">
                    {minAge}–{maxAge} лет
                  </span>
                </div>
                <DualRangeSlider
                  min={1}
                  max={10}
                  step={1}
                  minValue={minAge}
                  maxValue={maxAge}
                  onChange={(newMin, newMax) => {
                    setMinAge(newMin);
                    setMaxAge(newMax);
                  }}
                />
              </div>

              {/* 3. ВЕС (1 slider with 2 points) */}
              <div className="space-y-1" onPointerDownCapture={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#91653d]">
                    ВЕС
                  </span>
                  <span className="text-xs font-bold text-[#280e12] tabular-nums">
                    {minWeight}–{maxWeight} кг
                  </span>
                </div>
                <DualRangeSlider
                  min={30}
                  max={600}
                  step={10}
                  minValue={minWeight}
                  maxValue={maxWeight}
                  onChange={(newMin, newMax) => {
                    setMinWeight(newMin);
                    setMaxWeight(newMax);
                  }}
                />
              </div>

              {/* 4. ЦЕНА, СОМ (Reddish-beige borderless panels) */}
              <div className="space-y-1.5">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#91653d]">
                  ЦЕНА, СОМ
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2">
                    <span className="block text-[9px] uppercase text-[#91653d]">от</span>
                    <input
                      type="number"
                      value={minPriceStr}
                      onChange={(e) => setMinPriceStr(e.target.value)}
                      className="w-full bg-transparent text-xs font-bold text-[#280e12] focus:outline-none tabular-nums"
                    />
                  </div>
                  <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2">
                    <span className="block text-[9px] uppercase text-[#91653d]">до</span>
                    <input
                      type="number"
                      value={maxPriceStr}
                      onChange={(e) => setMaxPriceStr(e.target.value)}
                      className="w-full bg-transparent text-xs font-bold text-[#280e12] focus:outline-none tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* 5. РЕГИОН */}
              <div className="space-y-1.5">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#91653d]">
                  РЕГИОН
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "chuy", ru: "Чуй" },
                    { id: "issyk-kul", ru: "Иссык-Куль" },
                    { id: "naryn", ru: "Нарын" },
                    { id: "talas", ru: "Талас" },
                    { id: "osh", ru: "Ош" },
                  ].map((reg) => {
                    const active = filterRegion === reg.id;
                    return (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => setFilterRegion(active ? "all" : reg.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? "bg-[#661a21] text-[#fff5e4]"
                            : "bg-[#f5e6e0] text-[#280e12] hover:bg-[#edd8d0]"
                        }`}
                      >
                        {reg.ru}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 6. Только проверенные Torqu Toggle (Borderless reddish-beige panel) */}
              <div className="flex items-center justify-between bg-[#f5e6e0] rounded-2xl px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#661a21]/15 text-[#661a21] flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </span>
                  <span className="text-xs font-semibold text-[#280e12]">
                    Только проверенные Torqu
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={onlyVerifiedTorqu}
                  onClick={() => setOnlyVerifiedTorqu((v) => !v)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                    onlyVerifiedTorqu ? "bg-[#661a21]" : "bg-[#c7c6c3]"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      onlyVerifiedTorqu ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Primary CTA Button: Показать N лотов */}
              <button
                type="button"
                onClick={() => setIsFilterSheetOpen(false)}
                className="w-full py-3 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-bold text-sm shadow-sm transition-all cursor-pointer tabular-nums"
              >
                Показать {filteredItems.length} лота
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
