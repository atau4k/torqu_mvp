import React, { useState } from "react";
import { OrderItem, Language, UserProfile } from "../types";
import {
  Package,
  ShieldCheck,
  Calendar,
  MapPin,
  Phone,
  Truck,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  User,
} from "lucide-react";

interface FarmerOrdersViewProps {
  orders: OrderItem[];
  language: Language;
  userProfile?: UserProfile;
}

export const FarmerOrdersView: React.FC<FarmerOrdersViewProps> = ({
  orders,
  language,
  userProfile,
}) => {
  const isKy = language === "ky";
  const [orderStatuses, setOrderStatuses] = useState<Record<string, string>>({});

  const handleUpdateStatus = (orderId: string, newStatus: string) => {
    setOrderStatuses((prev) => ({ ...prev, [orderId]: newStatus }));
  };

  const totalRevenueHeld = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-4">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5DFD5] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[#1E1B18] font-['Cinzel',serif]">
              {isKy ? "Сатуулар жана кардарлардын буйрутмалары" : "Входящие заказы покупателей"}
            </h2>
            <span className="text-[10px] bg-[#D97706] text-white px-2 py-0.5 rounded font-bold uppercase">
              B2B Escrow
            </span>
          </div>
          <p className="text-xs text-[#6B655D]">
            {isKy
              ? "Сатып алуучулардын каражаттары эскроу-депозитте тоңдурулган. Малды тапшыргандан кийин акча чыгарылат."
              : "Оплата покупателей заблокирована на эскроу-счете. Средства поступят на счет сразу после приемки."}
          </p>
        </div>

        {/* Escrow Payout Counter */}
        <div className="bg-[#FAF2E8] border border-[#E9DFD0] px-3.5 py-2 rounded-xl text-right flex-shrink-0">
          <span className="text-[10px] text-[#888177] block font-medium">
            {isKy ? "Эскроудогу жалпы каражат:" : "Сумма на гарантийном счете:"}
          </span>
          <strong className="text-base font-black text-[#8B1E1E]">
            {totalRevenueHeld.toLocaleString()} KGS
          </strong>
        </div>
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-[#E5DFD5] p-6 space-y-2">
          <Package className="w-12 h-12 mx-auto text-[#888177]" />
          <p className="text-sm font-semibold text-[#1E1B18]">
            {isKy ? "Азырынча жаңы буйрутмалар жок" : "Пока нет входящих заказов"}
          </p>
          <p className="text-xs text-[#6B655D]">
            {isKy
              ? "Малдарыңызды катало淘宝ка чыгарыңыз, сатып алуучулар той-калькулятор аркылуу тандашат."
              : "Добавьте больше скота с ветеринарными паспортами для привлечения клиентов."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const currentStatus = orderStatuses[order.id] || order.status;
            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-[#E5DFD5] p-4 shadow-xs space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F0EAE1] pb-2.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#8B1E1E]">
                        № {order.id}
                      </span>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          currentStatus === "Delivered"
                            ? "bg-emerald-100 text-emerald-800"
                            : currentStatus === "In Delivery"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {currentStatus === "Delivered"
                          ? (isKy ? "Жеткирилди (Төлөм бошотулду)" : "Доставлено (Оплата разблокирована)")
                          : currentStatus === "In Delivery"
                          ? (isKy ? "Жолдо / Жеткирүүдө" : "В пути / Отгружено")
                          : (isKy ? "Эскроудо бекитилди" : "Ожидает отгрузки")}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-[#1E1B18] mt-1">
                      {order.livestockTitle}
                    </h3>
                  </div>

                  <div className="sm:text-right">
                    <span className="text-[10px] text-[#888177] block">
                      {isKy ? "Түшө турган сумма:" : "Сумма выплаты фермеру:"}
                    </span>
                    <strong className="text-base font-bold text-[#8B1E1E]">
                      {order.totalAmount.toLocaleString()} KGS
                    </strong>
                  </div>
                </div>

                {/* Buyer and Event Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#4A453E] bg-[#FAF7F2] p-3 rounded-xl border border-[#E5DFD5]">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-[#1E1B18]">
                      <User className="w-3.5 h-3.5 text-[#8B1E1E]" />
                      <span>{order.buyerName}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#6B655D]">
                      <Phone className="w-3.5 h-3.5 text-[#888177]" />
                      <a href={`tel:${order.buyerPhone}`} className="text-blue-700 underline font-medium">
                        {order.buyerPhone}
                      </a>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#D97706]" />
                      <span>
                        {isKy ? "Салтанат күнү:" : "Дата тоя:"}{" "}
                        <strong>{order.eventDate} ({order.eventType})</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#6B655D]">
                      <MapPin className="w-3.5 h-3.5 text-[#888177]" />
                      <span className="truncate">{order.deliveryAddress}</span>
                    </div>
                  </div>
                </div>

                {/* Status Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>
                      {isKy
                        ? "Каражат кепилдик банк-эсебинде тоңдурулган"
                        : "Средства заморожены на счете гаранта"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {currentStatus !== "Delivered" && (
                      <button
                        onClick={() =>
                          handleUpdateStatus(
                            order.id,
                            currentStatus === "Confirmed" ? "In Delivery" : "Delivered"
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#8B1E1E] hover:bg-[#731717] text-white text-xs font-bold shadow-xs active:scale-95 transition-all flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {currentStatus === "Confirmed"
                            ? (isKy ? "Жөнөтүлдү деп белгилөө" : "Отметить отправку")
                            : (isKy ? "Тапшырылды деп тастыктоо" : "Подтвердить вручение")}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
