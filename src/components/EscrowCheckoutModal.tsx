import React, { useState } from "react";
import { Livestock, Language, OrderItem } from "../types";
import { TRANSLATIONS, EVENT_TYPES } from "../data/culturalData";
import {
  X,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Calendar,
  Phone,
  User,
  MapPin,
  Sparkles,
  Lock,
} from "lucide-react";

interface EscrowCheckoutModalProps {
  livestock: Livestock | null;
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onOrderCompleted: (order: OrderItem) => void;
}

export const EscrowCheckoutModal: React.FC<EscrowCheckoutModalProps> = ({
  livestock,
  isOpen,
  onClose,
  language,
  onOrderCompleted,
}) => {
  const t = TRANSLATIONS[language];

  const [buyerName, setBuyerName] = useState("Айдана Өмүрова");
  const [buyerPhone, setBuyerPhone] = useState("+996 700 123 456");
  const [deliveryType, setDeliveryType] = useState<"halal_slaughter" | "live_transport">(
    "halal_slaughter"
  );
  const [deliveryAddress, setDeliveryAddress] = useState("Бишкек шаары, Асанбай кичирайону");
  const [eventDate, setEventDate] = useState("2026-03-28");
  const [selectedEventType, setSelectedEventType] = useState("Кыз узатуу");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<OrderItem | null>(null);

  if (!isOpen || !livestock) return null;

  const deliveryFee = deliveryType === "halal_slaughter" ? 5000 : 3000;
  const totalAmount = livestock.priceKgs + deliveryFee;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          livestockId: livestock.id,
          buyerName,
          buyerPhone,
          eventDate,
          eventType: selectedEventType,
          deliveryType:
            deliveryType === "halal_slaughter"
              ? "Жиликтеп таза эт кылып жеткирүү (Halal касапкана)"
              : "Тирүүлөй жеткирүү (GPS көзөмөлү менен)",
          deliveryAddress,
        }),
      });
      const data = await res.json();
      if (data.success && data.order) {
        setCompletedOrder(data.order);
        onOrderCompleted(data.order);
      }
    } catch (err) {
      console.error("Order error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[92vh] bg-[#FAF7F2] rounded-3xl shadow-2xl flex flex-col border border-[#8B1E1E]/30 overflow-hidden">
        {/* Header */}
        <div className="bg-[#8B1E1E] text-[#FAF7F2] p-4 flex items-center justify-between border-b border-[#731717]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#F59E0B]" />
            <div>
              <h3 className="font-bold text-base font-['Cinzel',serif]">
                {language === "ky" ? "Коопсуз сатып алуу (Escrow)" : "Безопасная сделка (Escrow)"}
              </h3>
              <p className="text-[11px] text-[#FAF7F2]/80">
                {language === "ky"
                  ? "Каражат сиз малды текшерип алганга чейин коопсуз эсепте сакталат"
                  : "Деньги удерживаются банком-гарантом до приемки скота"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FAF7F2] text-xs text-[#1E1B18]">
          {completedOrder ? (
            /* Order Success View */
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  {language === "ky" ? "Буйрутма кабыл алынды!" : "Заказ успешно оформлен!"}
                </span>
                <h3 className="text-lg font-bold text-[#1E1B18] mt-2 font-mono">
                  № {completedOrder.id}
                </h3>
                <p className="text-xs text-[#6B655D] max-w-sm mx-auto mt-1">
                  {language === "ky" ? (
                    <>
                      Акча каражаты (<strong>{completedOrder.totalAmount.toLocaleString()} KGS</strong>) эскроу кепилдик эсебинде бекитилди. Фермер даярдоону баштады.
                    </>
                  ) : (
                    <>
                      Средства (<strong>{completedOrder.totalAmount.toLocaleString()} KGS</strong>) зарезервированы на безопасном эскроу-счете. Фермер приступил к подготовке.
                    </>
                  )}
                </p>
              </div>

              <div className="p-3 bg-white rounded-2xl border border-[#E5DFD5] text-left space-y-1.5 text-xs">
                <div className="flex justify-between py-1 border-b border-[#F0EAE1]">
                  <span className="text-[#888177]">{language === "ky" ? "Мал:" : "Скот:"}</span>
                  <strong>{completedOrder.livestockTitle}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-[#F0EAE1]">
                  <span className="text-[#888177]">{language === "ky" ? "Жеткирүү түрү:" : "Доставка:"}</span>
                  <strong className="text-right">{completedOrder.deliveryType}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-[#F0EAE1]">
                  <span className="text-[#888177]">{language === "ky" ? "Дарек:" : "Адрес:"}</span>
                  <strong>{completedOrder.deliveryAddress}</strong>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#888177]">{language === "ky" ? "Салтанат күнү:" : "Дата торжества:"}</span>
                  <strong className="text-[#8B1E1E]">{completedOrder.eventDate}</strong>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-[#8B1E1E] hover:bg-[#781717] text-white font-bold text-sm shadow-md"
              >
                {language === "ky" ? "Буйрутмаларга өтүү" : "Перейти к заказам"}
              </button>
            </div>
          ) : (
            /* Order Form */
            <form onSubmit={handleSubmitOrder} className="space-y-3.5">
              {/* Livestock Summary Card */}
              <div className="p-3 bg-white rounded-2xl border border-[#E5DFD5] flex items-center gap-3">
                <img
                  src={livestock.imageUrl}
                  alt={livestock.title}
                  className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-[#1E1B18] truncate">
                    {language === "ky" ? livestock.titleKy : (livestock.titleRu || livestock.title)}
                  </h4>
                  <p className="text-[11px] text-[#6B655D]">
                    {livestock.liveWeightKg} кг • ~{livestock.cleanMeatKg} кг {language === "ky" ? "таза эт" : "чистого мяса"} • {livestock.ustukanCount} {language === "ky" ? "устукан" : "устуканов"}
                  </p>
                  <p className="text-xs font-bold text-[#8B1E1E] mt-0.5">
                    {livestock.priceKgs.toLocaleString()} KGS
                  </p>
                </div>
              </div>

              {/* Delivery Logistics Selection */}
              <div className="space-y-1.5">
                <label className="font-bold text-xs text-[#1E1B18] block">
                  {language === "ky" ? "Логистика жана союш кызматы:" : "Логистика и подготовка мяса:"}
                </label>
                <div className="grid grid-cols-1 gap-2">
                  <label
                    className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-all ${
                      deliveryType === "halal_slaughter"
                        ? "bg-white border-[#8B1E1E] ring-1 ring-[#8B1E1E]/30"
                        : "bg-white/60 border-[#D5CEC2] hover:bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryType"
                      checked={deliveryType === "halal_slaughter"}
                      onChange={() => setDeliveryType("halal_slaughter")}
                      className="mt-0.5 accent-[#8B1E1E]"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-xs text-[#1E1B18]">
                          {language === "ky"
                            ? "Адал касапканада союп, жиликтеп устукан кылып жеткирүү"
                            : "Халяльный убой, разруб по устуканам и доставка"}
                        </strong>
                        <span className="text-[11px] font-bold text-[#8B1E1E]">+5 000 сом</span>
                      </div>
                      <p className="text-[11px] text-[#6B655D] mt-0.5">
                        {language === "ky"
                          ? "Сертификатталган муздак рефрижератор менен табак-табак таза сакталып келет."
                          : "Доставка в рефрижераторе с полным сохранением свежести и формированием табаков."}
                      </p>
                    </div>
                  </label>

                  <label
                    className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-all ${
                      deliveryType === "live_transport"
                        ? "bg-white border-[#8B1E1E] ring-1 ring-[#8B1E1E]/30"
                        : "bg-white/60 border-[#D5CEC2] hover:bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryType"
                      checked={deliveryType === "live_transport"}
                      onChange={() => setDeliveryType("live_transport")}
                      className="mt-0.5 accent-[#8B1E1E]"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-xs text-[#1E1B18]">
                          {language === "ky"
                            ? "Жайыттан түз тирүүлөй жеткирүү"
                            : "Прямая доставка скота живым весом"}
                        </strong>
                        <span className="text-[11px] font-bold text-[#8B1E1E]">+3 000 сом</span>
                      </div>
                      <p className="text-[11px] text-[#6B655D] mt-0.5">
                        {language === "ky"
                          ? "Мал ташуучу атайын унаа жана онлайн GPS трекинг менен дарбазаңызга чейин."
                          : "Специализированный скотовоз с GPS-трекингом прямо до вашего двора."}
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Event Date & Type */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#4A453E] mb-1">
                    {language === "ky" ? "Салтанат күнү" : "Дата мероприятия"}
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full bg-white border border-[#D5CEC2] rounded-xl px-2.5 py-2 text-xs text-[#1E1B18]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#4A453E] mb-1">
                    {language === "ky" ? "Иш-чаранын түрү" : "Тип мероприятия"}
                  </label>
                  <select
                    value={selectedEventType}
                    onChange={(e) => setSelectedEventType(e.target.value)}
                    className="w-full bg-white border border-[#D5CEC2] rounded-xl px-2 py-2 text-xs text-[#1E1B18]"
                  >
                    <option value="Кыз узатуу">{language === "ky" ? "Кыз узатуу" : "Кыз узатуу (Проводы невесты)"}</option>
                    <option value="Чоң той">{language === "ky" ? "Чоң той / Свадьба" : "Чоң той (Свадьба)"}</option>
                    <option value="Куран окутуу">{language === "ky" ? "Куран окутуу / Аш" : "Куран окутуу (Поминки/Аш)"}</option>
                    <option value="Сүннөт той">{language === "ky" ? "Сүннөт той" : "Суннот той"}</option>
                    <option value="Бешик той">{language === "ky" ? "Бешик той" : "Бешик той"}</option>
                  </select>
                </div>
              </div>

              {/* Buyer Contacts */}
              <div className="space-y-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#4A453E] mb-1">
                    {language === "ky" ? "Аты-жөнүңүз" : "Ваше ФИО"}
                  </label>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs text-[#1E1B18]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#4A453E] mb-1">
                    {language === "ky" ? "Телефон номериңиз" : "Номер телефона"}
                  </label>
                  <input
                    type="tel"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs text-[#1E1B18]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#4A453E] mb-1">
                    {language === "ky" ? "Жеткирүү дареги (Кыргызстан боюнча)" : "Адрес доставки (по Кыргызстану)"}
                  </label>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder={language === "ky" ? "Бишкек ш., көчө, үй" : "г. Бишкек, улица, дом"}
                    className="w-full bg-white border border-[#D5CEC2] rounded-xl px-3 py-2 text-xs text-[#1E1B18]"
                  />
                </div>
              </div>

              {/* Escrow Guarantee Note */}
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] flex items-start gap-2">
                <Lock className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                <p>
                  <strong>{language === "ky" ? "Коопсуз кепилдик (Escrow):" : "Безопасная сделка (Escrow):"}</strong>{" "}
                  {language === "ky"
                    ? "Каражатыңыз атайын эсепте сакталат. Сиз малды кабыл алып, ветеринардык тастыктамасын текшергенден кийин гана фермерге төлөнөт."
                    : "Ваши средства замораживаются на гарантийном счете. Фермер получит выплату только после того, как вы примете скот и сверите вет-паспорт."}
                </p>
              </div>

              {/* Price Calculation Total */}
              <div className="p-3 bg-white rounded-xl border border-[#E5DFD5] space-y-1">
                <div className="flex justify-between text-[#6B655D]">
                  <span>{language === "ky" ? "Малдын баасы:" : "Стоимость скота:"}</span>
                  <span>{livestock.priceKgs.toLocaleString()} KGS</span>
                </div>
                <div className="flex justify-between text-[#6B655D]">
                  <span>{language === "ky" ? "Жеткирүү жана союш кызматы:" : "Доставка и убой:"}</span>
                  <span>{deliveryFee.toLocaleString()} KGS</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-[#1E1B18] pt-1 border-t border-[#F0EAE1]">
                  <span>{language === "ky" ? "Жалпы сумма:" : "Итого к оплате:"}</span>
                  <span className="text-base text-[#8B1E1E]">
                    {totalAmount.toLocaleString()} KGS
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                id="btn-confirm-escrow-order"
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-[#8B1E1E] hover:bg-[#781717] disabled:opacity-50 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                {isSubmitting ? (
                  <span className="animate-spin">⚪</span>
                ) : (
                  <Lock className="w-4 h-4 text-[#F59E0B]" />
                )}
                <span>
                  {isSubmitting
                    ? (language === "ky" ? "Эскроу эсепке туташууда..." : "Подключение к эскроу-счету...")
                    : (language === "ky" ? `Коопсуз төлөө (${totalAmount.toLocaleString()} KGS)` : `Оплатить через эскроу (${totalAmount.toLocaleString()} KGS)`)}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
