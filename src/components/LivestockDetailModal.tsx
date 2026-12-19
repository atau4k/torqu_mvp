import React, { useState, useRef, useEffect } from "react";
import { Livestock, Language, UserRole } from "../types";
import {
  TORQU_IMAGES,
  getLivestockImage,
} from "./BrandAssets";
import {
  getUI,
  buildWhatsAppShareUrl,
  buildWhatsAppPreviewText,
  getEstimatedDistanceKm,
} from "../utils/i18n";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  ShieldCheck,
  Check,
  Star,
  MessageSquare,
  Phone,
  Share2,
  Play,
  Pause,
  Tag,
  Scale,
  Calendar,
  Truck,
} from "lucide-react";

interface LivestockDetailModalProps {
  livestock: Livestock | null;
  onClose: () => void;
  language: Language;
  userRole?: UserRole;
  userRegion?: string;
  onBuyLivestock?: (item: Livestock) => void;
  onVerifyCertificate: (certNumber: string, item?: Livestock) => void;
  onOpenSellerChat?: (item: Livestock) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
}

/**
 * Screen 04 · Карточка лота (Updated per 2-wave usability testing)
 * - Prominent high-contrast "← Назад" button with >=48x48 hit target
 * - Swipe gallery across multiple photos + interactive 360° gait/condition video slide
 * - WhatsApp Share button with key-data preview (price, weight, ear tag, link)
 * - Larger accessible typography for age, weight, delivery conditions & price
 * - Direct Call + Chat buttons preserved
 */
