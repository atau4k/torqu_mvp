import React, { useState } from "react";
import { Livestock, Language, UserProfile } from "../types";
import {
  PlusCircle,
  ShieldCheck,
  Tag,
  Scale,
  Award,
  Filter,
  CheckCircle2,
  Trash2,
  Eye,
} from "lucide-react";

interface FarmerLivestockManagerProps {
  livestockList: Livestock[];
  language: Language;
  onOpenAddModal: () => void;
  onSelectLivestock: (item: Livestock) => void;
  userProfile?: UserProfile;
}

export const FarmerLivestockManager: React.FC<FarmerLivestockManagerProps> = ({
  livestockList,
  language,
  onOpenAddModal,
  onSelectLivestock,
  userProfile,
}) => {
  const isKy = language === "ky";
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = [
    { id: "all", labelKy: "Бардыгы", labelRu: "Все лоты" },
    { id: "bulls", labelKy: "Букалар", labelRu: "Быки" },
    { id: "cows", labelKy: "Уйлар", labelRu: "Коровы" },
    { id: "sheep", labelKy: "Койлор", labelRu: "Бараны" },
    { id: "horses", labelKy: "Жылкылар", labelRu: "Лошади" },
  ];

  const filteredItems =
    selectedCategory === "all"
      ? livestockList
      : livestockList.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-4">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5DFD5] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[#1E1B18] font-['Cinzel',serif]">
              {isKy ? "Менин малдарым (Сатуудагы лоттор)" : "Мои лоты на продажу"}
            </h2>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
              {filteredItems.length} {isKy ? "баш мал" : "голов"}
            </span>
          </div>
          <p className="text-xs text-[#6B655D]">
            {isKy
              ? "Чарбаңыздагы малдарды башкарыңыз, баасын өзгөртүңүз жана вет-паспортторун көзөмөлдөңүз."
              : "Управляйте лотами скота, проверяйте ветеринарные справки и обновляйте цены."}
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          id="btn-farmer-add-animal"
          className="px-4 py-2.5 rounded-xl bg-[#8B1E1E] hover:bg-[#731717] text-white text-xs font-bold flex items-center gap-2 shadow-md active:scale-95 transition-all flex-shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{isKy ? "Жаңы мал кошуу" : "Добавить скот"}</span>
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat.id
                ? "bg-[#8B1E1E] text-white shadow-xs"
                : "bg-white text-[#6B655D] hover:bg-[#FAF7F2] border border-[#E5DFD5]"
            }`}
          >
            {isKy ? cat.labelKy : cat.labelRu}
          </button>
        ))}
      </div>

      {/* Grid of Livestock Items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-[#E5DFD5] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              {/* Image & Badges */}
              <div className="relative h-40 bg-stone-100 overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.titleKy}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/60 backdrop-blur-xs text-white px-2 py-0.5 rounded-md text-[10px] font-semibold">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>{item.vetCertificateNumber}</span>
                </div>
                <div className="absolute top-2 right-2 bg-emerald-600 text-white px-2 py-0.5 rounded-md text-[10px] font-bold uppercase">
                  {isKy ? "Сатыкта" : "В продаже"}
                </div>
              </div>

              {/* Body details */}
              <div className="p-3.5 space-y-2">
                <h3 className="font-bold text-sm text-[#1E1B18] line-clamp-1">
                  {isKy ? item.titleKy : item.titleRu || item.title}
                </h3>
                <p className="text-xs text-[#6B655D]">
                  {item.breed} • {item.age}
                </p>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 text-xs bg-[#FAF7F2] p-2.5 rounded-xl border border-[#E5DFD5]">
                  <div>
                    <span className="text-[10px] text-[#888177] block">
                      {isKy ? "Тирүү салмак:" : "Живой вес:"}
                    </span>
                    <strong className="text-xs font-bold text-[#1E1B18]">
                      {item.liveWeightKg} кг
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#888177] block">
                      {isKy ? "Таза эт чыгышы:" : "Выход мяса:"}
                    </span>
                    <strong className="text-xs font-bold text-[#8B1E1E]">
                      ~{item.cleanMeatKg} кг
                    </strong>
                  </div>
                </div>

                <div className="text-xs text-[#6B655D] flex items-center gap-1">
                  <span>{isKy ? "Аймак:" : "Регион:"}</span>
                  <strong>{isKy ? item.regionKy : item.regionRu || item.region}</strong>
                </div>
              </div>
            </div>

            {/* Bottom price and view button */}
            <div className="p-3.5 pt-0 flex items-center justify-between border-t border-[#F0EAE1] mt-2">
              <div>
                <span className="text-[10px] text-[#888177] block">
                  {isKy ? "Баасы:" : "Цена:"}
                </span>
                <strong className="text-base font-black text-[#8B1E1E]">
                  {item.priceKgs.toLocaleString()} KGS
                </strong>
              </div>

              <button
                onClick={() => onSelectLivestock(item)}
                className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F0EAE1] border border-[#D5CEC4] text-xs font-bold text-[#1E1B18] flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{isKy ? "Көрүү" : "Просмотр"}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
