import React, { useState, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Livestock, Language } from "../types";
import {
  PhotoPlaceholder,
  DualRangeSlider,
  getLivestockImage,
} from "./BrandAssets";
import {
  getUI,
  getEstimatedDistanceKm,
  getSpeciesLabel,
} from "../utils/i18n";
import {
  Search,
  SlidersHorizontal,
  Heart,
  MapPin,
  ChevronDown,
  Check,
  Star,
  Tag,
  Scale,
  Calendar,
  Truck,
  ArrowUpDown,
  Sparkles,
  Play,
} from "lucide-react";

interface MarketplaceViewProps {
  livestockList: Livestock[];
  onSelectLivestock: (item: Livestock) => void;
  language: Language;
  onOpenVetModal: () => void;
  favoriteIds?: string[];
  onToggleFavorite?: (id: string) => void;
  userRegion?: string;
}

const REGION_OPTIONS = [
  { id: "all", ru: "Все области КР", ky: "Бардык облустар" },
  { id: "chuy", ru: "Чуйская область", ky: "Чүй облусу" },
  { id: "issyk-kul", ru: "Иссык-Куль", ky: "Ысык-Көл" },
  { id: "naryn", ru: "Нарын", ky: "Нарын" },
  { id: "talas", ru: "Талас", ky: "Талас" },
  { id: "osh", ru: "Ош", ky: "Ош" },
];

