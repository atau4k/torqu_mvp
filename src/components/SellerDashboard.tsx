import React, { useState } from "react";
import { Language, Livestock, OrderItem } from "../types";
import { TRANSLATIONS } from "../data/culturalData";
import {
  TrendingUp,
  Eye,
  MessageSquare,
  CheckCircle,
  PlusCircle,
  Clock,
  Award,
  ChevronRight,
  Gavel,
  ShieldCheck,
  Check,
} from "lucide-react";
import { KyrgyzOrnament } from "./KyrgyzOrnament";

interface SellerDashboardProps {
  language: Language;
  onOpenAddModal: () => void;
  orders: OrderItem[];
  livestockList: Livestock[];
}

export const SellerDashboard: React.FC<SellerDashboardProps> = ({
  language,
  onOpenAddModal,
  orders,
  livestockList,
}) => {
  const t = TRANSLATIONS[language];
  const [auctionBid, setAuctionBid] = useState(2500000);
  const [hasBidPlaced, setHasBidPlaced] = useState(false);
  const [bidModalOpen, setBidModalOpen] = useState(false);

  // Stats
  const totalListings = livestockList.length + 18;
  const totalViews = 1240;
  const totalInquiries = 36;
  const totalSold = 8;

  const handlePlaceBid = (e: React.FormEvent) => {
    e.preventDefault();
    setHasBidPlaced(true);
    setBidModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Seller Hero Header */}
      <div className="bg-[#1E1B18] text-[#FAF7F2] p-4 rounded-2xl border border-[#3E3832] shadow-md flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-[#D97706] text-white px-2 py-0.5 rounded font-bold uppercase tracking-wider">
              {language === "ky" ? "B2B Фермердик панель" : "B2B Кабинет фермера"}
            </span>
            <span className="text-xs text-[#A89F91]">«Ала-Тоо Берекеси» КХ</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold mt-1 font-['Cinzel',serif]">
            {language === "ky" ? "Фермердин жеке кабинети" : "Личный кабинет фермера"}
          </h2>
        </div>

        <button
          id="btn-add-livestock-trigger"
          onClick={onOpenAddModal}
          className="px-3.5 py-2 rounded-xl bg-[#8B1E1E] hover:bg-[#A82424] text-white text-xs font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{language === "ky" ? "Жаңы мал кошуу" : "Добавить скот"}</span>
        </button>
      </div>

      {/* 4 Metric Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-white p-3 rounded-xl border border-[#E5DFD5] shadow-xs">
          <span className="text-[11px] text-[#888177] block">
            {language === "ky" ? "Бардык малдар:" : "Активных лотов:"}
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <strong className="text-xl font-black text-[#1E1B18]">{totalListings}</strong>
            <span className="text-[10px] text-emerald-600 font-semibold">
              {language === "ky" ? "+3 жаңы" : "+3 новых"}
            </span>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-[#E5DFD5] shadow-xs">
          <span className="text-[11px] text-[#888177] block">
            {language === "ky" ? "Көрүүлөр:" : "Просмотры:"}
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <strong className="text-xl font-black text-[#1E1B18]">{totalViews}</strong>
            <span className="text-[10px] text-emerald-600 font-semibold">+12%</span>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-[#E5DFD5] shadow-xs">
          <span className="text-[11px] text-[#888177] block">
            {language === "ky" ? "Суроолор:" : "Запросы:"}
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <strong className="text-xl font-black text-[#1E1B18]">{totalInquiries}</strong>
            <span className="text-[10px] text-emerald-600 font-semibold">+8%</span>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-[#E5DFD5] shadow-xs">
          <span className="text-[11px] text-[#888177] block">
            {language === "ky" ? "Сатылды:" : "Продано:"}
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <strong className="text-xl font-black text-[#8B1E1E]">{totalSold}</strong>
            <span className="text-[10px] text-emerald-600 font-semibold">+5%</span>
          </div>
        </div>
      </div>

      {/* Sales Analytics Chart */}
      <div className="bg-white p-4 rounded-2xl border border-[#E5DFD5] shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-[#1E1B18]">
              {language === "ky" ? "Сатуу аналитикасы (2026-жыл)" : "Аналитика продаж (2026)"}
            </h3>
            <p className="text-[11px] text-[#888177]">
              {language === "ky" ? "Акыркы 6 айдагы суроо-талаптын өсүшү" : "Рост спроса за последние 6 месяцев"}
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
            {language === "ky" ? "+24.8% активдүүлүк" : "+24.8% активность"}
          </span>
        </div>

        {/* SVG Chart */}
        <div className="h-32 w-full pt-2">
          <svg viewBox="0 0 500 120" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B1E1E" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#8B1E1E" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {/* Grid lines */}
            <line x1="0" y1="30" x2="500" y2="30" stroke="#F0EAE1" strokeDasharray="3 3" />
            <line x1="0" y1="70" x2="500" y2="70" stroke="#F0EAE1" strokeDasharray="3 3" />
            <line x1="0" y1="110" x2="500" y2="110" stroke="#F0EAE1" />

            {/* Gradient Fill under curve */}
            <path
              d="M0 95 Q 80 80, 150 90 T 300 45 T 420 30 T 500 15 L 500 110 L 0 110 Z"
              fill="url(#chartGrad)"
            />

            {/* Curve Line */}
            <path
              d="M0 95 Q 80 80, 150 90 T 300 45 T 420 30 T 500 15"
              fill="none"
              stroke="#8B1E1E"
              strokeWidth="3"
            />

            {/* Data points */}
            <circle cx="150" cy="90" r="4" fill="#8B1E1E" />
            <circle cx="300" cy="45" r="4" fill="#8B1E1E" />
            <circle cx="500" cy="15" r="5" fill="#D97706" />
          </svg>
          <div className="flex justify-between text-[10px] text-[#888177] pt-1 px-1">
            <span>{language === "ky" ? "Янв" : "Янв"}</span>
            <span>{language === "ky" ? "Фев" : "Фев"}</span>
            <span>{language === "ky" ? "Мар" : "Мар"}</span>
            <span>{language === "ky" ? "Апр" : "Апр"}</span>
            <span>{language === "ky" ? "Май" : "Май"}</span>
            <span>{language === "ky" ? "Июн" : "Июн"}</span>
          </div>
        </div>
      </div>

      {/* Recent Orders List */}
      <div className="bg-white p-4 rounded-2xl border border-[#E5DFD5] shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-bold text-[#1E1B18]">
            {language === "ky" ? "Акыркы буйрутмалар" : "Последние заказы"}
          </h3>
          <span className="text-[11px] text-[#8B1E1E] font-semibold">
            {orders.length} {language === "ky" ? "буйрутма" : "заказов"}
          </span>
        </div>

        <div className="space-y-2">
          {orders.slice(0, 3).map((ord) => (
            <div
              key={ord.id}
              className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DFD5] flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#8B1E1E]/10 text-[#8B1E1E] flex items-center justify-center font-bold">
                  №
                </div>
                <div>
                  <h4 className="font-bold text-[#1E1B18] line-clamp-1">
                    {ord.livestockTitle}
                  </h4>
                  <p className="text-[10px] text-[#888177]">
                    {ord.buyerName} • {ord.deliveryAddress}
                  </p>
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <span
                  className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    ord.status === "Delivered"
                      ? "bg-emerald-100 text-emerald-800"
                      : ord.status === "Confirmed"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {ord.status === "Delivered"
                    ? (language === "ky" ? "Жеткирилди" : "Доставлено")
                    : ord.status === "Confirmed"
                    ? (language === "ky" ? "Тастыкталды" : "Подтвержден")
                    : ord.status}
                </span>
                <span className="text-xs font-bold text-[#8B1E1E] block mt-0.5">
                  {ord.totalAmount.toLocaleString()} KGS
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Premium Horse Auction Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1E1B18] via-[#2A241F] to-[#12100E] text-[#FAF7F2] p-4 border border-[#4A3F35] shadow-lg">
        <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2">
            <Gavel className="w-4 h-4 text-[#F59E0B]" />
            <h3 className="text-sm font-bold font-['Cinzel',serif] tracking-wider text-[#FAF7F2]">
              {language === "ky" ? "Күлүк жылкылардын аукциону" : "Аукцион элитных скакунов"}
            </h3>
          </div>
          <span className="text-[10px] bg-[#F59E0B]/20 text-[#F59E0B] px-2 py-0.5 rounded-full font-semibold">
            {language === "ky" ? "Тулпарлар жана аргымактар" : "Элитные породы Кыргызстана"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center">
          <div className="relative h-40 rounded-xl overflow-hidden shadow-inner">
            <img
              src="https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80"
              alt="Ak-Kula"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-xs text-white text-[10px] px-2 py-0.5 rounded font-bold">
              {language === "ky" ? "Ак-Кула (5 жаш, Айгыр)" : "Ак-Кула (5 лет, Жеребец)"}
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="bg-black/40 p-2 rounded-xl border border-white/10 flex items-center justify-between">
              <span className="text-[#A89F91] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
                {language === "ky" ? "Аукцион аяктайт:" : "До конца торгов:"}
              </span>
              <strong className="text-sm font-mono text-[#F59E0B] font-bold">
                02 : 15 : 45
              </strong>
            </div>

            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between text-[#A89F91]">
                <span>{language === "ky" ? "Баштапкы баа:" : "Начальная ставка:"}</span>
                <span className="font-semibold text-white">2 000 000 KGS</span>
              </div>
              <div className="flex justify-between text-[#A89F91]">
                <span>{language === "ky" ? "Учурдагы лидер:" : "Текущий лидер:"}</span>
                <span className="font-bold text-[#F59E0B]">
                  Бекзат А. ({hasBidPlaced ? auctionBid.toLocaleString() : "2 450 000"} KGS)
                </span>
              </div>
              <div className="flex justify-between text-[#A89F91]">
                <span>{language === "ky" ? "Аймак / Чарба:" : "Локация / Завод:"}</span>
                <span className="text-white">Ысык-Көл, Чолпон-Ата</span>
              </div>
            </div>

            {hasBidPlaced ? (
              <div className="p-2 bg-emerald-900/60 border border-emerald-500 rounded-xl text-center text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>
                  {language === "ky"
                    ? `Сиздин коюмуңуз кабыл алынды: ${auctionBid.toLocaleString()} KGS`
                    : `Ваша ставка принята: ${auctionBid.toLocaleString()} KGS`}
                </span>
              </div>
            ) : (
              <button
                id="btn-open-bid-modal"
                onClick={() => setBidModalOpen(true)}
                className="w-full py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <Gavel className="w-3.5 h-3.5" />
                <span>{language === "ky" ? "Коюм коюу (Place a Bid)" : "Сделать ставку (Place Bid)"}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Place Bid Modal */}
      {bidModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/70 backdrop-blur-xs">
          <div className="bg-[#FAF7F2] w-full max-w-sm rounded-2xl p-4 border border-[#D97706] shadow-2xl space-y-3">
            <h3 className="font-bold text-sm text-[#1E1B18] font-['Cinzel',serif]">
              {language === "ky" ? "Ак-Кула күлүгүнө коюм коюу" : "Ставка на скакуна Ак-Кула"}
            </h3>
            <p className="text-xs text-[#6B655D]">
              {language === "ky"
                ? "Учурдагы эң жогорку коюм: 2 450 000 KGS. Кийинки кадам: +50 000 сом."
                : "Текущая максимальная ставка: 2 450 000 KGS. Шаг аукциона: +50 000 KGS."}
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#4A453E] mb-1">
                {language === "ky" ? "Сиздин коюмуңуз (KGS)" : "Ваша ставка (KGS)"}
              </label>
              <input
                type="number"
                step="50000"
                value={auctionBid}
                onChange={(e) => setAuctionBid(Number(e.target.value))}
                className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-sm font-bold text-[#8B1E1E]"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBidModalOpen(false)}
                className="flex-1 py-2 rounded-xl bg-white border border-[#D5CEC2] text-xs font-semibold text-[#6B655D]"
              >
                {language === "ky" ? "Жокко чыгаруу" : "Отмена"}
              </button>
              <button
                type="button"
                onClick={handlePlaceBid}
                className="flex-1 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold"
              >
                {language === "ky" ? "Коюмду бекитүү" : "Подтвердить ставку"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
