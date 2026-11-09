import React, { useState } from "react";
import { Livestock, Language, UserProfile } from "../types";
import { PhotoPlaceholder, getLivestockImage } from "./BrandAssets";
import { Plus, Eye, Check } from "lucide-react";

interface FarmerLivestockManagerProps {
  livestockList: Livestock[];
  language: Language;
  onOpenAddModal: () => void;
  onSelectLivestock: (item: Livestock) => void;
  userProfile?: UserProfile;
}

export const FarmerLivestockManager: React.FC<FarmerLivestockManagerProps> = ({
  livestockList,
  onOpenAddModal,
  onSelectLivestock,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = [
    { id: "all", labelRu: "Все лоты" },
    { id: "horses", labelRu: "Лошади" },
    { id: "bulls", labelRu: "КРС" },
    { id: "sheep", labelRu: "Овцы" },
    { id: "goats", labelRu: "Козы" },
  ];

  const filteredItems =
    selectedCategory === "all"
      ? livestockList
      : livestockList.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h2 className="text-xl font-extrabold text-[#280e12]">Мои лоты</h2>
          <p className="text-xs text-[#91653d]">
            {filteredItems.length} активных лота
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          id="btn-farmer-add-animal"
          type="button"
          className="px-4 py-2.5 rounded-2xl bg-[#661a21] hover:bg-[#280e12] text-[#fff5e4] text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Добавить лот</span>
        </button>
      </div>

      {/* Category Filter Pills (Wrapping without horizontal scrollbar) */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              selectedCategory === cat.id
                ? "bg-[#661a21] text-[#fff5e4]"
                : "bg-[#f5e6e0] text-[#280e12] hover:bg-[#edd8d0]"
            }`}
          >
            {cat.labelRu}
          </button>
        ))}
      </div>

      {/* Lots Grid with Pure Dashed PhotoPlaceholders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            onClick={() => onSelectLivestock(item)}
            className="bg-white rounded-[24px] overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <PhotoPlaceholder
                src={getLivestockImage(
                  item.titleRu || item.title || item.category,
                  item.imageUrl
                )}
                alt={item.titleRu || item.title}
                scrim
                rounded="rounded-none"
                className="w-full h-40 p-3 flex items-start justify-between"
              >
                {item.verified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#fff5e4]/95 text-[#280e12] text-[10px] font-bold">
                    <Check className="w-3 h-3 text-[#661a21]" />
                    <span>Проверено Torqu</span>
                  </span>
                )}
              </PhotoPlaceholder>

              <div className="p-4 space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-bold text-sm text-[#280e12]">
                    {item.titleRu || item.title}
                  </h3>
                  <strong className="text-sm font-extrabold text-[#661a21] tabular-nums">
                    {item.priceKgs.toLocaleString("ru-RU")} с
                  </strong>
                </div>
                <p className="text-xs text-[#91653d]">
                  {item.breed} · {item.liveWeightKg} кг · {item.age}
                </p>
              </div>
            </div>

            <div className="px-4 pb-3.5 pt-2 flex items-center justify-between text-xs">
              <span className="text-[#91653d] font-mono">
                {item.reportNumber || "№ 1042"}
              </span>
              <span className="font-bold text-[#661a21] flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                <span>Карточка</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
