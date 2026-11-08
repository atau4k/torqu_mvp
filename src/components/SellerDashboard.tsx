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
 * - Russian-only interface
 * - Borderless warm reddish-beige panels (#f5e6e0)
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
      badgeStyle: "bg-[#661a21] text-[#fff5e4]",
    },
    {
      id: "req-2",
      title: "Овцы, 12 голов",
      subtitle: "Инспектор выезжает 6 ноя",
      badgeText: "Проверка",
      badgeStyle: "bg-[#f5e6e0] text-[#91653d]",
    },
    {
      id: "req-3",
      title: "Бычок, 2 года",
      subtitle: "Готов к отгрузке",
      badgeText: "Готов",
      badgeStyle: "bg-[#e5dec9] text-[#280e12]",
    },
  ];

  return (
    <div className="space-y-4 pb-8 relative">
      {/* Top Farmer Header */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#280e12] text-[#fff5e4] font-bold text-xs flex items-center justify-center shrink-0">
            АБ
          </div>
          <div>
            <span className="block text-[9px] font-bold uppercase tracking-wider text-[#91653d]">
              КАБИНЕТ ФЕРМЕРА
            </span>
            <h1 className="text-base font-extrabold text-[#280e12]">
              Ферма «Ак-Булак»
            </h1>
          </div>
        </div>

        <button
          type="button"
          className="w-10 h-10 rounded-full bg-[#f5e6e0] text-[#280e12] flex items-center justify-center cursor-pointer"
          aria-label="Уведомления"
        >
          <Bell className="w-4 h-4" />
        </button>
      </div>

      {/* Maroon Payout Balance Card matching Screen 09 */}
      <div className="bg-gradient-to-br from-[#661a21] to-[#280e12] text-[#fff5e4] rounded-[26px] p-5 space-y-1.5 shadow-xs">
        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#caa77b]">
          К ВЫПЛАТЕ
        </span>
        <div className="text-3xl font-extrabold text-[#fff5e4] tabular-nums">
          240 000 с
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[#caa77b] pt-0.5">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>после приёмки покупателем</span>
        </div>
      </div>

      {/* 2 Summary Metric Cards: 12 активных лотов | 3 новых заявки (Borderless reddish-beige) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#f5e6e0] rounded-[22px] p-4">
          <div className="text-2xl font-extrabold text-[#280e12] tabular-nums">
            {Math.max(12, livestockList.length)}
          </div>
          <div className="text-xs text-[#91653d] mt-0.5">активных лотов</div>
        </div>

        <div className="bg-[#f5e6e0] rounded-[22px] p-4">
          <div className="text-2xl font-extrabold text-[#280e12] tabular-nums">
            3
          </div>
          <div className="text-xs text-[#91653d] mt-0.5">новых заявки</div>
        </div>
      </div>

      {/* Заявки Section */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-extrabold text-[#280e12]">Заявки</h2>
          <span className="text-xs font-semibold text-[#91653d]">Все</span>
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
              className="bg-white rounded-[22px] p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#f5e6e0]/60 transition-all shadow-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <PhotoPlaceholder
                  rounded="rounded-2xl"
                  className="w-12 h-12 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-[#280e12] truncate">
                    {req.title}
                  </div>
                  <div className="text-[11px] text-[#91653d] truncate">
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

      {/* Floating "+ Добавить лот" Pill Button matching Screen 09 */}
      <div className="pt-2 flex justify-end">
        <button
          id="btn-farmer-add-lot"
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] font-bold text-xs sm:text-sm shadow-md active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Добавить лот</span>
        </button>
      </div>
    </div>
  );
};
