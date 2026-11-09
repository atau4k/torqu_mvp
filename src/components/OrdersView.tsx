import React from "react";
import { OrderItem, Language } from "../types";
import { PhotoPlaceholder, getLivestockImage } from "./BrandAssets";
import { ShieldCheck, Calendar, MapPin, FileText } from "lucide-react";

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

/**
 * Formats an order date without day of week:
 * - Only day and month for the current year (e.g. "3 ноя", "28 окт")
 * - Adds the year if the date is from a previous year (e.g. "15 дек 2025")
 */
export function formatOrderDateRu(rawDate: string): string {
  const currentYear = new Date().getFullYear();

  // Check ISO format YYYY-MM-DD
  const isoMatch = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const monthIdx = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const monthName = MONTHS_RU[monthIdx] || "ноя";
    return year < currentYear ? `${day} ${monthName} ${year}` : `${day} ${monthName}`;
  }

  // Strip any leading Russian weekday prefix like "Пн ", "Вт ", "Ср ", "Чт ", "Пт ", "Сб ", "Вс "
  const cleaned = rawDate.replace(/^(Пн|Вт|Ср|Чт|Пт|Сб|Вс)\s+/i, "").trim();
  return cleaned;
}

/**
 * Вкладка «Заказы»:
 * - Убрана индексация/счётчик заказов (цифра 1) в шапке
 * - Убрано слово "ЗАКАЗ" перед номером (только "№ 1042")
 * - Дата без дня недели (только день и месяц, а если год предыдущий — добавляется год)
 * - Красновато-бежевые панели без обводки (#f5e6e0)
 */
export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  onOpenVetModal,
}) => {
  return (
    <div className="space-y-4">
      <div className="pt-1">
        <h2 className="text-xl font-extrabold text-[#280e12]">Мои заказы</h2>
        <p className="text-xs text-[#91653d]">
          Защищённые сделки Torqu и статус приёмки
        </p>
      </div>

      <div className="space-y-3">
        {orders.map((order) => {
          const cleanNumber = order.id.replace(/^ORD-/i, "");
          const formattedDate = formatOrderDateRu(order.eventDate || order.createdAt);

          return (
            <div
              key={order.id}
              className="bg-white rounded-[26px] p-4 space-y-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <PhotoPlaceholder
                    src={getLivestockImage(order.livestockTitle)}
                    alt={order.livestockTitle}
                    rounded="rounded-2xl"
                    className="w-12 h-12 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-[#91653d] font-mono tabular-nums">
                        № {cleanNumber}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#f5e6e0] text-[#661a21] text-[10px] font-bold">
                        {order.status === "Confirmed"
                          ? "В пути"
                          : order.status === "Delivered"
                          ? "Доставлен"
                          : "Оформлен"}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#280e12] truncate mt-0.5">
                      {order.livestockTitle}
                    </h3>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <strong className="text-base font-extrabold text-[#661a21] tabular-nums">
                    {order.totalAmount.toLocaleString("ru-RU")} с
                  </strong>
                  <span className="block text-[10px] text-[#91653d]">
                    с доставкой
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#280e12]">
                <div className="bg-[#f5e6e0] rounded-2xl px-3 py-2 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#661a21] shrink-0" />
                  <span className="font-medium">
                    {formattedDate} · {order.eventType}
                  </span>
                </div>
                <div className="bg-[#f5e6e0] rounded-2xl px-3 py-2 flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#91653d] shrink-0" />
                  <span className="truncate font-medium">
                    {order.deliveryAddress}
                  </span>
                </div>
              </div>

              <div className="bg-[#f5e6e0] rounded-2xl p-3 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-[#280e12]">
                  <ShieldCheck className="w-4 h-4 text-[#661a21] shrink-0" />
                  <span className="font-medium">
                    Деньги у Torqu до подтверждения приёмки
                  </span>
                </div>

                {order.certificateNumber && (
                  <button
                    type="button"
                    onClick={() => onOpenVetModal(order.certificateNumber)}
                    className="text-xs font-bold text-[#661a21] flex items-center gap-1 shrink-0 hover:underline cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Отчёт</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
