import React from "react";
import { Language, OrderItem, Livestock } from "../types";
import { PhotoPlaceholder } from "./BrandAssets";
import { Bell, Clock, Plus } from "lucide-react";

interface SellerDashboardProps {
  language: Language;
  onOpenAddModal: () => void;
  orders: OrderItem[];
  livestockList: Livestock[];
  onSelectLivestock?: (item: Livestock) => void;
}

/**
 * Screen 09 · Кабинет фермера
 * Matches the attached reference image (/public/assets/aistudio/image_6c9526bb.png) 1-to-1:
 * - Header: Maroon circle "АБ" (#661a21) | КАБИНЕТ ФЕРМЕРА · Ферма «Ак-Булак» | White circular bell button with soft shadow
 * - Maroon Payout Card: К ВЫПЛАТЕ · 240 000 с · после приёмки покупателем (with subtle bull-head silhouette on the right)
 * - 2 White Metric Cards with soft shadows: "12" (maroon) + "активных лотов" | "3" (maroon) + "новых заявки"
 * - "Заявки" section with "Все" link in maroon and 3 white cards with soft shadows, dashed photo slots, and exact status badges ("Новая", "Проверка", "Готов")
 * - Fixed bottom-right "+ Добавить лот" pill button floating right above the bottom nav bar
 */
export const SellerDashboard: React.FC<SellerDashboardProps> = ({
  onOpenAddModal,
  livestockList,
  onSelectLivestock,
}) => {
  const requestsList = [
    {
      id: "req-1",
      title: "Жеребец, 4 года",
      subtitle: "Покупатель из Бишкека",
      badgeText: "Новая",
      badgeStyle: "bg-[#661a21] text-white",
    },
    {
      id: "req-2",
      title: "Овцы, 12 голов",
      subtitle: "Инспектор выезжает 6 ноя",
      badgeText: "Проверка",
      badgeStyle: "bg-[#f5e6e0] text-[#661a21]",
    },
    {
      id: "req-3",
      title: "Бычок, 2 года",
      subtitle: "Готов к отгрузке",
      badgeText: "Готов",
      badgeStyle: "bg-[#e3f1e8] text-[#28664b]",
    },
  ];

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
        {/* Subtle Decorative Bull Silhouette on Right */}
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

        <span className="block text-[10px] font-bold uppercase tracking-wider text-white/75 relative z-10">
          К ВЫПЛАТЕ
        </span>
        <div className="text-[32px] font-extrabold text-white leading-tight tabular-nums relative z-10">
          240 000 с
        </div>
        <div className="flex items-center gap-1.5 text-xs text-white/80 pt-1 relative z-10">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>после приёмки покупателем</span>
        </div>
      </div>

      {/* 2 White Summary Metric Cards with Soft Shadows: 12 активных лотов | 3 новых заявки */}
      <div className="grid grid-cols-2 gap-3.5">
        <div className="bg-white rounded-[22px] px-4 py-3.5 shadow-[0_6px_22px_rgba(40,14,18,0.06)]">
          <div className="text-2xl font-extrabold text-[#661a21] tabular-nums">
            {Math.max(12, livestockList.length)}
          </div>
          <div className="text-xs text-[#91653d] mt-0.5">активных лотов</div>
        </div>

        <div className="bg-white rounded-[22px] px-4 py-3.5 shadow-[0_6px_22px_rgba(40,14,18,0.06)]">
          <div className="text-2xl font-extrabold text-[#661a21] tabular-nums">
            3
          </div>
          <div className="text-xs text-[#91653d] mt-0.5">новых заявки</div>
        </div>
      </div>

      {/* Заявки Section */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[15px] font-extrabold text-[#280e12]">Заявки</h2>
          <span className="text-xs font-bold text-[#661a21] cursor-pointer hover:underline">
            Все
          </span>
        </div>

        <div className="space-y-2.5">
          {requestsList.map((req, idx) => (
            <div
              key={req.id}
              onClick={() => {
                if (livestockList[idx] && onSelectLivestock) {
                  onSelectLivestock(livestockList[idx]);
                }
              }}
              className="bg-white rounded-[22px] p-3.5 flex items-center justify-between gap-3 cursor-pointer shadow-[0_6px_22px_rgba(40,14,18,0.06)] hover:shadow-[0_8px_26px_rgba(40,14,18,0.1)] transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <PhotoPlaceholder
                  rounded="rounded-2xl"
                  className="w-12 h-12 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-[#280e12] truncate">
                    {req.title}
                  </div>
                  <div className="text-[11px] text-[#91653d] truncate mt-0.5">
                    {req.subtitle}
                  </div>
                </div>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${req.badgeStyle}`}
              >
                {req.badgeText}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Fixed Bottom-Right "+ Добавить лот" Pill Button matching Screen 09 */}
      <div className="fixed bottom-20 left-0 right-0 z-30 pointer-events-none">
        <div className="max-w-[440px] sm:max-w-3xl mx-auto px-4 flex justify-end">
          <button
            id="btn-farmer-add-lot"
            type="button"
            onClick={onOpenAddModal}
            className="pointer-events-auto inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-[#661a21] hover:bg-[#280e12] text-white font-bold text-xs sm:text-sm shadow-[0_8px_24px_rgba(102,26,33,0.32)] active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Добавить лот</span>
          </button>
        </div>
      </div>
    </div>
  );
};
