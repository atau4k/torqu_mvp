import React, { useState } from "react";
import { Language, OrderItem, Livestock } from "../types";
import { PhotoPlaceholder, getLivestockImage } from "./BrandAssets";
import {
  Bell,
  Clock,
  Plus,
  ChevronLeft,
  User,
  Phone,
  MapPin,
  Calendar,
  Truck,
  ShieldCheck,
  Check,
} from "lucide-react";

interface SellerDashboardProps {
  language: Language;
  onOpenAddModal: () => void;
  orders: OrderItem[];
  livestockList: Livestock[];
  onSelectLivestock?: (item: Livestock) => void;
}

interface FarmerRequestItem {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  badgeStyle: string;
  breed: string;
  weightKg: number;
  age: string;
  priceKgs: number;
  deliveryFeeKgs: number;
  reportNumber: string;
  inspector: string;
  inspectionDate: string;
  buyerName: string;
  buyerPhone: string;
  buyerCity: string;
  deliveryAddress: string;
  deliveryMethod: string;
  requestedDate: string;
  comment: string;
}

const FARMER_REQUESTS: FarmerRequestItem[] = [
  {
    id: "req-1",
    title: "Жеребец, 4 года",
    subtitle: "Покупатель из Бишкека",
    badgeText: "Новая",
    badgeStyle: "bg-[#661a21] text-white",
    breed: "Кыргызская порода",
    weightKg: 420,
    age: "4 года",
    priceKgs: 185000,
    deliveryFeeKgs: 6500,
    reportNumber: "№ 1042",
    inspector: "А. Токтогулов",
    inspectionDate: "28 окт",
    buyerName: "Бакытбек Оморов",
    buyerPhone: "+996 700 451 210",
    buyerCity: "г. Бишкек",
    deliveryAddress: "г. Бишкек, мкр Джал, 12",
    deliveryMethod: "Доставка",
    requestedDate: "3 ноя",
    comment: "Берём на большой той (150 гостей). Важно, чтобы ветпаспорт и бирка были при отправке.",
  },
  {
    id: "req-2",
    title: "Овцы, 12 голов",
    subtitle: "Инспектор выезжает 6 ноя",
    badgeText: "Проверка",
    badgeStyle: "bg-[#f5e6e0] text-[#661a21]",
    breed: "Арашанская порода",
    weightKg: 65,
    age: "2 года",
    priceKgs: 117600,
    deliveryFeeKgs: 4500,
    reportNumber: "№ 1048",
    inspector: "А. Токтогулов",
    inspectionDate: "6 ноя",
    buyerName: "Нурлан Садыков",
    buyerPhone: "+996 555 882 341",
    buyerCity: "Чуйская область",
    deliveryAddress: "г. Токмок, ул. Ибраимова, 45",
    deliveryMethod: "Доставка",
    requestedDate: "8 ноя",
    comment: "Заказ на 12 упитанных овец от 2 лет. Ожидаем выезд инспектора 6 ноября.",
  },
  {
    id: "req-3",
    title: "Бычок, 2 года",
    subtitle: "Готов к отгрузке",
    badgeText: "Готов",
    badgeStyle: "bg-[#e3f1e8] text-[#28664b]",
    breed: "Ала-Тоо",
    weightKg: 360,
    age: "2 года",
    priceKgs: 142000,
    deliveryFeeKgs: 5500,
    reportNumber: "№ 1055",
    inspector: "Б. Касымов",
    inspectionDate: "27 окт",
    buyerName: "Эркинбек Мамытов",
    buyerPhone: "+996 772 910 304",
    buyerCity: "г. Бишкек",
    deliveryAddress: "г. Бишкек, ж/м Арча-Бешик, ул. Садырбаева, 88",
    deliveryMethod: "Доставка",
    requestedDate: "4 ноя",
    comment: "Проверка пройдена, средства зарезервированы на гарантийном счёте. Готов к отгрузке.",
  },
];