type SortMode = "default" | "price_asc" | "distance_asc";
type WeightQuick = "all" | "light" | "mid" | "heavy";
type PriceQuick = "all" | "low" | "mid";

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  livestockList,
  onSelectLivestock,
  language,
  favoriteIds = [],
  onToggleFavorite,
  userRegion = "Чуйская область",
}) => {
  const ui = getUI(language);
  const isKy = language === "ky";

  const [searchQuery, setSearchQuery] = useState("");
  const [headerRegion, setHeaderRegion] = useState(() => {
    const r = userRegion.toLowerCase();
    if (r.includes("иссык") || r.includes("issyk")) return "issyk-kul";
    if (r.includes("нарын") || r.includes("naryn")) return "naryn";
    if (r.includes("талас") || r.includes("talas")) return "talas";
    if (r.includes("ош") || r.includes("osh")) return "osh";
    return "chuy";
  });
  const [showRegionDropdown, setShowRegionDropdown] = useState(false);

  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Visible quick filters + sorting (Wave 2 testing fix)
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [selectedSpecies, setSelectedSpecies] = useState<string>("all");
  const [selectedEventKit, setSelectedEventKit] = useState<string>("all");
  const [weightQuick, setWeightQuick] = useState<WeightQuick>("all");
  const [priceQuick, setPriceQuick] = useState<PriceQuick>("all");
  const [sortMode, setSortMode] = useState<SortMode>("default");

  // Advanced sheet states
  const [minAge, setMinAge] = useState<number>(1);
  const [maxAge, setMaxAge] = useState<number>(8);
  const [minWeight, setMinWeight] = useState<number>(30);
  const [maxWeight, setMaxWeight] = useState<number>(600);
  const [minPriceStr, setMinPriceStr] = useState<string>("0");
  const [maxPriceStr, setMaxPriceStr] = useState<string>("350000");
  const [filterRegion, setFilterRegion] = useState<string>("all");
  const [onlyVerifiedTorqu, setOnlyVerifiedTorqu] = useState<boolean>(true);

  const minPriceVal = Number(minPriceStr.replace(/\s+/g, "")) || 0;
  const maxPriceVal = Number(maxPriceStr.replace(/\s+/g, "")) || 1000000;

  const activeRegionLabel =
    REGION_OPTIONS.find((r) => r.id === headerRegion) || REGION_OPTIONS[1];

  const filteredAndSortedItems = useMemo(() => {
    const withDistance = livestockList.map((item) => ({
      item,
      distanceKm: item.distanceKm ?? getEstimatedDistanceKm(activeRegionLabel.ru, item),
    }));

    const filtered = withDistance.filter(({ item }) => {
      if (showFavoritesOnly && !favoriteIds.includes(item.id)) return false;

      if (selectedSpecies !== "all") {
        if (selectedSpecies === "bulls") {
          if (item.category !== "bulls" && item.category !== "cows") return false;
        } else if (item.category !== selectedSpecies) {
          return false;
        }
      }

      if (selectedEventKit !== "all") {
        const suitability = (item.eventSuitability || []).join(" ").toLowerCase();
        if (selectedEventKit === "toi" && !suitability.includes("той")) return false;
        if (selectedEventKit === "kudai" && !suitability.includes("куран") && !suitability.includes("аш") && !suitability.includes("кудай"))
          return false;
        if (selectedEventKit === "birthday" && !suitability.includes("туулган")) return false;
      }

      if (filterRegion !== "all") {
        const regText = `${item.region} ${item.regionRu || ""} ${item.regionKy || ""} ${item.location}`.toLowerCase();
        if (filterRegion === "chuy" && !regText.includes("чуй") && !regText.includes("чүй") && !regText.includes("chuy"))
          return false;
        if (filterRegion === "issyk-kul" && !regText.includes("иссык") && !regText.includes("ысык") && !regText.includes("issyk"))
          return false;
        if (filterRegion === "naryn" && !regText.includes("нарын") && !regText.includes("naryn"))
          return false;
        if (filterRegion === "talas" && !regText.includes("талас") && !regText.includes("talas"))
          return false;
        if (filterRegion === "osh" && !regText.includes("ош") && !regText.includes("osh"))
          return false;
      }

      // Quick weight chip filter
      if (weightQuick === "light" && item.liveWeightKg > 80) return false;
      if (weightQuick === "mid" && (item.liveWeightKg < 80 || item.liveWeightKg > 300)) return false;
      if (weightQuick === "heavy" && item.liveWeightKg < 300) return false;

      // Quick price chip filter
      if (priceQuick === "low" && item.priceKgs > 15000) return false;
      if (priceQuick === "mid" && item.priceKgs > 150000) return false;

      // Advanced ranges
      if (item.liveWeightKg < minWeight || item.liveWeightKg > maxWeight) return false;
      if (item.priceKgs < minPriceVal || item.priceKgs > maxPriceVal) return false;
      if (onlyVerifiedTorqu && !item.verified) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const haystack = `${item.title} ${item.titleRu || ""} ${item.titleKy || ""} ${item.breed} ${item.location} ${item.earTagNumber || ""} ${item.vetCertificateNumber} ${item.seller.farmName}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    if (sortMode === "price_asc") {
      filtered.sort((a, b) => a.item.priceKgs - b.item.priceKgs);
    } else if (sortMode === "distance_asc") {
      filtered.sort((a, b) => a.distanceKm - b.distanceKm);
    }

    return filtered;
  }, [
    livestockList,
    activeRegionLabel.ru,
    showFavoritesOnly,
    favoriteIds,
    selectedSpecies,
    selectedEventKit,
    filterRegion,
    weightQuick,
    priceQuick,
    minWeight,
    maxWeight,
    minPriceVal,
    maxPriceVal,
    onlyVerifiedTorqu,
    searchQuery,
    sortMode,
  ]);

  const handleResetFilters = () => {
    setSelectedSpecies("all");
    setSelectedEventKit("all");
    setWeightQuick("all");
    setPriceQuick("all");
    setSortMode("default");
    setMinAge(1);
    setMaxAge(8);
    setMinWeight(30);
    setMaxWeight(600);
    setMinPriceStr("0");
    setMaxPriceStr("350000");
    setFilterRegion("all");
    setOnlyVerifiedTorqu(true);
    setSearchQuery("");
  };

  const hasActiveFilter =
    selectedSpecies !== "all" ||
    selectedEventKit !== "all" ||
    weightQuick !== "all" ||
    priceQuick !== "all" ||
    sortMode !== "default" ||
    filterRegion !== "all" ||
    searchQuery.trim().length > 0;

  return (
    <div className="space-y-4">
      {/* Greeting & Region Selector Card with Subtle Visual Accent */}
      <div className="bg-gradient-to-br from-[#280e12] via-[#451319] to-[#661a21] text-[#fff5e4] rounded-[26px] p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="relative">
            <span className="block text-xs font-semibold tracking-wider uppercase text-[#caa77b]">
              {ui.greeting}
            </span>
            <button
              type="button"
              onClick={() => setShowRegionDropdown((prev) => !prev)}
              className="min-h-[40px] flex items-center gap-1.5 text-base font-extrabold text-[#fff5e4] mt-0.5 hover:text-[#caa77b] transition-colors cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-[#caa77b]" />
              <span>{isKy ? activeRegionLabel.ky : activeRegionLabel.ru}</span>
              <ChevronDown className="w-4 h-4 text-[#caa77b]" />
            </button>

            {showRegionDropdown && (
              <div className="absolute left-0 top-14 z-30 w-56 bg-white rounded-2xl shadow-xl py-1.5 text-[#280e12]">
                {REGION_OPTIONS.map((reg) => (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => {
                      setHeaderRegion(reg.id);
                      setFilterRegion(reg.id === "all" ? "all" : reg.id);
                      setShowRegionDropdown(false);
                    }}
                    className={`w-full min-h-[44px] text-left px-4 py-2 text-sm font-medium flex items-center justify-between cursor-pointer ${
                      headerRegion === reg.id
                        ? "bg-[#f5e6e0] text-[#661a21] font-bold"
                        : "text-[#280e12] hover:bg-[#f5e6e0]/60"
                    }`}
                  >
                    <span>{isKy ? reg.ky : reg.ru}</span>
                    {headerRegion === reg.id && (
                      <Check className="w-4 h-4 text-[#661a21]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFavoritesOnly((prev) => !prev)}
            className={`min-w-[48px] min-h-[48px] px-3 rounded-2xl flex items-center justify-center gap-1.5 transition-all relative cursor-pointer ${
              showFavoritesOnly
                ? "bg-[#fff5e4] text-[#661a21]"
                : "bg-[#fff5e4]/15 text-[#fff5e4] hover:bg-[#fff5e4]/25"
            }`}
            aria-label={ui.favorites}
          >
            <Heart
              className={`w-5 h-5 ${showFavoritesOnly ? "fill-[#661a21]" : ""}`}
            />
            {favoriteIds.length > 0 && (
              <span className="text-xs font-extrabold tabular-nums">
                {favoriteIds.length}
              </span>
            )}
          </button>
        </div>

        {/* Search Input + Advanced Filters Button */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#91653d] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="input-marketplace-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="w-full min-h-[48px] pl-10 pr-4 py-2.5 bg-[#fff5e4] rounded-2xl text-sm text-[#280e12] placeholder-[#91653d] focus:outline-none focus:ring-2 focus:ring-[#caa77b]"
            />
          </div>

          <button
            id="btn-open-marketplace-filters"
            type="button"
            onClick={() => setIsFilterSheetOpen(true)}
            aria-label={ui.filters}
            className="w-12 h-12 rounded-2xl bg-[#caa77b] hover:bg-[#fff5e4] text-[#280e12] flex items-center justify-center shadow-sm active:scale-[0.98] transition-all shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Prominent Visible Filter Panel (Wave 2 fix: species, weight, price, event kits) */}
      <div className="bg-white/90 rounded-[24px] p-3.5 shadow-xs space-y-3 border border-[#efe0d6]">
        {/* Row 1: Species Chips (including explicit "Бараны / кочкорчики") */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
          {[
            { id: "all", label: getSpeciesLabel("all", language) },
            { id: "sheep", label: getSpeciesLabel("sheep", language) },
            { id: "horses", label: getSpeciesLabel("horses", language) },
            { id: "bulls", label: getSpeciesLabel("bulls", language) },
            { id: "goats", label: getSpeciesLabel("goats", language) },
          ].map((cat) => {
            const active = selectedSpecies === cat.id;
            return (
              <button
                key={cat.id}
                id={`chip-species-${cat.id}`}
                type="button"
                onClick={() => setSelectedSpecies(cat.id)}
                className={`min-h-[42px] px-4 rounded-full text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? "bg-[#661a21] text-[#fff5e4] shadow-xs"
                    : "bg-[#f5e6e0] text-[#280e12] hover:bg-[#ebd6cd]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Row 2: Weight + Price + Ready Event Kits */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
          {/* Quick Weight Chips */}
          {(
            [
              { id: "light", label: ui.weightLight },
              { id: "mid", label: ui.weightMid },
              { id: "heavy", label: ui.weightHeavy },
            ] as const
          ).map((w) => {
            const active = weightQuick === w.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setWeightQuick(active ? "all" : w.id)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer transition-all ${
                  active
                    ? "bg-[#280e12] text-[#fff5e4]"
                    : "bg-[#fff5e4] text-[#280e12] border border-[#e6d3c7]"
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>{w.label}</span>
              </button>
            );
          })}

          {/* Quick Price Chips */}
          {(
            [
              { id: "low", label: ui.priceLow },
              { id: "mid", label: ui.priceMid },
            ] as const
          ).map((p) => {
            const active = priceQuick === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPriceQuick(active ? "all" : p.id)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? "bg-[#280e12] text-[#fff5e4]"
                    : "bg-[#fff5e4] text-[#280e12] border border-[#e6d3c7]"
                }`}
              >
                {p.label}
              </button>
            );
          })}

          {/* Ready Event Kits ("на той", "кудай тамак") */}
          {(
            [
              { id: "toi", label: ui.kitToi },
              { id: "kudai", label: ui.kitKudai },
              { id: "birthday", label: ui.kitBirthday },
            ] as const
          ).map((ev) => {
            const active = selectedEventKit === ev.id;
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => setSelectedEventKit(active ? "all" : ev.id)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer transition-all ${
                  active
                    ? "bg-[#caa77b] text-[#280e12]"
                    : "bg-[#f5e6e0]/70 text-[#661a21]"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{ev.label}</span>
              </button>
            );
          })}
        </div>

        {/* Row 3: Sorting Controls ("Сначала дешевле" / "Ближе ко мне") */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#f5e6e0]">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <ArrowUpDown className="w-4 h-4 text-[#91653d] shrink-0" />
            {(
              [
                { id: "default", label: ui.sortDefault },
                { id: "price_asc", label: ui.sortCheaper },
                { id: "distance_asc", label: ui.sortCloser },
              ] as const
            ).map((s) => {
              const active = sortMode === s.id;
              return (
                <button
                  key={s.id}
                  id={`btn-sort-${s.id}`}
                  type="button"
                  onClick={() => setSortMode(s.id)}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? "bg-[#661a21]/15 text-[#661a21]"
                      : "text-[#91653d] hover:text-[#280e12]"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-bold text-[#661a21] underline cursor-pointer"
              >
                {ui.reset}
              </button>
            )}
            <span className="text-xs font-bold text-[#280e12]/70 tabular-nums">
              {ui.lotsCount(filteredAndSortedItems.length)}
            </span>
          </div>
        </div>
      </div>

      {/* Merged Catalog + Favorites Sub-Toggle Row */}
      <div className="flex items-center justify-between px-0.5">
        <div className="inline-flex items-center gap-1 bg-[#f5e6e0] p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => setShowFavoritesOnly(false)}
            className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              !showFavoritesOnly
                ? "bg-[#661a21] text-[#fff5e4]"
                : "text-[#280e12]/80 hover:text-[#280e12]"
            }`}
          >
            {ui.allLots}
          </button>
          <button
            type="button"
            onClick={() => setShowFavoritesOnly(true)}
            className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              showFavoritesOnly
                ? "bg-[#661a21] text-[#fff5e4]"
                : "text-[#280e12]/80 hover:text-[#280e12]"
            }`}
          >
            <Heart
              className={`w-4 h-4 ${
                showFavoritesOnly
                  ? "fill-[#fff5e4] text-[#fff5e4]"
                  : "text-[#a13949]"
              }`}
            />
            <span>
              {ui.favorites}
              {favoriteIds.length > 0 ? ` (${favoriteIds.length})` : ""}
            </span>
          </button>
        </div>
      </div>

      {/* Catalog Cards List — Generous spacing to prevent accidental taps */}
      {filteredAndSortedItems.length === 0 ? (
        <div className="bg-[#f5e6e0] rounded-3xl p-8 text-center space-y-3">
          <p className="text-base font-bold text-[#280e12]">
            {showFavoritesOnly
              ? isKy
                ? "Тандалгандарда азырынча лот жок"
                : "В избранном пока нет сохранённых лотов"
              : isKy
              ? "Тандалган чыпкалар боюнча лот табылган жок"
              : "По выбранным фильтрам лотов не найдено"}
          </p>
          <button
            type="button"
            onClick={() => {
              setShowFavoritesOnly(false);
              handleResetFilters();
            }}
            className="min-h-[48px] px-6 rounded-2xl bg-[#661a21] text-[#fff5e4] text-sm font-bold cursor-pointer"
          >
            {ui.reset}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pb-2">
          {filteredAndSortedItems.map(({ item, distanceKm }) => {
            const isFav = favoriteIds.includes(item.id);
            const displayTitle = isKy
              ? item.titleKy || item.title
              : item.titleRu || item.title;
            const displayRegion = isKy
              ? (item.regionKy || item.region).toUpperCase()
              : (item.regionRu || item.region).toUpperCase();
            const earTag =
              item.earTagNumber ||
              `KG-${item.vetCertificateNumber.slice(-4)}`;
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
                className="bg-white rounded-[28px] shadow-[0_8px_28px_rgba(40,14,18,0.08)] hover:shadow-[0_14px_34px_rgba(40,14,18,0.14)] border border-[#f2e5dc] transition-all overflow-hidden cursor-pointer flex flex-col"
              >
                {/* Photo Slot */}
                <PhotoPlaceholder
                  src={getLivestockImage(
                    displayTitle || item.category,
                    item.imageUrl
                  )}
                  alt={displayTitle}
                  scrim
                  rounded="rounded-none"
                  className="w-full h-52 flex flex-col justify-between p-3.5"
                >
                  <div className="flex items-start justify-between w-full gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.verified && (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#fff5e4]/95 text-[#280e12] text-xs font-bold shadow-xs">
                          <Check className="w-3.5 h-3.5 text-[#661a21] stroke-[2.5]" />
                          <span>{ui.verified}</span>
                        </span>
                      )}
                      {item.videoCount && item.videoCount > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#280e12]/80 text-[#fff5e4] text-xs font-bold">
                          <Play className="w-3 h-3 fill-[#caa77b] text-[#caa77b]" />
                          <span>{item.videoCount}</span>
                        </span>
                      )}
                    </div>

                    {/* Generous 44x44 favorite target */}
                    <button
                      type="button"
                      aria-label={ui.favorites}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite?.(item.id);
                      }}
                      className="w-11 h-11 rounded-full bg-[#fff5e4]/95 flex items-center justify-center text-[#280e12] hover:scale-105 transition-transform shadow-sm cursor-pointer shrink-0"
                    >
                      <Heart
                        className={`w-5 h-5 ${
                          isFav
                            ? "fill-[#661a21] text-[#661a21]"
                            : "text-[#280e12]"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Bottom metadata overlays: Region + Estimated Distance */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold tracking-wider uppercase text-[#fff5e4] drop-shadow-xs">
                      {displayRegion}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#280e12]/80 text-[#fff5e4] text-xs font-bold tabular-nums">
                      <Truck className="w-3.5 h-3.5 text-[#caa77b]" />
                      <span>~{distanceKm} км</span>
                    </span>
                  </div>
                </PhotoPlaceholder>

                {/* Card Body: Larger readable typography & icon badges instead of text walls */}
                <div className="p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-lg font-extrabold text-[#280e12] leading-snug">
                        {displayTitle}
                      </h3>
                      <p className="text-sm font-medium text-[#91653d] mt-0.5 truncate">
                        {item.breed}
                      </p>
                    </div>
                    <span className="text-xl font-extrabold text-[#661a21] whitespace-nowrap tabular-nums">
                      {item.priceKgs.toLocaleString("ru-RU")} с
                    </span>
                  </div>

                  {/* Icon-led quick specs (Age, Weight, Ear Tag) */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-[#f5e6e0] rounded-2xl px-2.5 py-2 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#661a21] shrink-0" />
                      <span className="text-xs sm:text-sm font-bold text-[#280e12] truncate">
                        {item.age}
                      </span>
                    </div>
                    <div className="bg-[#f5e6e0] rounded-2xl px-2.5 py-2 flex items-center gap-1.5">
                      <Scale className="w-4 h-4 text-[#661a21] shrink-0" />
                      <span className="text-xs sm:text-sm font-bold text-[#280e12] tabular-nums truncate">
                        {item.liveWeightKg} кг
                      </span>
                    </div>
                    <div className="bg-[#f5e6e0] rounded-2xl px-2.5 py-2 flex items-center gap-1.5">
                      <Tag className="w-4 h-4 text-[#661a21] shrink-0" />
                      <span className="text-xs font-bold text-[#280e12] tabular-nums truncate">
                        {earTag}
                      </span>
                    </div>
                  </div>

                  {/* Delivery Condition + Seller */}
                  <div className="pt-2.5 border-t border-[#f5e6e0] flex items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-[#280e12] text-[#fff5e4] text-xs font-bold flex items-center justify-center shrink-0">
                        {initials || "АБ"}
                      </span>
                      <span className="font-semibold text-[#280e12] truncate">
                        {item.seller.farmName}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 font-bold text-[#280e12] shrink-0 tabular-nums">
                      <Star className="w-4 h-4 fill-[#caa77b] text-[#caa77b]" />
                      <span>{item.rating.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Advanced Filters Bottom Sheet */}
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
              transition={{ type: "spring", damping: 32, stiffness: 380, mass: 0.8 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_e, info) => {
                if (info.offset.y > 90 || info.velocity.y > 450) {
                  setIsFilterSheetOpen(false);
                }
              }}
              className="w-full max-w-[430px] bg-white rounded-t-[32px] px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] space-y-4 shadow-[0_-12px_40px_rgba(40,14,18,0.22)] overflow-y-auto max-h-[88dvh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1.5 bg-[#e5d5ce] rounded-full mx-auto cursor-grab active:cursor-grabbing" />

              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-[#280e12]">
                  {ui.filters}
                </h2>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[44px] px-3 text-sm font-bold text-[#661a21] hover:underline cursor-pointer"
                >
                  {ui.reset}
                </button>
              </div>

              {/* Species */}
              <div className="space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#91653d]">
                  {isKy ? "МАЛДЫН ТҮРҮ" : "ВИД СКОТА"}
                </span>
                <div className="flex flex-wrap gap-2">
                  {["all", "sheep", "horses", "bulls", "goats"].map((id) => {
                    const active = selectedSpecies === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedSpecies(id)}
                        className={`min-h-[44px] px-4 rounded-full text-sm font-bold transition-all cursor-pointer ${
                          active
                            ? "bg-[#661a21] text-[#fff5e4]"
                            : "bg-[#f5e6e0] text-[#280e12] hover:bg-[#edd8d0]"
                        }`}
                      >
                        {getSpeciesLabel(id, language)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weight Slider */}
              <div className="space-y-1.5" onPointerDownCapture={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#91653d]">
                    {ui.weightLabel}
                  </span>
                  <span className="text-sm font-extrabold text-[#280e12] tabular-nums">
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

              {/* Price Inputs */}
              <div className="space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#91653d]">
                  {isKy ? "БААСЫ, СОМ" : "ЦЕНА, СОМ"}
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#f5e6e0] rounded-2xl px-4 py-2.5">
                    <span className="block text-xs text-[#91653d]">
                      {isKy ? "баштап" : "от"}
                    </span>
                    <input
                      type="number"
                      value={minPriceStr}
                      onChange={(e) => setMinPriceStr(e.target.value)}
                      className="w-full bg-transparent text-base font-bold text-[#280e12] focus:outline-none tabular-nums"
                    />
                  </div>
                  <div className="bg-[#f5e6e0] rounded-2xl px-4 py-2.5">
                    <span className="block text-xs text-[#91653d]">
                      {isKy ? "чейин" : "до"}
                    </span>
                    <input
                      type="number"
                      value={maxPriceStr}
                      onChange={(e) => setMaxPriceStr(e.target.value)}
                      className="w-full bg-transparent text-base font-bold text-[#280e12] focus:outline-none tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Region */}
              <div className="space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#91653d]">
                  {isKy ? "АЙМАК" : "РЕГИОН"}
                </span>
                <div className="flex flex-wrap gap-2">
                  {REGION_OPTIONS.filter((r) => r.id !== "all").map((reg) => {
                    const active = filterRegion === reg.id;
                    return (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => setFilterRegion(active ? "all" : reg.id)}
                        className={`min-h-[42px] px-3.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                          active
                            ? "bg-[#661a21] text-[#fff5e4]"
                            : "bg-[#f5e6e0] text-[#280e12] hover:bg-[#edd8d0]"
                        }`}
                      >
                        {isKy ? reg.ky : reg.ru}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Verified Toggle */}
              <div className="flex items-center justify-between bg-[#f5e6e0] rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#661a21]/15 text-[#661a21] flex items-center justify-center">
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </span>
                  <span className="text-sm font-bold text-[#280e12]">
                    {ui.verified}
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={onlyVerifiedTorqu}
                  onClick={() => setOnlyVerifiedTorqu((v) => !v)}
                  className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer ${
                    onlyVerifiedTorqu ? "bg-[#661a21]" : "bg-[#c7c6c3]"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${
                      onlyVerifiedTorqu ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Apply */}
              <button
                type="button"
                onClick={() => setIsFilterSheetOpen(false)}
                className="w-full min-h-[52px] rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-extrabold text-base shadow-sm transition-all cursor-pointer tabular-nums"
              >
                {isKy
                  ? `Көрсөтүү: ${filteredAndSortedItems.length} лот`
                  : `Показать ${ui.lotsCount(filteredAndSortedItems.length)}`}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
