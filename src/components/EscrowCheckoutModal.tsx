import React, { useState, useEffect } from "react";
import { Livestock, Language, OrderItem, UserProfile } from "../types";
import {
  getUI,
  getEstimatedDistanceKm,
  SLAUGHTER_FEE_KGS,
  USTUKAN_FEE_KGS,
} from "../utils/i18n";
import { getLivestockImage } from "./BrandAssets";
import {
  ChevronLeft,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Phone,
  MapPin,
  Clock,
  Pencil,
  Check,
  Scissors,
  Utensils,
  MessageSquare,
  Tag,
  Package,
} from "lucide-react";

interface EscrowCheckoutModalProps {
  livestock: Livestock | null;
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  userProfile?: UserProfile | null;
  onOrderCompleted: (order: OrderItem) => void;
  onOpenSellerChat?: (item: Livestock) => void;
  onGoToOrders?: () => void;
}

/**
 * Unified Torqu Checkout & Post-Order Status Screen:
 * - Warm Torqu palette (#fff5e4 / #f5e6e0 / #661a21)
 * - 48x48 high-contrast Back button
 * - Inline delivery address editing without leaving checkout
 * - Checkboxes for halal slaughter & 12-jilik ustukan butchering
 * - Transparent itemized cart breakdown (livestock + slaughter/ustukan + delivery = total)
 * - Concise 2-3 line Escrow refund explanation near payment CTA
 * - Dedicated Order Status / Tracking screen immediately after "Подтвердить заказ"
 */
