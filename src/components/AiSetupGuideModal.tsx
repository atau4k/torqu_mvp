import React, { useState } from "react";
import { Language } from "../types";
import {
  X,
  Key,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check,
  HelpCircle,
  Settings,
  Sparkles,
  Layers,
  ArrowRight,
} from "lucide-react";

interface AiSetupGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onStatusUpdated?: () => void;
}

export const AiSetupGuideModal: React.FC<AiSetupGuideModalProps> = ({
  isOpen,
  onClose,
  language,
  onStatusUpdated,
}) => {
  const isKy = language === "ky";
  const [copiedVar, setCopiedVar] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    status: string;
    message: string;
    details?: string;
    keyPrefix?: string;
  } | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedVar(true);
    setTimeout(() => setCopiedVar(false), 2000);
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/ai-status");
      const data = await res.json();
      if (data.status === "active") {
        const providerName = data.activeProvider === "groq" ? "Groq (Llama 3.3)" : data.activeProvider === "openrouter" ? "OpenRouter" : data.activeProvider === "openai" ? "OpenAI" : "Google Gemini";
        setTestResult({
          status: "success",
          message: isKy
            ? `Ийгиликтүү! ${providerName} (${data.model}) жандуу туташты.`
            : `Успешно! ${providerName} (${data.model}) активен и готов к работе.`,
        });
        if (onStatusUpdated) onStatusUpdated();
      } else {
        const errorTitle =
          data.errorType === "GROQ_AUTH_ERROR"
            ? (isKy ? "⚠️ Groq API: Ачкыч катасы (401 Invalid Key)" : "⚠️ Groq API: Ключ не прошел проверку (401)")
            : data.errorType === "AUTHENTICATION_ERROR"
            ? (isKy ? "⚠️ Gemini API: 401 Авторизация катасы (UNAUTHENTICATED)" : "⚠️ Gemini API: Ошибка 401 (UNAUTHENTICATED)")
            : (isKy ? "⚠️ AI провайдер табылган жок" : "⚠️ AI-ключ не найден в переменных сервера");

        setTestResult({
          status: "error",
          message: errorTitle,
          details:
            data.details ||
            data.resolutionGuide ||
            (isKy
              ? "GROQ_API_KEY же GEMINI_API_KEY ачкычын коюңуз же чатка түз жөнөтүңүз."
              : "Задайте GROQ_API_KEY или просто отправьте ключ gsk_... прямо в чат."),
          keyPrefix: data.keyPrefix,
        });
      }
      if (onStatusUpdated) onStatusUpdated();
    } catch (err: any) {
      setTestResult({
        status: "error",
        message: isKy ? "Серверге суроо жөнөтүүдө ката болду" : "Ошибка запроса к серверу",
        details: err?.message || String(err),
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#E5DFD5] flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="bg-[#8B1E1E] text-white px-5 py-4 flex items-center justify-between border-b border-[#731717] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg font-['Cinzel',serif] tracking-wide leading-tight">
                {isKy
                  ? "Google Gemini AI туташтыруу колдонмосу"
                  : "Инструкция: подключение Google Gemini AI"}
              </h2>
              <p className="text-xs text-white/80">
                {isKy
                  ? "Чатботту жандуу нейротармакка кошуу жана 401 катасын оңдоо"
                  : "Как активировать живые ответы нейросети вместо скриптов"}
              </p>
            </div>
          </div>
          <button
            id="btn-close-ai-guide"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-stone-800 text-sm">
          {/* Current Problem Explanation */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-amber-900 text-sm">
                {isKy
                  ? "Эмне үчүн чатбот бир эле даяр жоопторду (скрипт) берип жатат?"
                  : "Почему бот отвечает по заготовленному скрипту?"}
              </h4>
              <p className="text-xs text-amber-900/90 leading-relaxed">
                {isKy
                  ? "Серверде коюлган GEMINI_API_KEY ачкычы Google Generative Language серверине суроо бергенде '401 UNAUTHENTICATED (ACCESS_TOKEN_TYPE_UNSUPPORTED)' катасын кайтарууда. Колдонмо ишин токтотпошу үчүн, система автоматтык түрдө локалдык салттык билим базасына (кыргыз устукан эрежелери, мал сортоо) өтүп жооп берүүдө."
                  : "Текущий ключ GEMINI_API_KEY при обращении к Google возвращает ошибку '401 UNAUTHENTICATED: ACCESS_TOKEN_TYPE_UNSUPPORTED'. Это значит, что Google Generative Language API не авторизовал этот ключ. Чтобы приложение не ломалось, бот автоматически переключился на резервную локальную базу знаний."}
              </p>
            </div>
          </div>

          {/* Step 1 */}
          <div className="bg-white rounded-xl p-4 border border-stone-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2 font-bold text-stone-900 text-sm border-b border-stone-100 pb-2">
              <span className="w-6 h-6 rounded-full bg-[#8B1E1E] text-white flex items-center justify-center text-xs font-bold shrink-0">
                1
              </span>
              <span>
                {isKy
                  ? "Generative Language API'ны күйгүзүү же ачкыч алуу"
                  : "Включение Generative Language API или создание ключа"}
              </span>
            </div>

            {/* Sub-option A: Enable API directly in Cloud Console (solves current 401 without new project) */}
            <div className="p-3 bg-emerald-50/70 rounded-lg border border-emerald-200 text-xs space-y-2">
              <div className="font-bold text-emerald-950 flex items-center gap-1.5">
                <span className="bg-emerald-600 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px]">✓</span>
                <span>
                  {isKy
                    ? "Эң оңой жол (эгер 'in new project' жок болсо): API'ны күйгүзүү"
                    : "Самый быстрый способ (если нет пункта «in new project»):"}
                </span>
              </div>
              <p className="text-emerald-900 leading-relaxed">
                {isKy
                  ? "Ката 401 учурдагы долбоордо 'Generative Language API' өчүк болгондуктан чыгат. Төмөнкү шилтеме аркылуу кирип, бир баскыч менен күйгүзсөңүз, азыркы ачкычыңыз дароо иштеп баштайт:"
                  : "Ошибка 401 возникает из-за того, что в выбранном Google Cloud проекте выключен сервис 'Generative Language API'. Достаточно включить его по прямой ссылке, и ваш текущий ключ сразу заработает:"}
              </p>
              <div className="pt-1">
                <a
                  href="https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs transition-colors shadow-xs"
                >
                  <span>
                    {isKy
                      ? "1. Generative Language API баракчасын ачуу"
                      : "1. Открыть Generative Language API в Google Cloud"}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <p className="text-[11px] text-emerald-800">
                {isKy
                  ? "2. Ачылган баракчада жогору жактагы долбооруңузду тандап, көк «ENABLE» (Күйгүзүү) баскычын басыңыз."
                  : "2. На открывшейся странице проверьте проект сверху и нажмите синюю кнопку «ENABLE» (Включить)."}
              </p>
            </div>

            {/* Sub-option B: If creating key via AI Studio */}
            <div className="p-3 bg-stone-50 rounded-lg border border-stone-200 text-xs space-y-2">
              <div className="font-bold text-stone-900">
                {isKy
                  ? "Эгер Google AI Studio аркылуу жаңы ачкыч алсаңыз:"
                  : "Если создаете ключ через Google AI Studio:"}
              </div>
              <ol className="list-decimal list-inside text-stone-700 space-y-1.5 pl-0.5">
                <li>
                  {isKy ? "Өтүңүз: " : "Перейдите на страницу: "}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#8B1E1E] underline inline-flex items-center gap-1 hover:text-[#A02828]"
                  >
                    aistudio.google.com/app/apikey
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
                <li>
                  {isKy ? (
                    <>Көк түстөгү <b>«Create API key»</b> баскычын басыңыз.</>
                  ) : (
                    <>Нажмите <b>«Create API key»</b>.</>
                  )}
                </li>
                <li>
                  {isKy ? (
                    <>
                      Тизмеден долбоорду тандаңыз. Эгер жаңы долбоор керек болсо, адегенде{" "}
                      <a
                        href="https://console.cloud.google.com/projectcreate"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#8B1E1E] underline"
                      >
                        Cloud Console'до долбоор түзүңүз
                      </a>
                      , андан кийин аны бул жерден тандаңыз.
                    </>
                  ) : (
                    <>
                      В окне выберите любой доступный проект. Если проектов нет или они заблокированы,{" "}
                      <a
                        href="https://console.cloud.google.com/projectcreate"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#8B1E1E] underline font-medium"
                      >
                        создайте новый проект в Google Cloud
                      </a>{" "}
                      (введите имя, например «Gemini-Project»), а затем выберите его в AI Studio.
                    </>
                  )}
                </li>
                <li>
                  {isKy
                    ? "Пайда болгон ачкычты көчүрүп алыңыз."
                    : "Скопируйте сгенерированный ключ."}
                </li>
              </ol>
            </div>
            {/* Sub-option C: Groq 100% Free Alternative (No Credit Card) */}
            <div className="p-3.5 bg-blue-50/80 rounded-lg border border-blue-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="font-bold text-blue-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>
                    {isKy
                      ? "100% бекер альтернатива: Groq (Llama 3.3 70B)"
                      : "100% бесплатная альтернатива: Groq (Llama 3.3 70B)"}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white">
                  {isKy ? "Карта талап кылынбайт" : "Без карты"}
                </span>
              </div>
              <p className="text-blue-900 leading-relaxed">
                {isKy
                  ? "Эгер Google Cloud татаал көрүнсө, Groq кызматынан 30 секундда бекер ачкыч алсаңыз болот. Ал Llama 3.3 70B моделин иштетет жана кыргыз, орус тилдеринде өтө тез жооп берет:"
                  : "Если Google Cloud кажется неудобным, сервис Groq дает 100% бесплатный ключ без привязки банковской карты за 30 секунд. Он использует передовую модель Llama 3.3 70B (отлично знает кыргызский и русский языки и отвечает молниеносно):"}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href="https://console.groq.com/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs transition-colors shadow-xs"
                >
                  <span>
                    {isKy ? "Groq'тон ачкыч алуу (console.groq.com)" : "Получить ключ в Groq (console.groq.com)"}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <p className="text-[11px] text-blue-800">
                {isKy
                  ? "Киргенден кийин «Create API Key» басып, ачкычты көчүрүп алып, төмөнкү GROQ_API_KEY өзгөрмөсүнө коюңуз."
                  : "Войдите через Google, нажмите «Create API Key», скопируйте ключ и укажите его как GROQ_API_KEY."}
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-xl p-4 border border-stone-200 shadow-sm space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-stone-900 text-sm border-b border-stone-100 pb-2">
              <span className="w-6 h-6 rounded-full bg-[#8B1E1E] text-white flex items-center justify-center text-xs font-bold shrink-0">
                2
              </span>
              <span>
                {isKy
                  ? "Ачкычты долбоордун параметрлерине (Secrets / Env) кошуу"
                  : "Укажите ключ в переменных окружения проекта"}
              </span>
            </div>

            {/* Variable options */}
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2.5 bg-stone-50 rounded-lg border border-stone-200 text-xs font-mono">
                <div>
                  <span className="text-stone-500">{isKy ? "Google үчүн:" : "Для Google Gemini:"} </span>
                  <span className="font-bold text-[#8B1E1E]">GEMINI_API_KEY</span>
                </div>
                <button
                  onClick={() => copyToClipboard("GEMINI_API_KEY")}
                  className="px-2 py-1 rounded bg-white hover:bg-stone-100 border border-stone-300 flex items-center gap-1 font-sans text-[11px] text-stone-700"
                >
                  <Copy className="w-3 h-3" />
                  <span>{isKy ? "Көчүрүү" : "Копировать"}</span>
                </button>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-blue-50/50 rounded-lg border border-blue-200 text-xs font-mono">
                <div>
                  <span className="text-stone-500">{isKy ? "Groq (Бекер) үчүн:" : "Для Groq (Бесплатно):"} </span>
                  <span className="font-bold text-blue-700">GROQ_API_KEY</span>
                </div>
                <button
                  onClick={() => copyToClipboard("GROQ_API_KEY")}
                  className="px-2 py-1 rounded bg-white hover:bg-stone-100 border border-blue-300 flex items-center gap-1 font-sans text-[11px] text-stone-700"
                >
                  <Copy className="w-3 h-3" />
                  <span>{isKy ? "Көчүрүү" : "Копировать"}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-1">
              <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
                <div className="font-semibold text-stone-800 flex items-center gap-1">
                  <Settings className="w-3.5 h-3.5 text-stone-600" />
                  <span>В Google AI Studio Build:</span>
                </div>
                <p className="text-[11px] text-stone-600 leading-snug">
                  1. В правом верхнем меню нажмите <b>Settings (Шестерёнка ⚙️) → Secrets</b>.
                  <br />
                  2. Вставьте скопированный ключ в поле <b>GEMINI_API_KEY</b> (или <b>GROQ_API_KEY</b>) и сохраните.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
                <div className="font-semibold text-stone-800 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-stone-600" />
                  <span>В Vercel (Production):</span>
                </div>
                <p className="text-[11px] text-stone-600 leading-snug">
                  1. Откройте проект в Vercel → <b>Settings → Environment Variables</b>.
                  <br />
                  2. Добавьте <b>GEMINI_API_KEY</b> или <b>GROQ_API_KEY</b>, затем нажмите <b>Redeploy</b>.
                </p>
              </div>
            </div>
          </div>

          {/* Live Test Connection Card */}
          <div className="bg-[#FAF3E8] p-4 rounded-xl border border-[#E0D3BF] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-[#8B1E1E]" />
                <span className="font-bold text-stone-900 text-xs sm:text-sm">
                  {isKy ? "Туташууну текшерүү" : "Проверить статус подключения"}
                </span>
              </div>
              <button
                id="btn-modal-test-ai"
                onClick={handleTestConnection}
                disabled={testing}
                className="px-3.5 py-1.5 rounded-lg bg-[#8B1E1E] text-white font-medium text-xs shadow hover:bg-[#731717] disabled:opacity-50 transition-all flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testing ? "animate-spin" : ""}`} />
                <span>
                  {testing
                    ? isKy
                      ? "Текшерилүүдө..."
                      : "Проверка..."
                    : isKy
                    ? "Азыр текшерүү"
                    : "Проверить сейчас"}
                </span>
              </button>
            </div>

            {testResult && (
              <div
                className={`p-3 rounded-lg text-xs border animate-in fade-in ${
                  testResult.status === "success"
                    ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                    : "bg-amber-50 border-amber-300 text-amber-950"
                }`}
              >
                <div className="flex items-start gap-2">
                  {testResult.status === "success" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <p className="font-bold">{testResult.message}</p>
                    {testResult.keyPrefix && (
                      <p className="text-[11px] font-mono text-stone-600">
                        {isKy ? "Текшерилген ачкыч:" : "Префикс ключа:"} {testResult.keyPrefix}
                      </p>
                    )}
                    {testResult.details && (
                      <p className="text-[11px] leading-relaxed text-stone-700">
                        {testResult.details}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-stone-100 border-t border-stone-200 flex items-center justify-between flex-shrink-0">
          <div className="text-xs text-stone-500 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>
              {isKy
                ? "Ачкыч коюлгандан кийин чат дароо жандуу иштей баштайт"
                : "После сохранения ключа бот сразу начнет живой диалог"}
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-stone-800 text-white font-medium text-xs hover:bg-stone-900 transition-colors"
          >
            {isKy ? "Түшүнүктүү, жабуу" : "Понятно, закрыть"}
          </button>
        </div>
      </div>
    </div>
  );
};
