import React from "react";
import { OrderItem, Language } from "../types";
import { PhotoPlaceholder, getLivestockImage } from "./BrandAssets";
import { getUI } from "../utils/i18n";
import { ShieldCheck, Calendar, MapPin, FileText, Clock, Phone } from "lucide-react";

interface OrdersViewProps {
  orders: OrderItem[];
  language: Language;
  onOpenVetModal: (certNum?: string) => void;
}

const MONTHS_RU = [
  "янв",
  "фев",
  "мар",
  "апр",
  "май",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];

export function formatOrderDateRu(rawDate: string): string {
  const currentYear = new Date().getFullYear();
  const isoMatch = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const monthIdx = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const monthName = MONTHS_RU[monthIdx] || "ноя";
    return year < currentYear ? `${day} ${monthName} ${year}` : `${day} ${monthName}`;
  }
  return rawDate.replace(/^(Пн|Вт|Ср|Чт|Пт|Сб|Вс)\s+/i, "").trim();
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  language,
  onOpenVetModal,
}) => {
  const ui = getUI(language);
  const isKy = language === "ky";

  return (
    <div className="space-y-4">
      <div className="pt-1">
        <h2 className="text-xl font-extrabold text-[#280e12]">
          {ui.myOrders}
        </h2>
        <p className="text-sm text-[#91653d]">{ui.ordersSub}</p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => {
          const cleanNumber = order.id.replace(/^ORD-/i, "");
          const formattedDate = formatOrderDateRu(order.eventDate || order.createdAt);
          const statusLabel =
            order.status === "Confirmed"
              ? isKy
                ? "Жолдо"
                : "В пути"
              : order.status === "Delivered"
              ? isKy
                ? "Жеткирилди"
                : "Доставлен"
              : isKy
              ? "Сатуучуну күтүүдө"
              : "Ожидает ответа продавца";

          const hasBreakdown =
            (order.slaughterFee && order.slaughterFee > 0) ||
            (order.ustukanFee && order.ustukanFee > 0);

          return (
            <div
              key={order.id}
              className="bg-white rounded-[26px] p-4 sm:p-5 space-y-3.5 shadow-xs border border-[#f2e5dc]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <PhotoPlaceholder
                    src={getLivestockImage(order.livestockTitle)}
                    alt={order.livestockTitle}
                    rounded="rounded-2xl"
                    className="w-14 h-14 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#91653d] font-mono tabular-nums">
                        № {cleanNumber}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#f5e6e0] text-[#661a21] text-xs font-bold">
                        {statusLabel}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#280e12] truncate mt-1">
                      {order.livestockTitle}
                    </h3>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <strong className="text-lg font-extrabold text-[#661a21] tabular-nums">
                    {order.totalAmount.toLocaleString("ru-RU")} с
                  </strong>
                  <span className="block text-xs text-[#91653d]">
                    {ui.withDelivery}
                  </span>
                </div>
              </div>

              {order.status === "Pending" && (
                <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#661a21]">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>{order.estimatedSellerReply || ui.sellerReplyEta}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#280e12]">
                <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2.5 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#661a21] shrink-0" />
                  <span className="font-semibold">
                    {formattedDate} · {order.eventType}
                  </span>
                </div>
                <div className="bg-[#f5e6e0] rounded-2xl px-3.5 py-2.5 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#91653d] shrink-0" />
                  <span className="truncate font-semibold">
                    {order.deliveryAddress}
                  </span>
                </div>
              </div>

              {/* Itemized breakdown if slaughter/ustukan selected */}
              {hasBreakdown && (
                <div className="bg-[#fff5e4] rounded-2xl p-3 text-xs sm:text-sm space-y-1">
                  <div className="flex justify-between text-[#91653d]">
                    <span>{ui.rowLivestock}</span>
                    <span className="font-bold text-[#280e12] tabular-nums">
                      {order.priceKgs.toLocaleString("ru-RU")} с
                    </span>
                  </div>
                  {(order.slaughterFee || 0) > 0 && (
                    <div className="flex justify-between text-[#91653d]">
                      <span>{ui.rowSlaughter}</span>
                      <span className="font-bold text-[#280e12] tabular-nums">
                        {(order.slaughterFee || 0).toLocaleString("ru-RU")} с
                      </span>
                    </div>
                  )}
                  {(order.ustukanFee || 0) > 0 && (
                    <div className="flex justify-between text-[#91653d]">
                      <span>{ui.rowUstukan}</span>
                      <span className="font-bold text-[#280e12] tabular-nums">
                        {(order.ustukanFee || 0).toLocaleString("ru-RU")} с
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#91653d]">
                    <span>{ui.rowDelivery}</span>
                    <span className="font-bold text-[#280e12] tabular-nums">
                      {order.deliveryFee.toLocaleString("ru-RU")} с
                    </span>
                  </div>
                </div>
              )}

              <div className="bg-[#f5e6e0] rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-[#280e12]">
                  <ShieldCheck className="w-4 h-4 text-[#661a21] shrink-0" />
                  <span className="font-semibold">
                    {isKy
                      ? "Кабыл алууга чейин каражат Torquда"
                      : "Деньги у Torqu до приёмки"}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <a
                    href={`tel:${order.sellerPhone.replace(/\s+/g, "")}`}
                    className="min-h-[38px] px-3 rounded-xl bg-white text-[#280e12] font-bold text-xs flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#661a21]" />
                    <span>{ui.callSeller}</span>
                  </a>
                  {order.certificateNumber && (
                    <button
                      type="button"
                      onClick={() => onOpenVetModal(order.certificateNumber)}
                      className="min-h-[38px] px-3 rounded-xl bg-white text-[#661a21] font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{ui.report}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
