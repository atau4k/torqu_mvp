import React, { useState } from "react";
import { Livestock, Language, UserRole } from "../types";
import {
  PhotoPlaceholder,
  TORQU_IMAGES,
  getLivestockImage,
} from "./BrandAssets";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  ShieldCheck,
  Check,
  Star,
  MessageSquare,
} from "lucide-react";

interface LivestockDetailModalProps {
  livestock: Livestock | null;
  onClose: () => void;
  language: Language;
  userRole?: UserRole;
  onBuyLivestock?: (item: Livestock) => void;
  onVerifyCertificate: (certNumber: string, item?: Livestock) => void;
  onOpenSellerChat?: (item: Livestock) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
}

/**
 * Screen 04 · Карточка лота
 * - Compact layout fitting cleanly without internal scroll
 * - Borderless warm reddish-beige panels (#f5e6e0)
 * - Buyer mode: "Купить >" creates an order and navigates to Orders tab
 * - Seller (farmer) mode: Shows lot card preview without "Купить" or chat-to-self buttons
 */
export const LivestockDetailModal: React.FC<LivestockDetailModalProps> = ({
  livestock,
  onClose,
  userRole = "buyer",
  onBuyLivestock,
  onVerifyCertificate,
  onOpenSellerChat,
  isFavorite = false,
  onToggleFavorite,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);

  if (!livestock) return null;

  const isSeller = userRole === "seller";
  const displayTitle = livestock.titleRu || livestock.title;
  const deliveryFee = livestock.deliveryFeeKgs ?? 6500;
  const totalWithDelivery = livestock.priceKgs + deliveryFee;

  const initials = livestock.seller.farmName
    .replace(/[«»"']/g, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const shortBreed =
    livestock.breed.length > 10
      ? livestock.breed.split(" ")[0]
      : livestock.breed;

  const primaryPhoto = getLivestockImage(
    displayTitle || livestock.category,
    livestock.imageUrl
  );
  const galleryPhotos = [
    primaryPhoto,
    TORQU_IMAGES.horsePasture,
    TORQU_IMAGES.bullBarn,
    TORQU_IMAGES.sheepFlock,
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#280e12]/70 backdrop-blur-xs p-0 sm:p-4 overflow-hidden animate-in fade-in duration-150">
      <div className="relative w-full max-w-[410px] h-[100dvh] max-h-[100dvh] sm:h-auto sm:max-h-[92dvh] sm:rounded-[36px] bg-white shadow-2xl flex flex-col justify-between overflow-hidden">
        {/* Top Hero Photo Slot (Screen 04) */}
        <PhotoPlaceholder
          src={galleryPhotos[slideIndex % galleryPhotos.length]}
          alt={displayTitle}
          scrim
          rounded="rounded-none"
          className="w-full h-44 sm:h-56 flex flex-col justify-between px-4 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] sm:pt-4 pb-4 shrink-0"
        >
          {/* Top Navigation inside Hero: Back (<) and Favorite (♥ for buyer only) */}
          <div className="flex items-center justify-between w-full">
            <button
              type="button"
              onClick={onClose}
              aria-label="Назад"
              className="w-10 h-10 rounded-full bg-[#fff5e4]/95 text-[#280e12] flex items-center justify-center shadow-xs hover:bg-white active:scale-[0.98] transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {!isSeller && (
              <button
                type="button"
                onClick={() => onToggleFavorite?.(livestock.id)}
                aria-label="Избранное"
                className="w-10 h-10 rounded-full bg-[#fff5e4]/95 text-[#280e12] flex items-center justify-center shadow-xs hover:bg-white active:scale-[0.98] transition-all cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isFavorite
                      ? "fill-[#661a21] text-[#661a21]"
                      : "text-[#280e12]"
                  }`}
                />
              </button>
            )}
          </div>

          {/* Carousel Pagination Dots */}
          <div className="flex items-center justify-center gap-1.5 pb-3">
            {[0, 1, 2, 3].map((dot) => (
              <button
                key={dot}
                type="button"
                onClick={() => setSlideIndex(dot)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  slideIndex === dot
                    ? "w-5 bg-[#fff5e4]"
                    : "w-1.5 bg-[#fff5e4]/45"
                }`}
              />
            ))}
          </div>
        </PhotoPlaceholder>

        {/* White Content Sheet overlapping the Hero Slot */}
        <div className="-mt-5 relative z-10 bg-white rounded-t-[28px] px-5 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-4 flex-1 min-h-0 flex flex-col justify-between">
          <div className="space-y-2.5 overflow-y-auto scrollbar-none pr-0.5">
            {/* Title, Location & Price Row */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#280e12] leading-tight">
                  {displayTitle}
                </h2>
                <p className="flex items-center gap-1 text-xs text-[#91653d] mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#661a21] shrink-0" />
                  <span>{livestock.location}</span>
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="block text-xl font-extrabold text-[#661a21] tabular-nums">
                  {livestock.priceKgs.toLocaleString("ru-RU")} с
                </span>
                <span className="text-[11px] text-[#91653d]">за голову</span>
              </div>
            </div>

            {/* Maroon Banner: Проверено Torqu -> Clickable to open Screen 05 (Отчёт о проверке) */}
            <button
              id="btn-open-inspection-report"
              type="button"
              onClick={() =>
                onVerifyCertificate(livestock.vetCertificateNumber, livestock)
              }
              className="w-full text-left bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] rounded-2xl p-3 flex items-center justify-between active:scale-[0.98] transition-all shadow-xs group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#fff5e4]/15 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-[#caa77b]" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-[#fff5e4]">
                    Проверено Torqu
                  </div>
                  <div className="text-[11px] text-[#caa77b]">
                    28 окт · инспектор {livestock.vetInspector}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 text-xs font-semibold text-[#caa77b] group-hover:translate-x-0.5 transition-transform shrink-0">
                <span>Отчёт</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>

            {/* 3-Column Specs Grid: ВОЗРАСТ | ВЕС | ПОРОДА (Reddish-beige tint, no border) */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-[#f5e6e0] rounded-2xl p-2.5">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-[#91653d]">
                  ВОЗРАСТ
                </span>
                <span className="text-sm font-extrabold text-[#280e12] mt-0.5 block">
                  {livestock.age}
                </span>
              </div>

              <div className="bg-[#f5e6e0] rounded-2xl p-2.5">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-[#91653d]">
                  ВЕС
                </span>
                <span className="text-sm font-extrabold text-[#280e12] mt-0.5 block tabular-nums">
                  {livestock.liveWeightKg} кг
                </span>
              </div>

              <div className="bg-[#f5e6e0] rounded-2xl p-2.5">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-[#91653d]">
                  ПОРОДА
                </span>
                <span className="text-sm font-extrabold text-[#280e12] mt-0.5 block truncate">
                  {shortBreed}
                </span>
              </div>
            </div>

            {/* 4 Check Badges Row: Ветпаспорт | Бирка | Вес | Осмотр (Reddish-beige tint, no border) */}
            <div className="flex flex-wrap items-center gap-1.5">
              {["Ветпаспорт", "Бирка", "Вес", "Осмотр"].map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f5e6e0] text-[11px] font-semibold text-[#280e12]"
                >
                  <Check className="w-3 h-3 text-[#661a21] stroke-[2.5]" />
                  <span>{badge}</span>
                </span>
              ))}
            </div>

            {/* Farm Seller Row + Direct Chat Button (Reddish-beige tint, no border) */}
            <div className="bg-[#f5e6e0] rounded-2xl p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[#280e12] text-[#fff5e4] font-bold text-xs flex items-center justify-center shrink-0">
                  {initials || "АБ"}
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-[#280e12] truncate">
                    {livestock.seller.farmName}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-[#91653d] mt-0.5">
                    <Star className="w-3 h-3 fill-[#caa77b] text-[#caa77b]" />
                    <span className="font-semibold text-[#280e12]">
                      {livestock.rating.toFixed(1)}
                    </span>
                    <span>
                      · {livestock.seller.dealsCompleted} сделок · на Torqu с{" "}
                      {livestock.seller.memberSince}
                    </span>
                  </div>
                </div>
              </div>

              {/* Chat with Seller Icon Button (Buyer only) */}
              {!isSeller && (
                <button
                  id="btn-chat-with-seller"
                  type="button"
                  onClick={() => onOpenSellerChat?.(livestock)}
                  title="Написать продавцу в чат"
                  className="w-9 h-9 rounded-full bg-white hover:bg-[#661a21] text-[#661a21] hover:text-[#fff5e4] flex items-center justify-center active:scale-[0.98] transition-all shrink-0 cursor-pointer shadow-xs"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Bottom Bar: Buyer sees "Итого с доставкой | Купить >", Seller (farmer) sees lot status & "Закрыть" */}
          <div className="pt-2.5 mt-1 border-t border-[#f5e6e0]/80 bg-white flex items-center justify-between gap-4 shrink-0">
            {isSeller ? (
              <>
                <div>
                  <span className="block text-[11px] text-[#91653d]">
                    Статус вашего лота
                  </span>
                  <span className="text-sm font-extrabold text-[#28664b] flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-[#28664b]" />
                    <span>Активен в каталоге</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-bold text-sm flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span>Закрыть</span>
                </button>
              </>
            ) : (
              <>
                <div>
                  <span className="block text-[11px] text-[#91653d]">
                    Итого с доставкой
                  </span>
                  <span className="text-lg font-extrabold text-[#280e12] tabular-nums">
                    ≈ {totalWithDelivery.toLocaleString("ru-RU")} с
                  </span>
                </div>

                <button
                  id="btn-lot-buy-action"
                  type="button"
                  onClick={() => onBuyLivestock?.(livestock)}
                  className="px-7 py-3 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-bold text-sm flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span>Купить</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