export const EscrowCheckoutModal: React.FC<EscrowCheckoutModalProps> = ({
  livestock,
  isOpen,
  onClose,
  language,
  userProfile,
  onOrderCompleted,
  onOpenSellerChat,
  onGoToOrders,
}) => {
  const ui = getUI(language);
  const isKy = language === "ky";

  const [deliveryMode, setDeliveryMode] = useState<"delivery" | "pickup">("delivery");
  const [slaughterIncluded, setSlaughterIncluded] = useState<boolean>(true);
  const [ustukanIncluded, setUstukanIncluded] = useState<boolean>(true);

  const [address, setAddress] = useState<string>("г. Бишкек, мкр Джал, 12");
  const [isEditingAddress, setIsEditingAddress] = useState<boolean>(false);
  const [draftAddress, setDraftAddress] = useState<string>("г. Бишкек, мкр Джал, 12");
  const [eventType, setEventType] = useState<string>("Той");

  const [completedOrder, setCompletedOrder] = useState<OrderItem | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCompletedOrder(null);
      setIsEditingAddress(false);
    }
  }, [isOpen, livestock?.id]);

  if (!isOpen || !livestock) return null;

  const displayTitle = isKy
    ? livestock.titleKy || livestock.title
    : livestock.titleRu || livestock.title;
  const earTag =
    livestock.earTagNumber || `KG-${livestock.vetCertificateNumber.slice(-4)}`;
  const userRegion = userProfile?.region || "Чуйская область";
  const distanceKm =
    livestock.distanceKm ?? getEstimatedDistanceKm(userRegion, livestock);

  const livestockPrice = livestock.priceKgs;
  const slaughterFee = slaughterIncluded ? SLAUGHTER_FEE_KGS : 0;
  const ustukanFee = ustukanIncluded ? USTUKAN_FEE_KGS : 0;
  const deliveryFee =
    deliveryMode === "delivery" ? livestock.deliveryFeeKgs ?? 6500 : 0;
  const totalAmount = livestockPrice + slaughterFee + ustukanFee + deliveryFee;

  const handleSaveInlineAddress = () => {
    const clean = draftAddress.trim();
    if (clean) setAddress(clean);
    setIsEditingAddress(false);
  };

  const handleConfirmOrder = () => {
    const orderNum = String(1043 + Math.floor(Math.random() * 900));
    const now = new Date();
    const monthsRu = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
    const dateLabel = `${now.getDate()} ${monthsRu[now.getMonth()]}`;

    const newOrder: OrderItem = {
      id: orderNum,
      livestockId: livestock.id,
      livestockTitle: displayTitle,
      livestockCategory: livestock.category,
      priceKgs: livestockPrice,
      slaughterFee,
      ustukanFee,
      slaughterIncluded,
      ustukanIncluded,
      deliveryFee,
      totalAmount,
      buyerName: userProfile?.name || (isKy ? "Сатып алуучу Torqu" : "Покупатель Torqu"),
      buyerPhone: userProfile?.phone || "+996 700 000 000",
      sellerName: livestock.seller.farmName,
      sellerPhone: livestock.seller.phone,
      eventDate: dateLabel,
      eventType,
      status: "Pending",
      escrowStatus: ui.escrowTitle,
      createdAt: now.toISOString().split("T")[0],
      deliveryType:
        deliveryMode === "delivery"
          ? ui.deliveryTorquLabel
          : ui.pickupLabel,
      deliveryAddress:
        deliveryMode === "delivery" ? address : livestock.location,
      distanceKm,
      estimatedSellerReply: ui.sellerReplyEta,
      vetInspectionVerified: livestock.verified,
      certificateNumber: livestock.vetCertificateNumber,
      earTagNumber: earTag,
    };

    setCompletedOrder(newOrder);
    onOrderCompleted(newOrder);
  };

  // =========================================================================
  // POST-CONFIRMATION ORDER STATUS & TRACKING SCREEN
  // =========================================================================
  if (completedOrder) {
    const steps = [
      {
        done: true,
        active: false,
        title: isKy ? "Буйрутма түзүлдү" : "Заказ создан и оплата заморожена",
        sub: isKy
          ? `№ ${completedOrder.id} · ${completedOrder.totalAmount.toLocaleString("ru-RU")} с Torqu эсебинде`
          : `№ ${completedOrder.id} · ${completedOrder.totalAmount.toLocaleString("ru-RU")} с на эскроу-счёте`,
      },
      {
        done: false,
        active: true,
        title: ui.statusWaitingSeller,
        sub: ui.sellerReplyEta,
      },
      {
        done: false,
        active: false,
        title: isKy ? "Вет-текшерүү жана жүктөө" : "Контроль бирки и подготовка",
        sub: isKy
          ? `Бирка ${earTag} · союу / жеткирүү даярдыгы`
          : `Проверка бирки ${earTag}, забоя/устуканов`,
      },
      {
        done: false,
        active: false,
        title: isKy ? "Жеткирүү жана кабыл алуу" : "Доставка и подтверждение приёмки",
        sub: completedOrder.deliveryAddress,
      },
    ];

    return (
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#280e12]/75 backdrop-blur-xs p-0 sm:p-4 overflow-hidden animate-in fade-in duration-150">
        <div className="relative w-full max-w-[440px] h-[100dvh] sm:h-auto sm:max-h-[92dvh] sm:rounded-[34px] bg-[#fff5e4] shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 pt-[calc(0.9rem+env(safe-area-inset-top,0px))] sm:pt-4 pb-3 bg-white flex items-center gap-3 shrink-0 border-b border-[#f0e0d6]">
            <button
              type="button"
              onClick={onClose}
              aria-label={ui.close}
              className="min-w-[48px] min-h-[48px] rounded-full bg-[#280e12] text-[#fff5e4] flex items-center justify-center hover:bg-[#661a21] cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-lg font-extrabold text-[#280e12]">
                {ui.statusScreenTitle}
              </h2>
              <p className="text-xs font-bold text-[#661a21] font-mono tabular-nums">
                № {completedOrder.id}
              </p>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Hero Confirmation Card */}
            <div className="bg-gradient-to-br from-[#661a21] to-[#280e12] text-[#fff5e4] rounded-[26px] p-5 space-y-3 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#fff5e4]/15 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-7 h-7 text-[#caa77b]" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#caa77b]">
                    <Clock className="w-3.5 h-3.5" />
                    {ui.statusWaitingSeller}
                  </span>
                  <h3 className="text-lg font-extrabold mt-0.5">
                    {completedOrder.livestockTitle}
                  </h3>
                </div>
              </div>

              <div className="bg-[#fff5e4]/12 rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-sm">
                <span className="text-[#caa77b] font-semibold">
                  {ui.sellerReplyEta}
                </span>
                <strong className="tabular-nums text-base">
                  {completedOrder.totalAmount.toLocaleString("ru-RU")} с
                </strong>
              </div>
            </div>

            {/* Tracking Stepper */}
            <div className="bg-white rounded-[24px] p-4 space-y-3 shadow-xs">
              <h4 className="text-sm font-extrabold text-[#280e12]">
                {ui.nextStepsTitle}
              </h4>
              <div className="space-y-3">
                {steps.map((st, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs ${
                        st.done
                          ? "bg-[#1f7a44] text-white"
                          : st.active
                          ? "bg-[#661a21] text-[#fff5e4] ring-4 ring-[#661a21]/15"
                          : "bg-[#f5e6e0] text-[#91653d]"
                      }`}
                    >
                      {st.done ? <Check className="w-4 h-4 stroke-[2.5]" /> : idx + 1}
                    </div>
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-bold ${
                          st.done || st.active ? "text-[#280e12]" : "text-[#91653d]"
                        }`}
                      >
                        {st.title}
                      </div>
                      <div className="text-xs text-[#91653d] mt-0.5 leading-snug">
                        {st.sub}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Seller Contact */}
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`tel:${completedOrder.sellerPhone.replace(/\s+/g, "")}`}
                className="min-h-[48px] rounded-2xl bg-white text-[#280e12] font-bold text-sm flex items-center justify-center gap-2 shadow-xs hover:bg-[#f5e6e0]"
              >
                <Phone className="w-4 h-4 text-[#661a21]" />
                <span>{ui.callSeller}</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSellerChat?.(livestock);
                }}
                className="min-h-[48px] rounded-2xl bg-white text-[#280e12] font-bold text-sm flex items-center justify-center gap-2 shadow-xs hover:bg-[#f5e6e0] cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-[#661a21]" />
                <span>{ui.chatSeller}</span>
              </button>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-4 bg-white border-t border-[#f0e0d6] grid grid-cols-2 gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[50px] rounded-2xl bg-[#f5e6e0] hover:bg-[#ead6cd] text-[#280e12] font-bold text-sm cursor-pointer"
            >
              {ui.backToCatalog}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToOrders?.();
              }}
              className="min-h-[50px] rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Package className="w-4 h-4" />
              <span>{ui.goToOrders}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // CHECKOUT SCREEN (Inline Address Edit + Slaughter/Ustukan + Breakdown)
  // =========================================================================
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#280e12]/75 backdrop-blur-xs p-0 sm:p-4 overflow-hidden animate-in fade-in duration-150">
      <div className="relative w-full max-w-[440px] h-[100dvh] sm:h-auto sm:max-h-[92dvh] sm:rounded-[34px] bg-[#fff5e4] shadow-2xl flex flex-col overflow-hidden">
        {/* Top Bar with 48x48 Back Button */}
        <div className="px-4 pt-[calc(0.85rem+env(safe-area-inset-top,0px))] sm:pt-4 pb-3 bg-white flex items-center gap-3 shrink-0 border-b border-[#f0e0d6]">
          <button
            id="btn-checkout-back"
            type="button"
            onClick={onClose}
            aria-label={ui.back}
            className="min-h-[48px] min-w-[48px] px-3 rounded-full bg-[#280e12] text-[#fff5e4] font-bold text-sm flex items-center justify-center gap-1 hover:bg-[#661a21] cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-[#280e12] leading-tight">
              {ui.checkoutTitle}
            </h2>
            <p className="text-xs text-[#91653d] truncate">{ui.checkoutSub}</p>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-none">
          {/* Selected Lot Card */}
          <div className="bg-white rounded-[24px] p-3.5 flex items-center gap-3.5 shadow-xs">
            <img
              src={getLivestockImage(displayTitle || livestock.category, livestock.imageUrl)}
              alt={displayTitle}
              className="w-16 h-16 rounded-2xl object-cover shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-extrabold text-[#280e12] truncate">
                {displayTitle}
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#91653d] mt-0.5">
                <span>{livestock.liveWeightKg} кг</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 font-bold text-[#661a21]">
                  <Tag className="w-3 h-3" />
                  {earTag}
                </span>
              </div>
              <div className="text-base font-extrabold text-[#661a21] mt-1 tabular-nums">
                {livestockPrice.toLocaleString("ru-RU")} с
              </div>
            </div>
          </div>

          {/* Event Kit Preset Selector */}
          <div className="flex flex-wrap gap-2">
            {["Той", "Кудай тамак", "Туулган кун"].map((ev) => (
              <button
                key={ev}
                type="button"
                onClick={() => setEventType(ev)}
                className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                  eventType === ev
                    ? "bg-[#661a21] text-[#fff5e4]"
                    : "bg-[#f5e6e0] text-[#280e12]"
                }`}
              >
                {ev}
              </button>
            ))}
          </div>

          {/* Delivery Mode + Inline Address Editor */}
          <div className="bg-white rounded-[24px] p-4 space-y-3 shadow-xs">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeliveryMode("delivery")}
                className={`min-h-[48px] px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  deliveryMode === "delivery"
                    ? "bg-[#661a21] text-[#fff5e4]"
                    : "bg-[#f5e6e0] text-[#280e12]"
                }`}
              >
                <Truck className="w-4 h-4 shrink-0" />
                <span>{isKy ? `Жеткирүү (~${distanceKm} км)` : `Доставка (~${distanceKm} км)`}</span>
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMode("pickup")}
                className={`min-h-[48px] px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  deliveryMode === "pickup"
                    ? "bg-[#661a21] text-[#fff5e4]"
                    : "bg-[#f5e6e0] text-[#280e12]"
                }`}
              >
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{isKy ? "Өзү алуу (0 с)" : "Самовывоз (0 с)"}</span>
              </button>
            </div>

            {deliveryMode === "delivery" && (
              <div className="bg-[#f5e6e0] rounded-2xl p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <MapPin className="w-4 h-4 text-[#661a21] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-[#91653d]">
                        {ui.addrLabel}
                      </span>
                      {!isEditingAddress && (
                        <p className="text-sm font-extrabold text-[#280e12] mt-0.5">
                          {address}
                        </p>
                      )}
                    </div>
                  </div>

                  {!isEditingAddress && (
                    <button
                      id="btn-inline-edit-address"
                      type="button"
                      onClick={() => {
                        setDraftAddress(address);
                        setIsEditingAddress(true);
                      }}
                      className="min-h-[40px] px-3 rounded-xl bg-white text-[#661a21] text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer hover:bg-[#661a21] hover:text-[#fff5e4] transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>{ui.changeAddr}</span>
                    </button>
                  )}
                </div>

                {isEditingAddress && (
                  <div className="space-y-2 pt-1">
                    <input
                      id="input-checkout-address"
                      type="text"
                      value={draftAddress}
                      onChange={(e) => setDraftAddress(e.target.value)}
                      placeholder={
                        isKy
                          ? "Шаар, кичирайон, көчө, үй номери"
                          : "Город, микрорайон, улица, дом"
                      }
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-white text-sm font-semibold text-[#280e12] focus:outline-none focus:ring-2 focus:ring-[#661a21]"
                    />
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setIsEditingAddress(false)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-white/70 text-[#280e12] text-xs font-bold cursor-pointer"
                      >
                        {ui.cancel}
                      </button>
                      <button
                        id="btn-save-inline-address"
                        type="button"
                        onClick={handleSaveInlineAddress}
                        className="min-h-[40px] px-4 rounded-xl bg-[#661a21] text-[#fff5e4] text-xs font-bold cursor-pointer"
                      >
                        {ui.saveAddr}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Slaughter & Ustukan Checkboxes */}
          <div className="bg-white rounded-[24px] p-4 space-y-2.5 shadow-xs">
            <label className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#f5e6e0] cursor-pointer min-h-[56px]">
              <div className="flex items-center gap-3 min-w-0">
                <input
                  id="chk-slaughter"
                  type="checkbox"
                  checked={slaughterIncluded}
                  onChange={(e) => setSlaughterIncluded(e.target.checked)}
                  className="w-5 h-5 accent-[#661a21] shrink-0 cursor-pointer"
                />
                <Scissors className="w-4 h-4 text-[#661a21] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#280e12]">
                    {ui.slaughterOpt}
                  </div>
                  <div className="text-xs text-[#91653d] truncate">
                    {ui.slaughterDesc}
                  </div>
                </div>
              </div>
              <span className="text-sm font-extrabold text-[#280e12] tabular-nums shrink-0">
                +{SLAUGHTER_FEE_KGS.toLocaleString("ru-RU")} с
              </span>
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#f5e6e0] cursor-pointer min-h-[56px]">
              <div className="flex items-center gap-3 min-w-0">
                <input
                  id="chk-ustukan"
                  type="checkbox"
                  checked={ustukanIncluded}
                  onChange={(e) => setUstukanIncluded(e.target.checked)}
                  className="w-5 h-5 accent-[#661a21] shrink-0 cursor-pointer"
                />
                <Utensils className="w-4 h-4 text-[#661a21] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#280e12]">
                    {ui.ustukanOpt}
                  </div>
                  <div className="text-xs text-[#91653d] truncate">
                    {ui.ustukanDesc}
                  </div>
                </div>
              </div>
              <span className="text-sm font-extrabold text-[#280e12] tabular-nums shrink-0">
                +{USTUKAN_FEE_KGS.toLocaleString("ru-RU")} с
              </span>
            </label>
          </div>

          {/* Transparent Itemized Cart Breakdown */}
          <div className="bg-white rounded-[24px] p-4 space-y-2.5 shadow-xs">
            <h4 className="text-sm font-extrabold text-[#280e12]">
              {ui.cartBreakdown}
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#91653d]">{ui.rowLivestock}</span>
                <span className="font-bold text-[#280e12] tabular-nums">
                  {livestockPrice.toLocaleString("ru-RU")} с
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#91653d]">{ui.rowSlaughter}</span>
                <span className="font-bold text-[#280e12] tabular-nums">
                  {slaughterFee.toLocaleString("ru-RU")} с
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#91653d]">{ui.rowUstukan}</span>
                <span className="font-bold text-[#280e12] tabular-nums">
                  {ustukanFee.toLocaleString("ru-RU")} с
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#91653d]">
                  {ui.rowDelivery}
                  {deliveryMode === "delivery" ? ` (~${distanceKm} км)` : ""}
                </span>
                <span className="font-bold text-[#280e12] tabular-nums">
                  {deliveryFee.toLocaleString("ru-RU")} с
                </span>
              </div>
              <div className="pt-2.5 border-t border-[#f0e0d6] flex justify-between items-baseline">
                <span className="text-base font-extrabold text-[#280e12]">
                  {ui.rowTotal}
                </span>
                <span className="text-2xl font-extrabold text-[#661a21] tabular-nums">
                  {totalAmount.toLocaleString("ru-RU")} с
                </span>
              </div>
            </div>
          </div>

          {/* 2-3 Line Micro-Explanation of Escrow Refund Protection */}
          <div className="bg-[#f5e6e0] rounded-[22px] p-3.5 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#661a21] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#280e12] leading-relaxed">
              <strong className="font-extrabold text-[#661a21]">
                {ui.escrowTitle}:
              </strong>{" "}
              {ui.escrowExplain}
            </div>
          </div>
        </div>

        {/* Bottom Confirm Button */}
        <div className="p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-4 bg-white border-t border-[#f0e0d6] shrink-0">
          <button
            id="btn-confirm-order"
            type="button"
            onClick={handleConfirmOrder}
            className="w-full min-h-[54px] rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-extrabold text-base flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all cursor-pointer tabular-nums"
          >
            <span>{ui.confirmOrder}</span>
            <span>·</span>
            <span>{totalAmount.toLocaleString("ru-RU")} с</span>
          </button>
        </div>
      </div>
    </div>
  );
};