export const LivestockDetailModal: React.FC<LivestockDetailModalProps> = ({
  livestock,
  onClose,
  language,
  userRole = "buyer",
  userRegion = "Чуйская область",
  onBuyLivestock,
  onVerifyCertificate,
  onOpenSellerChat,
  isFavorite = false,
  onToggleFavorite,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(18);
  const [waToast, setWaToast] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setSlideIndex(0);
    setIsVideoPlaying(false);
    setVideoProgress(18);
    setWaToast(null);
  }, [livestock?.id]);

  // Smooth simulated video walkaround progress when playing
  useEffect(() => {
    if (!isVideoPlaying) return;
    const timer = window.setInterval(() => {
      setVideoProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 180);
    return () => window.clearInterval(timer);
  }, [isVideoPlaying]);

  if (!livestock) return null;

  const ui = getUI(language);
  const isKy = language === "ky";
  const isSeller = userRole === "seller";
  const displayTitle = isKy
    ? livestock.titleKy || livestock.title
    : livestock.titleRu || livestock.title;
  const deliveryFee = livestock.deliveryFeeKgs ?? 6500;
  const totalWithDelivery = livestock.priceKgs + deliveryFee;
  const distanceKm =
    livestock.distanceKm ?? getEstimatedDistanceKm(userRegion, livestock);
  const earTag =
    livestock.earTagNumber || `KG-${livestock.vetCertificateNumber.slice(-4)}`;

  const initials = livestock.seller.farmName
    .replace(/[«»"']/g, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const primaryPhoto = getLivestockImage(
    displayTitle || livestock.category,
    livestock.imageUrl
  );

  // 4 slides: 3 distinct angles/photos + 1 interactive video walkaround slide
  const slides = [
    {
      type: "photo" as const,
      src: primaryPhoto,
      label: isKy ? "Алдынан" : "Общий вид",
    },
    {
      type: "video" as const,
      src: primaryPhoto,
      label: isKy ? "Видео 360°" : "Видео · походка",
    },
    {
      type: "photo" as const,
      src:
        livestock.category === "horses"
          ? TORQU_IMAGES.horsePasture
          : livestock.category === "sheep"
          ? TORQU_IMAGES.sheepFlock
          : livestock.category === "goats"
          ? TORQU_IMAGES.goatFlock
          : TORQU_IMAGES.bullBarn,
      label: isKy ? "Жайытта" : "Сбоку",
    },
    {
      type: "photo" as const,
      src:
        livestock.category === "horses"
          ? TORQU_IMAGES.stallionBarn
          : TORQU_IMAGES.horsePasture,
      label: isKy ? "Жакындан" : "Крупным планом",
    },
  ];

  const activeSlide = slides[slideIndex % slides.length];

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      setIsVideoPlaying(false);
      if (dx < 0) {
        setSlideIndex((prev) => (prev + 1) % slides.length);
      } else {
        setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
      }
    }
    touchStartX.current = null;
  };

  const handleShareWhatsApp = async () => {
    const url = buildWhatsAppShareUrl(livestock, language, distanceKm);
    const previewText = buildWhatsAppPreviewText(livestock, language, distanceKm);
    try {
      await navigator.clipboard?.writeText(previewText);
      setWaToast(ui.copiedWa);
    } catch {
      setWaToast(previewText);
    }
    window.setTimeout(() => setWaToast(null), 4000);
    // Open WhatsApp safely in a new tab using a temporary anchor (avoid popup blockers)
    const linkEl = document.createElement("a");
    linkEl.href = url;
    linkEl.target = "_blank";
    linkEl.rel = "noopener noreferrer";
    linkEl.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#280e12]/75 backdrop-blur-xs p-0 sm:p-4 overflow-hidden animate-in fade-in duration-150">
      <div className="relative w-full max-w-[430px] h-[100dvh] max-h-[100dvh] sm:h-auto sm:max-h-[92dvh] sm:rounded-[34px] bg-white shadow-2xl flex flex-col overflow-hidden">
        {/* Swipeable Hero Media Gallery + Video Walkaround */}
        <div
          className="relative w-full h-60 sm:h-64 shrink-0 overflow-hidden bg-[#280e12] touch-pan-y select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <img
            src={activeSlide.src}
            alt={displayTitle}
            className={`w-full h-full object-cover transition-transform duration-500 ${
              activeSlide.type === "video" && isVideoPlaying
                ? "scale-110 translate-x-2"
                : "scale-100"
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1a080b]/85 via-transparent to-[#1a080b]/45 pointer-events-none" />

          {/* Top Navigation inside Hero: High-contrast explicit "← Назад" (>=48x48) + Favorite */}
          <div className="absolute top-0 inset-x-0 flex items-center justify-between px-4 pt-[calc(0.85rem+env(safe-area-inset-top,0px))] sm:pt-4">
            <button
              id="btn-lot-back"
              type="button"
              onClick={onClose}
              aria-label={ui.back}
              className="min-h-[48px] min-w-[48px] px-4 rounded-full bg-[#280e12]/95 text-[#fff5e4] border-2 border-[#fff5e4]/50 font-extrabold text-sm flex items-center justify-center gap-1 shadow-lg hover:bg-[#661a21] active:scale-[0.98] transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
              <span>{ui.back}</span>
            </button>

            {!isSeller && (
              <button
                type="button"
                onClick={() => onToggleFavorite?.(livestock.id)}
                aria-label={ui.favorites}
                className="w-12 h-12 rounded-full bg-[#fff5e4] text-[#280e12] border-2 border-[#280e12]/10 flex items-center justify-center shadow-lg hover:scale-105 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isFavorite
                      ? "fill-[#661a21] text-[#661a21]"
                      : "text-[#280e12]"
                  }`}
                />
              </button>
            )}
          </div>

          {/* Interactive Video Overlay when on Video slide */}
          {activeSlide.type === "video" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <button
                type="button"
                onClick={() => setIsVideoPlaying((p) => !p)}
                aria-label={isVideoPlaying ? "Пауза" : "Воспроизвести видео"}
                className="pointer-events-auto w-16 h-16 rounded-full bg-[#fff5e4]/95 text-[#661a21] flex items-center justify-center shadow-xl hover:scale-105 transition-transform cursor-pointer"
              >
                {isVideoPlaying ? (
                  <Pause className="w-7 h-7 fill-[#661a21]" />
                ) : (
                  <Play className="w-7 h-7 fill-[#661a21] ml-1" />
                )}
              </button>
              <span className="mt-2 px-3 py-1 rounded-full bg-[#280e12]/80 text-[#fff5e4] text-xs font-bold">
                {isKy
                  ? "Айланасынан видео · басыш жана абалы"
                  : "Видео со всех сторон · походка и состояние"}
              </span>
              <div className="w-44 h-1.5 bg-[#fff5e4]/30 rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-[#caa77b] transition-all duration-150"
                  style={{ width: `${videoProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Left / Right Carousel Buttons (48x48 accessible touch targets) */}
          <button
            type="button"
            aria-label={isKy ? "Мурунку сүрөт" : "Предыдущее медиа"}
            onClick={() => {
              setIsVideoPlaying(false);
              setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
            }}
            className="w-11 h-11 rounded-full bg-[#280e12]/65 text-[#fff5e4] flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 hover:bg-[#280e12] cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label={isKy ? "Кийинки сүрөт" : "Следующее медиа"}
            onClick={() => {
              setIsVideoPlaying(false);
              setSlideIndex((prev) => (prev + 1) % slides.length);
            }}
            className="w-11 h-11 rounded-full bg-[#280e12]/65 text-[#fff5e4] flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 hover:bg-[#280e12] cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Bottom Media Counter + Dots */}
          <div className="absolute bottom-7 inset-x-4 flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full bg-[#280e12]/80 text-[#fff5e4] text-xs font-bold tabular-nums">
              {slideIndex + 1} / {slides.length} · {activeSlide.label}
            </span>
            <div className="flex items-center gap-1.5">
              {slides.map((_, dot) => (
                <button
                  key={dot}
                  type="button"
                  aria-label={`Слайд ${dot + 1}`}
                  onClick={() => {
                    setIsVideoPlaying(false);
                    setSlideIndex(dot);
                  }}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    slideIndex === dot
                      ? "w-6 bg-[#fff5e4]"
                      : "w-2 bg-[#fff5e4]/50"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* White Scrollable Sheet */}
        <div className="-mt-5 relative z-10 bg-white rounded-t-[28px] px-5 pt-4 flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto scrollbar-none space-y-3.5 pb-4">
            {/* Quick Media Thumbnails Strip */}
            <div className="grid grid-cols-4 gap-2">
              {slides.map((sl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setIsVideoPlaying(sl.type === "video");
                    setSlideIndex(idx);
                  }}
                  className={`relative h-12 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                    slideIndex === idx
                      ? "border-[#661a21]"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={sl.src}
                    alt={sl.label}
                    className="w-full h-full object-cover"
                  />
                  {sl.type === "video" && (
                    <span className="absolute inset-0 bg-[#280e12]/50 flex items-center justify-center text-[#fff5e4]">
                      <Play className="w-4 h-4 fill-white" />
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Title, Location & Large Price */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#280e12] leading-tight">
                  {displayTitle}
                </h2>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-[#91653d] mt-1">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-[#661a21] shrink-0" />
                    {livestock.location}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#661a21] tabular-nums">
                    <Truck className="w-4 h-4" />~{distanceKm} км
                  </span>
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="block text-2xl font-extrabold text-[#661a21] tabular-nums">
                  {livestock.priceKgs.toLocaleString("ru-RU")} с
                </span>
                <span className="text-xs font-medium text-[#91653d]">
                  {ui.perHead}
                </span>
              </div>
            </div>

            {/* Vet-Passport & Ear Tag Verification Banner */}
            <button
              id="btn-open-inspection-report"
              type="button"
              onClick={() =>
                onVerifyCertificate(livestock.vetCertificateNumber, livestock)
              }
              className="w-full min-h-[58px] text-left bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] rounded-2xl p-3.5 flex items-center justify-between active:scale-[0.98] transition-all shadow-xs cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#fff5e4]/15 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-[#caa77b]" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[#fff5e4]">
                    {ui.verified} · {livestock.reportNumber || "№ 1042"}
                  </div>
                  <div className="text-xs text-[#caa77b] truncate">
                    {ui.earTagLabel}: {earTag} · {livestock.vetInspector}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 text-sm font-bold text-[#caa77b] shrink-0">
                <span>{ui.report}</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>

            {/* Enlarged Critical Specs Grid: AGE | WEIGHT | EAR TAG */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-[#f5e6e0] rounded-2xl p-3">
                <span className="flex items-center gap-1 text-xs font-bold uppercase text-[#91653d]">
                  <Calendar className="w-3.5 h-3.5 text-[#661a21]" />
                  {ui.ageLabel}
                </span>
                <span className="text-base font-extrabold text-[#280e12] mt-1 block">
                  {livestock.age}
                </span>
              </div>

              <div className="bg-[#f5e6e0] rounded-2xl p-3">
                <span className="flex items-center gap-1 text-xs font-bold uppercase text-[#91653d]">
                  <Scale className="w-3.5 h-3.5 text-[#661a21]" />
                  {ui.weightLabel}
                </span>
                <span className="text-base font-extrabold text-[#280e12] mt-1 block tabular-nums">
                  {livestock.liveWeightKg} кг
                </span>
              </div>

              <div className="bg-[#f5e6e0] rounded-2xl p-3">
                <span className="flex items-center gap-1 text-xs font-bold uppercase text-[#91653d]">
                  <Tag className="w-3.5 h-3.5 text-[#661a21]" />
                  {ui.earTagLabel}
                </span>
                <span className="text-sm font-extrabold text-[#280e12] mt-1.5 block tabular-nums truncate">
                  {earTag}
                </span>
              </div>
            </div>

            {/* Clean meat & event badges */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                isKy ? "Ветпаспорт" : "Ветпаспорт",
                isKy ? `~${livestock.cleanMeatKg} кг таза эт` : `~${livestock.cleanMeatKg} кг мяса`,
                isKy ? `${livestock.ustukanCount} устукан` : `${livestock.ustukanCount} устуканов`,
              ].map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f5e6e0] text-xs font-bold text-[#280e12]"
                >
                  <Check className="w-3.5 h-3.5 text-[#661a21] stroke-[2.5]" />
                  <span>{badge}</span>
                </span>
              ))}
            </div>

            {/* WhatsApp Share Button with Preview */}
            <div className="space-y-1.5">
              <button
                id="btn-share-whatsapp"
                type="button"
                onClick={handleShareWhatsApp}
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#1f7a44] hover:bg-[#175e34] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] transition-all cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>{ui.shareWa}</span>
              </button>
              <p className="text-xs text-[#91653d] px-1 truncate">
                {buildWhatsAppPreviewText(livestock, language, distanceKm)}
              </p>
              {waToast && (
                <div className="bg-[#e8f5ee] text-[#175e34] rounded-xl px-3 py-2 text-xs font-bold">
                  {waToast}
                </div>
              )}
            </div>

            {/* Farm Seller Row + Direct Chat & Call Buttons (Buyer only) */}
            <div className="bg-[#f5e6e0] rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#280e12] text-[#fff5e4] font-bold text-sm flex items-center justify-center shrink-0">
                  {initials || "АБ"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-extrabold text-[#280e12] truncate">
                    {livestock.seller.farmName}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-[#91653d] mt-0.5">
                    <Star className="w-3.5 h-3.5 fill-[#caa77b] text-[#caa77b]" />
                    <span className="font-bold text-[#280e12]">
                      {livestock.rating.toFixed(1)}
                    </span>
                    <span>
                      · {livestock.seller.dealsCompleted}{" "}
                      {isKy ? "келишим" : "сделок"}
                    </span>
                  </div>
                </div>
              </div>

              {!isSeller && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="btn-chat-with-seller"
                    type="button"
                    onClick={() => onOpenSellerChat?.(livestock)}
                    className="min-h-[46px] rounded-xl bg-white hover:bg-[#661a21] text-[#661a21] hover:text-[#fff5e4] font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{ui.chatSeller}</span>
                  </button>
                  <a
                    href={`tel:${livestock.seller.phone.replace(/\s+/g, "")}`}
                    className="min-h-[46px] rounded-xl bg-white hover:bg-[#280e12] text-[#280e12] hover:text-[#fff5e4] font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-xs"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{ui.callSeller}</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Bottom Checkout Action Bar */}
          <div className="pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-4 border-t border-[#f0e0d6] bg-white flex items-center justify-between gap-3 shrink-0">
            {isSeller ? (
              <>
                <div>
                  <span className="block text-xs text-[#91653d]">
                    {isKy ? "Лоттун абалы" : "Статус вашего лота"}
                  </span>
                  <span className="text-sm font-extrabold text-[#1f7a44] flex items-center gap-1.5 mt-0.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1f7a44]" />
                    <span>{isKy ? "Каталогдо активдүү" : "Активен в каталоге"}</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[50px] px-6 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-bold text-base cursor-pointer"
                >
                  {ui.close}
                </button>
              </>
            ) : (
              <>
                <div>
                  <span className="block text-xs font-medium text-[#91653d]">
                    {ui.totalWithDelivery}
                  </span>
                  <span className="text-xl font-extrabold text-[#280e12] tabular-nums">
                    ≈ {totalWithDelivery.toLocaleString("ru-RU")} с
                  </span>
                </div>

                <button
                  id="btn-lot-buy-action"
                  type="button"
                  onClick={() => onBuyLivestock?.(livestock)}
                  className="min-h-[52px] px-6 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-extrabold text-base flex items-center gap-1.5 shadow-md active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span>{ui.buy}</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
