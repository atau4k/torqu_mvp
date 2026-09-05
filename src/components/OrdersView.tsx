import React from "react";
import { OrderItem, Language } from "../types";
import { TRANSLATIONS } from "../data/culturalData";
import {
  Package,
  CheckCircle2,
  Clock,
  Truck,
  ShieldCheck,
  Calendar,
  MapPin,
  ExternalLink,
} from "lucide-react";

interface OrdersViewProps {
  orders: OrderItem[];
  language: Language;
  onOpenVetModal: (certNum?: string) => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  language,
  onOpenVetModal,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#E5DFD5] pb-2">
        <div>
          <h2 className="text-base font-bold text-[#1E1B18] font-['Cinzel',serif]">
            {language === "ky" ? "Менин буйрутмаларым" : "Мои заказы (Escrow сделки)"}
          </h2>
          <p className="text-xs text-[#6B655D]">
            {language === "ky"
              ? "Бардык транзакциялар эскроу кепилдиги менен корголгон"
              : "Все транзакции защищены гарантийным счетом"}
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-[#8B1E1E]/10 text-[#8B1E1E] font-bold">
          {orders.length} {language === "ky" ? "буйрутма" : "заказов"}
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-[#E5DFD5] p-6 space-y-2">
          <Package className="w-12 h-12 mx-auto text-[#888177]" />
          <p className="text-sm font-semibold text-[#1E1B18]">
            {language === "ky" ? "Сизде азырынча буйрутмалар жок" : "У вас пока нет активных заказов"}
          </p>
          <p className="text-xs text-[#6B655D]">
            {language === "ky"
              ? "Базардан мал тандап же Аксакалдан эсептеп көрүңүз."
              : "Выберите скот на маркете или рассчитайте потребность с Аксакалом."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-[#E5DFD5] p-4 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between border-b border-[#F0EAE1] pb-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#8B1E1E]">
                      № {order.id}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        order.status === "Delivered"
                          ? "bg-emerald-100 text-emerald-800"
                          : order.status === "Confirmed"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {order.status === "Delivered"
                        ? (language === "ky" ? "Жеткирилди" : "Доставлено")
                        : order.status === "Confirmed"
                        ? (language === "ky" ? "Тастыкталды" : "Подтвержден")
                        : order.status}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-[#1E1B18] mt-1">
                    {order.livestockTitle}
                  </h3>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-[#888177] block">
                    {language === "ky" ? "Жалпы төлөм:" : "Итоговая сумма:"}
                  </span>
                  <strong className="text-base font-bold text-[#8B1E1E]">
                    {order.totalAmount.toLocaleString()} KGS
                  </strong>
                </div>
              </div>

              {/* Specs & Logistics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#4A453E]">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#8B1E1E] flex-shrink-0" />
                  <span>
                    {language === "ky" ? "Салтанат күнү:" : "Дата мероприятия:"}{" "}
                    <strong>{order.eventDate} ({order.eventType})</strong>
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                  <span className="line-clamp-1">{order.deliveryType}</span>
                </div>

                <div className="flex items-center gap-1.5 sm:col-span-2">
                  <MapPin className="w-3.5 h-3.5 text-[#888177] flex-shrink-0" />
                  <span>{language === "ky" ? "Дарек:" : "Адрес:"} {order.deliveryAddress}</span>
                </div>
              </div>

              {/* Escrow Status Bar */}
              <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200/80 flex items-center justify-between text-[11px] text-emerald-900">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>{order.escrowStatus}</span>
                </div>
                {order.certificateNumber && (
                  <button
                    onClick={() => onOpenVetModal(order.certificateNumber)}
                    className="font-bold text-[#8B1E1E] underline flex items-center gap-0.5"
                  >
                    <span>{language === "ky" ? "Вет-паспорт" : "Вет-паспорт"}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
