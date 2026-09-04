import React, { useState } from "react";
import { Language, Livestock } from "../types";
import { TRANSLATIONS, REGIONS } from "../data/culturalData";
import { X, Plus, Upload, CheckCircle2 } from "lucide-react";

interface AddLivestockModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onLivestockAdded: (item: Livestock) => void;
}

export const AddLivestockModal: React.FC<AddLivestockModalProps> = ({
  isOpen,
  onClose,
  language,
  onLivestockAdded,
}) => {
  const t = TRANSLATIONS[language];

  const [titleKy, setTitleKy] = useState("Ала-Тоо семиз букасы (3 жаш)");
  const [category, setCategory] = useState<"bulls" | "cows" | "sheep" | "horses">("bulls");
  const [breed, setBreed] = useState("Ала-Тоо тукуму");
  const [liveWeightKg, setLiveWeightKg] = useState(195);
  const [priceKgs, setPriceKgs] = useState(145000);
  const [region, setRegion] = useState("Chuy");
  const [location, setLocation] = useState("Чүй облусу, Кант ш.");
  const [vetCertificateNumber, setVetCertificateNumber] = useState("KG-VET-2026-91104");
  const [imageUrl, setImageUrl] = useState(
    "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const cleanMeatKg = Math.round(liveWeightKg * 0.58);
    const newAnimal: Livestock = {
      id: "live-" + Date.now(),
      title: titleKy,
      titleKy,
      category,
      breed,
      liveWeightKg,
      cleanMeatKg,
      priceKgs,
      region,
      regionKy: REGIONS.find((r) => r.id === region)?.nameKy || region,
      location,
      imageUrl,
      verified: true,
      vetCertificateNumber,
      vetInspector: "КР Ветинспекция, Садыков Э.",
      bodyConditionScore: "8.8 / 10",
      healthStatus: "Клиникалык жактан таза, ден соолугу чың",
      age: "3 жаш",
      ustukanCount: category === "horses" ? 24 : category === "bulls" || category === "cows" ? 14 : 12,
      eventSuitability: ["Кыз узатуу", "Чоң той", "Куран окутуу"],
      rating: 4.9,
      reviewCount: 1,
      seller: {
        id: "sel-me",
        name: "Өмүрбек Асанов",
        farmName: "«Ала-Тоо Берекеси» КХ",
        trustScore: 4.9,
        dealsCompleted: 34,
        memberSince: "2024",
        phone: "+996 555 889 900",
        badge: "Топ Фермер",
        isVerifiedSupplier: true,
      },
      vaccines: [
        { name: "Ящур (FMD)", date: "15.01.2026", status: "valid" },
        { name: "Сибирская язва", date: "02.02.2026", status: "valid" },
        { name: "Бруцеллез", date: "18.01.2026", status: "valid" },
      ],
    };

    try {
      const res = await fetch("/api/livestock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAnimal),
      });
      const data = await res.json();
      if (data.success && data.livestock) {
        onLivestockAdded(data.livestock);
      } else {
        onLivestockAdded(newAnimal);
      }
    } catch {
      onLivestockAdded(newAnimal);
    } finally {
      setIsSubmitting(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-xs">
      <div className="relative w-full max-w-lg max-h-[92vh] bg-[#FAF7F2] rounded-3xl shadow-2xl flex flex-col border border-[#8B1E1E]/30 overflow-hidden">
        {/* Header */}
        <div className="bg-[#8B1E1E] text-white p-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base font-['Cinzel',serif]">
              Жаңы мал кошуу (Сатуучу)
            </h3>
            <p className="text-[11px] text-white/80">
              Ветеринардык тастыктамасы бар малды базарга жайгаштыруу
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-[#4A453E] mb-1">Аталышы</label>
            <input
              type="text"
              value={titleKy}
              onChange={(e) => setTitleKy(e.target.value)}
              required
              className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-[#4A453E] mb-1">Түрү</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs"
              >
                <option value="bulls">Бука</option>
                <option value="cows">Уй</option>
                <option value="sheep">Кой / Кочкор</option>
                <option value="horses">Жылкы</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#4A453E] mb-1">Тукуму</label>
              <input
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-[#4A453E] mb-1">
                Тирүүлөй салмак (кг)
              </label>
              <input
                type="number"
                value={liveWeightKg}
                onChange={(e) => setLiveWeightKg(Number(e.target.value))}
                className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#4A453E] mb-1">
                Баасы (KGS)
              </label>
              <input
                type="number"
                value={priceKgs}
                onChange={(e) => setPriceKgs(Number(e.target.value))}
                className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs font-bold text-[#8B1E1E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-[#4A453E] mb-1">Аймак</label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs"
              >
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nameKy}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#4A453E] mb-1">Так дареги</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#4A453E] mb-1">
              КР Вет-паспорт / Тастыктама номери
            </label>
            <input
              type="text"
              value={vetCertificateNumber}
              onChange={(e) => setVetCertificateNumber(e.target.value)}
              className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs font-mono uppercase"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#4A453E] mb-1">Сүрөт URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-[#8B1E1E] hover:bg-[#781717] text-white font-bold text-xs shadow-md mt-2"
          >
            {isSubmitting ? "Сакталууда..." : "Базарга жарыялоо"}
          </button>
        </form>
      </div>
    </div>
  );
};