/**
 * Screen 09 · Кабинет фермера
 * - Matches the reference screenshot (/public/assets/aistudio/image_24935332.png):
 *   compact list of requests ("Заявки") with short lot description ("Жеребец, 4 года · Покупатель из Бишкека").
 * - Clicking any request opens a detailed modal with full lot details + customer (заказчик) information.
 * - Uses "Доставка" (never "Доставка Torqu").
 */
export const SellerDashboard: React.FC<SellerDashboardProps> = ({
  onOpenAddModal,
  livestockList,
}) => {
  const [selectedRequest, setSelectedRequest] =
    useState<FarmerRequestItem | null>(null);
  const [statuses, setStatuses] = useState<Record<string, string>>({});

  return (
    <div className="space-y-4 pb-16 relative">
      {/* Top Farmer Header */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#661a21] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(102,26,33,0.22)]">
            АБ
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#91653d]">
              КАБИНЕТ ФЕРМЕРА
            </span>
            <h1 className="text-[17px] font-extrabold text-[#280e12] leading-tight">
              Ферма «Ак-Булак»
            </h1>
          </div>
        </div>

        <button
          type="button"
          className="w-10 h-10 rounded-full bg-white text-[#280e12] flex items-center justify-center cursor-pointer shadow-[0_4px_16px_rgba(40,14,18,0.08)] hover:bg-[#f5e6e0] transition-colors"
          aria-label="Уведомления"
        >
          <Bell className="w-4 h-4 text-[#661a21]" />
        </button>
      </div>

      {/* Maroon Payout Balance Card matching Screen 09 */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#661a21] to-[#3c0e13] text-white rounded-[26px] p-5 space-y-1.5 shadow-[0_10px_28px_rgba(102,26,33,0.22)]">
        <svg
          viewBox="0 0 155 150"
          fill="none"
          aria-hidden="true"
          className="w-32 h-32 absolute -right-4 -bottom-4 opacity-12 pointer-events-none"
        >
          <path
            d="M14 10 C22 30, 35 37, 54 41 C67 44, 74 55, 75 82 L55 82 C54 64, 45 58, 28 57 C14 56, 9 40, 14 10 Z"
            fill="#ffffff"
          />
          <path
            d="M142 10 C134 30, 121 37, 102 41 C89 44, 82 55, 81 82 L101 82 C102 64, 111 58, 128 57 C142 56, 147 40, 142 10 Z"
            fill="#ffffff"
          />
          <path
            d="M27 64 C35 62, 43 66, 48 74 L58 84 L75 86 L75 138 C69 138, 61 126, 57 115 C55 110, 56 105, 53 98 L42 76 C36 77, 30 72, 27 64 Z"
            fill="#ffffff"
          />
          <path
            d="M129 64 C121 62, 113 66, 108 74 L98 84 L81 86 L81 138 C87 138, 95 126, 99 115 C101 110, 100 105, 103 98 L114 76 C120 77, 126 72, 129 64 Z"
            fill="#ffffff"
          />
        </svg>

        <span className="block text-[10px] font-bold uppercase tracking-wider text-white/75 relative z-10 text-left">
          К ВЫПЛАТЕ
        </span>
        <div className="text-[32px] font-extrabold text-white leading-tight tabular-nums relative z-10 text-left">
          240 000 с
        </div>
        <div className="flex items-center gap-1.5 text-xs text-white/80 pt-1 relative z-10">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>после приёмки покупателем</span>
        </div>
      </div>

      {/* 2 White Summary Metric Cards with Soft Shadows: 12 активных лотов | 3 новых заявки */}
      <div className="grid grid-cols-2 gap-3.5">
        <div className="bg-white rounded-[22px] px-4 py-3.5 shadow-[0_6px_22px_rgba(40,14,18,0.06)] text-left">
          <div className="text-2xl font-extrabold text-[#661a21] tabular-nums">
            {Math.max(12, livestockList.length)}
          </div>
          <div className="text-xs text-[#91653d] mt-0.5">активных лотов</div>
        </div>

        <div className="bg-white rounded-[22px] px-4 py-3.5 shadow-[0_6px_22px_rgba(40,14,18,0.06)] text-left">
          <div className="text-2xl font-extrabold text-[#661a21] tabular-nums">
            3
          </div>
          <div className="text-xs text-[#91653d] mt-0.5">новых заявки</div>
        </div>
      </div>

      {/* Заявки Section (Brief lot description cards -> Click opens Detailed Lot & Customer Modal) */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[15px] font-extrabold text-[#280e12]">Заявки</h2>
          <span className="text-xs font-bold text-[#661a21] cursor-pointer hover:underline">
            Все
          </span>
        </div>

        <div className="space-y-2.5">
          {FARMER_REQUESTS.map((req) => {
            const currentBadge = statuses[req.id] || req.badgeText;
            const badgeClass =
              currentBadge === "Готов"
                ? "bg-[#e3f1e8] text-[#28664b]"
                : currentBadge === "Проверка"
                ? "bg-[#f5e6e0] text-[#661a21]"
                : req.badgeStyle;

            return (
              <div
                key={req.id}
                onClick={() => setSelectedRequest(req)}
                className="bg-white rounded-[22px] p-3.5 flex items-center justify-between gap-3 cursor-pointer shadow-[0_6px_22px_rgba(40,14,18,0.06)] hover:shadow-[0_8px_26px_rgba(40,14,18,0.1)] transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PhotoPlaceholder
                    src={getLivestockImage(req.title)}
                    alt={req.title}
                    rounded="rounded-2xl"
                    className="w-12 h-12 shrink-0"
                  />
                  <div className="min-w-0 text-left">
                    <div className="text-xs sm:text-sm font-extrabold text-[#280e12] truncate">
                      {req.title}
                    </div>
                    <div className="text-[11px] text-[#91653d] truncate mt-0.5">
                      {req.subtitle}
                    </div>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${badgeClass}`}
                >
                  {currentBadge}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Fixed Bottom-Right "+ Добавить лот" Pill Button matching Screen 09 */}
      <div className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] sm:bottom-20 left-0 right-0 z-30 pointer-events-none">
        <div className="max-w-[440px] sm:max-w-3xl mx-auto px-4 flex justify-end">
          <button
            id="btn-farmer-add-lot"
            type="button"
            onClick={onOpenAddModal}
            className="pointer-events-auto inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-[#661a21] hover:bg-[#280e12] text-white font-bold text-xs sm:text-sm shadow-[0_8px_24px_rgba(102,26,33,0.32)] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Добавить лот</span>
          </button>
        </div>
      </div>

      {/* Detailed Request & Customer Info Modal (when clicking a brief request card) */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 bg-[#280e12]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden animate-in fade-in duration-150"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="w-full max-w-[410px] max-h-[94dvh] bg-white rounded-t-[32px] sm:rounded-[32px] px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-5 space-y-3.5 shadow-2xl overflow-y-auto scrollbar-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  className="w-9 h-9 rounded-full bg-[#f5e6e0] text-[#280e12] flex items-center justify-center hover:bg-[#edd8d0] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div>
                  <h3 className="text-base font-extrabold text-[#280e12] leading-tight">
                    Детали заявки
                  </h3>
                  <span className="text-[11px] text-[#91653d]">
                    Отчёт {selectedRequest.reportNumber} · инспектор{" "}
                    {selectedRequest.inspector}
                  </span>
                </div>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                  (statuses[selectedRequest.id] || selectedRequest.badgeText) ===
                  "Готов"
                    ? "bg-[#e3f1e8] text-[#28664b]"
                    : selectedRequest.badgeStyle
                }`}
              >
                {statuses[selectedRequest.id] || selectedRequest.badgeText}
              </span>
            </div>

            {/* Lot Information Card */}
            <div className="bg-[#f5e6e0] rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <PhotoPlaceholder
                    src={getLivestockImage(selectedRequest.title)}
                    alt={selectedRequest.title}
                    rounded="rounded-xl"
                    className="w-12 h-12 shrink-0"
                  />
                  <div className="min-w-0 text-left">
                    <div className="text-sm font-extrabold text-[#280e12] truncate">
                      {selectedRequest.title}
                    </div>
                    <div className="text-xs text-[#91653d]">
                      {selectedRequest.breed} · {selectedRequest.weightKg} кг ·{" "}
                      {selectedRequest.age}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="block text-sm font-extrabold text-[#661a21] tabular-nums">
                    {selectedRequest.priceKgs.toLocaleString("ru-RU")} с
                  </span>
                  <span className="text-[10px] text-[#91653d]">
                    + {selectedRequest.deliveryFeeKgs.toLocaleString("ru-RU")} с доставка
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {["Ветпаспорт", "Бирка", "Вес", "Осмотр"].map((b) => (
                  <span
                    key={b}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-[10px] font-semibold text-[#280e12]"
                  >
                    <Check className="w-3 h-3 text-[#661a21] stroke-[2.5]" />
                    <span>{b}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Customer (Заказчик) Information Section */}
            <div className="space-y-2 text-left">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#91653d] px-0.5">
                ИНФОРМАЦИЯ О ЗАКАЗЧИКЕ
              </span>

              <div className="bg-[#f5e6e0] rounded-2xl p-3.5 space-y-2 text-xs text-[#280e12]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold">
                    <User className="w-4 h-4 text-[#661a21]" />
                    <span>{selectedRequest.buyerName}</span>
                  </div>
                  <a
                    href={`tel:${selectedRequest.buyerPhone}`}
                    className="inline-flex items-center gap-1 font-bold text-[#661a21] hover:underline tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{selectedRequest.buyerPhone}</span>
                  </a>
                </div>

                <div className="flex items-center gap-2 text-[#280e12]/90">
                  <MapPin className="w-3.5 h-3.5 text-[#91653d] shrink-0" />
                  <span>{selectedRequest.deliveryAddress}</span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5 text-[#280e12]/90">
                    <Truck className="w-3.5 h-3.5 text-[#661a21]" />
                    <span>Способ получения: <strong>{selectedRequest.deliveryMethod}</strong></span>
                  </div>
                  <div className="flex items-center gap-1 text-[#91653d] font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-[#661a21]" />
                    <span>{selectedRequest.requestedDate}</span>
                  </div>
                </div>

                <p className="text-[11px] text-[#91653d] bg-white rounded-xl p-2.5 leading-relaxed">
                  {selectedRequest.comment}
                </p>
              </div>
            </div>

            {/* Escrow Guarantee Note (Left-aligned) */}
            <div className="bg-[#f5e6e0] rounded-2xl p-3 flex items-center justify-between gap-2 text-left">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#661a21] shrink-0" />
                <div>
                  <span className="block text-[10px] text-[#91653d]">
                    Сумма на гарантийном счете
                  </span>
                  <strong className="text-sm font-extrabold text-[#661a21] tabular-nums">
                    {(
                      selectedRequest.priceKgs + selectedRequest.deliveryFeeKgs
                    ).toLocaleString("ru-RU")}{" "}
                    с
                  </strong>
                </div>
              </div>
              <span className="text-[10px] font-semibold text-[#91653d]">
                Выплата после приёмки
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="px-5 py-3 rounded-2xl bg-[#f5e6e0] text-[#280e12] font-bold text-xs cursor-pointer hover:bg-[#edd8d0]"
              >
                Закрыть
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatuses((prev) => ({
                    ...prev,
                    [selectedRequest.id]: "Готов",
                  }));
                  setSelectedRequest(null);
                }}
                className="flex-1 py-3 px-4 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-white font-bold text-xs sm:text-sm cursor-pointer transition-all"
              >
                Подтвердить готовность к отгрузке
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
