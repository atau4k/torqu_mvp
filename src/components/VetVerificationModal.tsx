import React, { useState } from "react";
import { Language, VetCertificateData } from "../types";
import { TRANSLATIONS } from "../data/culturalData";
import {
  ShieldCheck,
  Search,
  X,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  FileText,
  Calendar,
  UserCheck,
} from "lucide-react";
import { KyrgyzOrnament } from "./KyrgyzOrnament";

interface VetVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  initialCertNumber?: string;
}

export const VetVerificationModal: React.FC<VetVerificationModalProps> = ({
  isOpen,
  onClose,
  language,
  initialCertNumber = "KG-VET-2026-88412",
}) => {
  const t = TRANSLATIONS[language];
  const [certNumber, setCertNumber] = useState(initialCertNumber);
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<VetCertificateData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleVerify = async (queryNum?: string) => {
    const num = (queryNum || certNumber).trim();
    if (!num) return;

    setIsVerifying(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const res = await fetch("/api/verify-certificate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ certificateNumber: num }),
      });
      const data = await res.json();
      if (data.success && data.found) {
        setResult(data.certificate);
      } else {
        setErrorMsg(data.message || "Бул номер боюнча сертификат табылган жок.");
      }
    } catch (err) {
      console.error("Verification error:", err);
      setErrorMsg("Текшерүү кызматына байланышуу мүмкүн болбоду.");
    } finally {
      setIsVerifying(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[90vh] bg-[#FAF7F2] rounded-3xl shadow-2xl flex flex-col border border-[#8B1E1E]/30 overflow-hidden">
        {/* Header */}
        <div className="bg-[#8B1E1E] text-[#FAF7F2] p-4 flex items-center justify-between border-b border-[#731717]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#FAF7F2] flex items-center justify-center p-1">
              <ShieldCheck className="w-6 h-6 text-[#8B1E1E]" />
            </div>
            <div>
              <h3 className="font-bold text-base tracking-wide font-['Cinzel',serif]">
                {t.verifyCertTitle}
              </h3>
              <p className="text-[11px] text-[#FAF7F2]/80">
                {language === "ky"
                  ? "КР Айыл чарба министрлигинин Ветеринардык кызматынын реестри"
                  : "Реестр Ветеринарной службы Минсельхоза КР"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input & Search Section */}
        <div className="p-4 bg-[#FAF7F2] space-y-3 border-b border-[#E5DFD5]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerify();
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <input
                id="input-verify-cert-number"
                type="text"
                value={certNumber}
                onChange={(e) => setCertNumber(e.target.value)}
                placeholder={t.verifyCertPlaceholder}
                className="w-full bg-white border border-[#D5CEC2] rounded-xl pl-3.5 pr-8 py-2.5 text-xs sm:text-sm font-mono text-[#1E1B18] uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/30 shadow-xs"
              />
              {certNumber && (
                <button
                  type="button"
                  onClick={() => setCertNumber("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#888177] hover:text-[#1E1B18]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              id="btn-submit-verify-cert"
              type="submit"
              disabled={isVerifying}
              className="px-4 py-2.5 rounded-xl bg-[#8B1E1E] hover:bg-[#781717] disabled:opacity-50 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all"
            >
              {isVerifying ? (
                <span className="animate-spin">⚪</span>
              ) : (
                <Search className="w-3.5 h-3.5" />
              )}
              <span>{t.verifyBtn}</span>
            </button>
          </form>

          {/* Sample quick test tags */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] text-[#6B655D] pt-1">
            <span className="flex-shrink-0">
              {language === "ky" ? "Сыноо номерлери:" : "Тестовые номера:"}
            </span>
            <button
              type="button"
              onClick={() => {
                setCertNumber("KG-VET-2026-88412");
                handleVerify("KG-VET-2026-88412");
              }}
              className="px-2 py-0.5 bg-white border border-[#D5CEC2] rounded font-mono text-[10px] hover:border-[#8B1E1E]"
            >
              KG-VET-2026-88412 ({language === "ky" ? "Бука" : "Бык"})
            </button>
            <button
              type="button"
              onClick={() => {
                setCertNumber("KG-VET-2026-99214");
                handleVerify("KG-VET-2026-99214");
              }}
              className="px-2 py-0.5 bg-white border border-[#D5CEC2] rounded font-mono text-[10px] hover:border-[#8B1E1E]"
            >
              KG-VET-2026-99214 ({language === "ky" ? "Кочкор" : "Баран"})
            </button>
          </div>
        </div>

        {/* Verification Result Display */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF7F2]">
          {errorMsg && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-amber-900 text-xs">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">
                  {language === "ky" ? "Тастыктама табылган жок" : "Сертификат не найден"}
                </strong>
                <p>{errorMsg}</p>
              </div>
            </div>
          )}

          {result && (
            <div className="bg-white rounded-2xl border-2 border-emerald-600/30 p-4 shadow-md space-y-3.5 relative overflow-hidden">
              {/* Background watermark seal */}
              <div className="absolute right-2 top-2 opacity-10 pointer-events-none">
                <KyrgyzOrnament variant="seal" color="#16A34A" className="w-32 h-32" />
              </div>

              {/* Status banner */}
              <div className="flex items-center justify-between border-b border-[#E5DFD5] pb-2.5">
                <div>
                  <span className="text-[10px] text-[#888177] block font-mono">
                    {language === "ky" ? "МАМЛЕКЕТТИК ТАСТЫКТАМА" : "ГОСУДАРСТВЕННЫЙ СЕРТИФИКАТ"}
                  </span>
                  <span className="font-mono font-bold text-sm text-[#8B1E1E]">
                    {result.certificateNumber}
                  </span>
                </div>
                <div className="flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold shadow-xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{result.status}</span>
                </div>
              </div>

              {/* Registry authority */}
              <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DFD5] text-[11px] text-[#4A453E] space-y-0.5">
                <p>
                  <strong>{language === "ky" ? "Реестр:" : "Реестр:"}</strong> {result.stateRegistry}
                </p>
                <p>
                  <strong>{language === "ky" ? "Мөөнөтү:" : "Срок действия:"}</strong> {result.issueDate} — {result.expirationDate}
                </p>
                <p>
                  <strong>{language === "ky" ? "Ветеринар:" : "Вет-инспектор:"}</strong> {result.inspector}
                </p>
              </div>

              {/* Animal data */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 bg-[#FAF7F2] rounded-lg">
                  <span className="text-[10px] text-[#888177] block">{language === "ky" ? "Аталышы:" : "Наименование:"}</span>
                  <strong className="text-[#1E1B18]">{result.animalName}</strong>
                </div>
                <div className="p-2 bg-[#FAF7F2] rounded-lg">
                  <span className="text-[10px] text-[#888177] block">{language === "ky" ? "Тукуму:" : "Порода:"}</span>
                  <strong className="text-[#1E1B18]">{result.breed}</strong>
                </div>
                <div className="p-2 bg-[#FAF7F2] rounded-lg">
                  <span className="text-[10px] text-[#888177] block">{language === "ky" ? "Тирүүлөй салмак:" : "Живой вес:"}</span>
                  <strong className="text-[#1E1B18]">{result.weightKg} кг</strong>
                </div>
                <div className="p-2 bg-[#FAF7F2] rounded-lg">
                  <span className="text-[10px] text-[#888177] block">{language === "ky" ? "Устуканга төп келиши:" : "Соответствие устуканам:"}</span>
                  <strong className="text-emerald-700">{result.ustukanSuitability}</strong>
                </div>
              </div>

              {/* Vaccines checklist */}
              <div className="border-t border-[#F0EAE1] pt-2.5 space-y-1.5">
                <span className="text-[11px] font-bold text-[#1E1B18] block">
                  {language === "ky"
                    ? "Текшерилген вакциналар жана эпидемиологиялык корутунду:"
                    : "Вакцинация и эпидемиологический контроль:"}
                </span>
                {result.vaccines.map((v, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-[11px] py-0.5 text-[#4A453E]"
                  >
                    <span>{v.name}</span>
                    <span className="text-emerald-700 font-semibold font-mono flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      {language === "ky" ? `Таза (${v.date})` : `Норма (${v.date})`}
                    </span>
                  </div>
                ))}
              </div>

              {/* Quarantine & Farm */}
              <div className="p-2.5 bg-emerald-50/60 rounded-xl border border-emerald-200/80 text-[11px] text-emerald-900">
                <p>
                  <strong>{language === "ky" ? "Санитардык коопсуздук:" : "Санитарная безопасность:"}</strong> {result.sanitaryStatus}
                </p>
                <p className="mt-0.5">
                  <strong>{language === "ky" ? "Аймак:" : "Регион:"}</strong> {result.region}, {result.location}
                </p>
              </div>
            </div>
          )}

          {!result && !errorMsg && (
            <div className="text-center py-8 text-[#888177] space-y-2">
              <QrCode className="w-12 h-12 mx-auto text-[#8B1E1E]/40" />
              <p className="text-xs max-w-xs mx-auto">
                {language === "ky"
                  ? "Малдын кулагындагы биркадагы же санариптик паспортундагы номерди киргизиңиз."
                  : "Введите номер с ушной бирки или электронного вет-паспорта животного."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
