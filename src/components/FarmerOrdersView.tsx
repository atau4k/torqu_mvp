import React, { useState } from "react";
import { OrderItem, Language, UserProfile } from "../types";
import { PhotoPlaceholder, getLivestockImage } from "./BrandAssets";
import { formatOrderDateRu } from "./OrdersView";
import {
  ShieldCheck,
  Calendar,
  MapPin,
  Phone,
  Truck,
  CheckCircle2,
  User,
  ChevronLeft,
} from "lucide-react";

interface FarmerOrdersViewProps {
  orders: OrderItem[];
  language: Language;
  userProfile?: UserProfile;
}

/**
 * Входящие заказы покупателей (в кабинете фермера):
 * - "Сумма на гарантийном счете" выровнена строго влево (text-left)
 * - Краткие карточки лотов, при клике на которые открывается подробная информация о лоте и заказчике
 * - Везде используется просто "Доставка" (без "Доставка Torqu")
 * - Панели с красновато-бежевым оттенком (#f5e6e0) без обводки и мягкие тени карточек
 */
export const FarmerOrdersView: React.FC<FarmerOrdersViewProps> = ({
  orders,
}) => {
  const [orderStatuses, setOrderStatuses] = useState<Record<string, string>>({});
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);

  const handleUpdateStatus = (orderId: string, newStatus: string) => {
    setOrderStatuses((prev) => ({ ...prev, [orderId]: newStatus }));
  };

  const totalRevenueHeld = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-4 pb-10">
      {/* Header */}
      <div className="space-y-3 pt-1">
        <div className="text-left">
          <h2 className="text-xl font-extrabold text-[#280e12]">
            Входящие заказы покупателей
          </h2>
          <p className="text-xs text-[#91653d] mt-0.5">
            Нажмите на карточку заказа, чтобы посмотреть подробности по лоту и заказчику
          </p>
        </div>

        {/* Left-aligned "Сумма на гарантийном счете" card */}
        <div className="bg-[#f5e6e0] px-4 py-3.5 rounded-[22px] text-left">
          <span className="text-[11px] text-[#91653d] block font-semibold">
            Сумма на гарантийном счете:
          </span>
          <strong className="text-xl font-extrabold text-[#661a21] tabular-nums block mt-0.5">
            {totalRevenueHeld.toLocaleString("ru-RU")} с
          </strong>
        </div>
      </div>

      {/* Brief Cards List -> Click opens full Lot & Customer Details */}
      <div className="space-y-2.5">
        {orders.map((order) => {
          const currentStatus = orderStatuses[order.id] || order.status;
          const cleanNumber = order.id.replace(/^ORD-/i, "");
          const formattedDate = formatOrderDateRu(order.eventDate || order.createdAt);

          return (
            <div
              key={order.id}
              onClick={() => setSelectedOrder(order)}
              className="bg-white rounded-[22px] p-4 shadow-[0_6px_22px_rgba(40,14,18,0.06)] hover:shadow-[0_8px_26px_rgba(40,14,18,0.1)] transition-all cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <PhotoPlaceholder
                  src={getLivestockImage(order.livestockTitle)}
                  alt={order.livestockTitle}
                  rounded="rounded-2xl"
                  className="w-12 h-12 shrink-0"
                />
                <div className="min-w-0 text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#91653d] font-mono tabular-nums">
                      № {cleanNumber}
                    </span>
                    <span className="text-[10px] text-[#91653d]">
                      · {formattedDate}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-sm text-[#280e12] truncate mt-0.5">
                    {order.livestockTitle}
                  </h3>
                  <p className="text-[11px] text-[#91653d] truncate">
                    Заказчик: {order.buyerName} · Доставка
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0 space-y-1">
                <strong className="block text-sm font-extrabold text-[#661a21] tabular-nums">
                  {order.totalAmount.toLocaleString("ru-RU")} с
                </strong>
                <span
                  className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    currentStatus === "Delivered"
                      ? "bg-[#e3f1e8] text-[#28664b]"
                      : "bg-[#f5e6e0] text-[#661a21]"
                  }`}
                >
                  {currentStatus === "Delivered"
                    ? "Доставлен"
                    : currentStatus === "In Delivery"
                    ? "В пути"
                    : "Новая"}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Order & Customer Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-[#280e12]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden animate-in fade-in duration-150"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="w-full max-w-[410px] bg-white rounded-t-[32px] sm:rounded-[32px] p-5 space-y-3.5 shadow-2xl overflow-hidden text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="w-9 h-9 rounded-full bg-[#f5e6e0] text-[#280e12] flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div>
                  <h3 className="text-base font-extrabold text-[#280e12]">
                    № {selectedOrder.id.replace(/^ORD-/i, "")} ·{" "}
                    {selectedOrder.livestockTitle}
                  </h3>
                  <span className="text-[11px] text-[#91653d]">
                    Подробная информация о лоте и заказчике
                  </span>
                </div>
              </div>
            </div>

            {/* Lot Price Breakdown */}
            <div className="bg-[#f5e6e0] rounded-2xl p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#91653d]">Стоимость скота</span>
                <strong className="text-[#280e12] tabular-nums">
                  {selectedOrder.priceKgs.toLocaleString("ru-RU")} с
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#91653d]">Доставка</span>
                <strong className="text-[#280e12] tabular-nums">
                  {selectedOrder.deliveryFee.toLocaleString("ru-RU")} с
                </strong>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#280e12]/10 text-sm">
                <span className="font-bold text-[#280e12]">
                  Сумма на гарантийном счете
                </span>
                <strong className="font-extrabold text-[#661a21] tabular-nums">
                  {selectedOrder.totalAmount.toLocaleString("ru-RU")} с
                </strong>
              </div>
            </div>

            {/* Customer Details */}
            <div className="bg-[#f5e6e0] rounded-2xl p-3.5 space-y-2 text-xs text-[#280e12]">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#91653d]">
                ДАННЫЕ ЗАКАЗЧИКА
              </span>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-bold">
                  <User className="w-3.5 h-3.5 text-[#661a21]" />
                  {selectedOrder.buyerName}
                </span>
                <a
                  href={`tel:${selectedOrder.buyerPhone}`}
                  className="flex items-center gap-1 font-bold text-[#661a21] underline tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {selectedOrder.buyerPhone}
                </a>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#91653d] shrink-0" />
                <span>{selectedOrder.deliveryAddress}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#661a21]" />
                  <span>Получение: Доставка</span>
                </span>
                <span className="flex items-center gap-1 font-semibold text-[#91653d]">
                  <Calendar className="w-3.5 h-3.5 text-[#661a21]" />
                  {formatOrderDateRu(selectedOrder.eventDate)}
                </span>
              </div>
            </div>

            <div className="bg-[#f5e6e0] rounded-2xl p-3 flex items-center gap-2 text-xs text-[#280e12]">
              <ShieldCheck className="w-4 h-4 text-[#661a21] shrink-0" />
              <span>Средства заморожены на счете до подтверждения приёмки</span>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-5 py-3 rounded-2xl bg-[#f5e6e0] text-[#280e12] font-bold text-xs cursor-pointer"
              >
                Закрыть
              </button>
              <button
                type="button"
                onClick={() => {
                  const curr =
                    orderStatuses[selectedOrder.id] || selectedOrder.status;
                  handleUpdateStatus(
                    selectedOrder.id,
                    curr === "Confirmed" ? "In Delivery" : "Delivered"
                  );
                  setSelectedOrder(null);
                }}
                className="flex-1 py-3 px-4 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Отметить отправку</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
