import React, { useState, useEffect, useRef } from "react";
import { ChatMessage, Language } from "../types";
import { SAMPLE_QUESTIONS, TRANSLATIONS } from "../data/culturalData";
import {
  Send,
  Sparkles,
  Volume2,
  X,
  RotateCcw,
  Bot,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from "lucide-react";
import { KyrgyzOrnament } from "./KyrgyzOrnament";

interface AksakalChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  initialPrompt?: string;
  onOpenAiGuide?: () => void;
}

interface AiStatusData {
  configured: boolean;
  status: "active" | "missing_key" | "init_failed" | "error";
  model?: string;
  errorType?: string;
  keyPrefix?: string;
  details?: string;
  resolutionGuide?: string;
  message?: string;
}

export const AksakalChatModal: React.FC<AksakalChatModalProps> = ({
  isOpen,
  onClose,
  language,
  initialPrompt,
  onOpenAiGuide,
}) => {
  const t = TRANSLATIONS[language];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [aiStatus, setAiStatus] = useState<AiStatusData | null>(null);
  const [showStatusDetails, setShowStatusDetails] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const checkAiStatus = async () => {
    setIsCheckingStatus(true);
    try {
      const res = await fetch("/api/ai-status");
      const data = await res.json();
      setAiStatus(data);
    } catch {
      // ignore
    } finally {
      setIsCheckingStatus(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      checkAiStatus();
    }
  }, [isOpen]);

  // Initialize or update welcome message on language change if only welcome is present
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1) {
        return [
          {
            id: "msg-welcome",
            sender: "aksakal",
            text:
              language === "ky"
                ? "Саламатсызбы! Мен — Torqu (Төркү) платформасынын Санариптик Аксакалымын. Мага каалаган сурооңузду бере аласыз: турмуштук акылмандык, экономика, нарк-насил же алдыдагы той-аштарга мал тандоо, эт чыгымын эсептөө жана устукан тартиби боюнча. Сизди эмне кызыктырат?"
                : "Здравствуйте! Я — Цифровой Аксакал платформы Torqu (Төркү). Вы можете задать мне любой вопрос: от жизненной мудрости и экономики до точного расчета мяса, подбора скота и традиций устуканов для ваших семейных мероприятий. О чем вы хотите узнать?",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            source: "cultural-knowledge-base",
          },
        ];
      }
      return prev;
    });
  }, [language]);

  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (initialPrompt && isOpen) {
      handleSendMessage(initialPrompt);
    }
  }, [initialPrompt, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: "usr-" + Date.now(),
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/aksakal-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          conversationHistory: messages,
          language,
        }),
      });

      const data = await res.json();
      if (data && data.reply) {
        const aksakalReply: ChatMessage = {
          id: "ak-" + Date.now(),
          sender: "aksakal",
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          source: data.source || "gemini-ai",
          geminiError: data.geminiError,
        };
        setMessages((prev) => [...prev, aksakalReply]);

        if (data.geminiStatus && (!aiStatus || aiStatus.status !== "active")) {
          setAiStatus((prev) => ({
            configured: true,
            status: data.geminiStatus.errorType === "MISSING_KEY" ? "missing_key" : "error",
            errorType: data.geminiStatus.errorType,
            details: data.geminiStatus.details,
            resolutionGuide:
              data.geminiStatus.errorType === "AUTHENTICATION_ERROR"
                ? "Ключ API не авторизован (401). Создайте новый ключ в Google AI Studio (aistudio.google.com) в новом проекте."
                : undefined,
          }));
        }
      } else {
        throw new Error(data?.message || "Жооп алынган жок");
      }
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: "err-" + Date.now(),
          sender: "aksakal",
          text:
            language === "ky"
              ? "Саламатсызбы! Мен мал тандоо, тойго эт нормасын эсептөө (адам башына 450-500г) жана устукан тартиби (баш, жамбаш, кашка жилик) боюнча кеңеш берүүгө даярмын. Сурооңузду кайталап жазыңыз."
              : "Здравствуйте! Я готов рассчитать мясо под число гостей (по 450-500г на человека), подобрать скот и объяснить правила подачи устуканов (баш, жамбаш, кашка жилик). Пожалуйста, повторите ваш вопрос.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          source: "cultural-knowledge-base",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const speakMessage = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      // Try finding Russian or Turkish/Kyrgyz locale if available
      utterance.lang = language === "ky" ? "ru-RU" : "ru-RU";
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg h-[90vh] max-h-[720px] bg-[#FAF7F2] rounded-2xl shadow-2xl flex flex-col border border-[#7D1B1B] overflow-hidden">
        {/* Header */}
        <div className="bg-[#8B1E1E] text-[#FAF7F2] p-3.5 sm:p-4 flex items-center justify-between border-b border-[#731717] shadow-sm">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-11 h-11 rounded-full bg-[#FAF7F2] p-0.5 border-2 border-[#D97706] shadow-sm overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=240&q=80"
                  alt="Aksakal Avatar"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#8B1E1E] rounded-full" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base tracking-wide font-['Cinzel',serif]">
                  Digital Aksakal
                </h3>
                <span className="text-[10px] bg-[#D97706] text-[#FAF7F2] px-1.5 py-0.2 rounded font-semibold tracking-wider uppercase">
                  AI Султан
                </span>
              </div>
              <p className="text-[11px] text-[#FAF7F2]/80">
                {language === "ky" ? "Салт-санаа жана мал тандоо акылманы" : "Знаток кыргызских традиций и скота"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {onOpenAiGuide && (
              <button
                id="btn-chat-open-guide"
                onClick={onOpenAiGuide}
                className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[#FAF7F2] text-[11px] font-medium transition-all flex items-center gap-1 border border-white/20"
                title={language === "ky" ? "AI туташтыруу колдонмосу" : "Инструкция по подключению AI"}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden sm:inline">
                  {language === "ky" ? "Колдонмо" : "Инструкция AI"}
                </span>
              </button>
            )}
            <button
              id="btn-reset-chat"
              onClick={() =>
                setMessages([
                  {
                    id: "msg-welcome-new",
                    sender: "aksakal",
                    text:
                      language === "ky"
                        ? "Саламатсызбы. Сиздин сурооңузду угуп жатам. Каалаган темада сурасаңыз болот."
                        : "Здравствуйте. Готов к беседе и консультации. Вы можете задать любой вопрос.",
                    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                  },
                ])
              }
              className="p-1.5 rounded-lg text-[#FAF7F2]/75 hover:text-white hover:bg-white/10 transition-all"
              title={language === "ky" ? "Маекти тазалоо" : "Очистить диалог"}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              id="btn-close-chat"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#FAF7F2]/75 hover:text-white hover:bg-white/10 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* AI Engine Status Banner */}
        {aiStatus && (
          <div className="bg-[#FAF3E8] border-b border-[#E8DCCB] px-3 sm:px-4 py-2 text-xs text-[#5D4E37] flex flex-col gap-1.5 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {aiStatus.status === "active" ? (
                  <>
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="font-semibold text-emerald-800 text-[11px] flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                      {aiStatus.activeProvider === "groq"
                        ? "Groq Llama 3.3 Онлайн"
                        : aiStatus.activeProvider === "openrouter"
                        ? "OpenRouter Онлайн"
                        : "AI Онлайн"}
                    </span>
                    <span className="text-[10px] text-emerald-700/80 font-mono">
                      ({aiStatus.model || (aiStatus.activeProvider === "groq" ? "llama-3.3-70b" : "gemini-3.8-flash")})
                    </span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span className="font-medium text-amber-900 text-[11px]">
                      {language === "ky"
                        ? "Резервдик режим (Жергиликтүү билим базасы)"
                        : "Резервный режим (Локальная база знаний)"}
                    </span>
                    {aiStatus.errorType === "GROQ_AUTH_ERROR" ? (
                      <span className="text-[9px] bg-red-100 text-red-900 px-1.5 py-0.5 rounded font-mono font-bold">
                        Groq 401
                      </span>
                    ) : aiStatus.errorType === "AUTHENTICATION_ERROR" ? (
                      <span className="text-[9px] bg-amber-200/80 text-amber-900 px-1.5 py-0.5 rounded font-mono font-bold">
                        Gemini 401
                      </span>
                    ) : null}
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                {onOpenAiGuide && aiStatus.status !== "active" && (
                  <button
                    id="btn-banner-open-guide"
                    onClick={onOpenAiGuide}
                    className="px-2 py-0.5 rounded bg-[#8B1E1E] hover:bg-[#731717] text-white text-[10px] font-bold transition-all shadow-xs flex items-center gap-1"
                  >
                    <Sparkles className="w-2.5 h-2.5 text-amber-300" />
                    <span>{language === "ky" ? "Ачкычты кошуу" : "Подключить ИИ"}</span>
                  </button>
                )}

                <button
                  id="btn-ai-status-toggle"
                  onClick={() => setShowStatusDetails(!showStatusDetails)}
                  className="text-[11px] font-medium text-[#8B1E1E] hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  <span>
                    {showStatusDetails
                      ? language === "ky"
                        ? "Жабуу"
                        : "Скрыть"
                      : language === "ky"
                      ? "Абал / Оңдоо"
                      : "Статус / Настройка"}
                  </span>
                  {showStatusDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>

                <button
                  id="btn-refresh-ai-status"
                  onClick={checkAiStatus}
                  disabled={isCheckingStatus}
                  title={language === "ky" ? "Кайра текшерүү" : "Обновить статус"}
                  className="text-[#7D705C] hover:text-[#8B1E1E] transition-colors p-1"
                >
                  <RefreshCw className={`w-3 h-3 ${isCheckingStatus ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            {showStatusDetails && (
              <div className="pt-1.5 border-t border-[#E0D3BF] text-[11px] leading-relaxed text-[#5A4930] space-y-1.5 animate-in fade-in">
                {aiStatus.status === "active" ? (
                  <div className="flex items-start gap-1.5 text-emerald-800 bg-emerald-50 p-2 rounded border border-emerald-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold">
                        {aiStatus.activeProvider === "groq"
                          ? language === "ky" ? "Groq (Llama 3.3 70B) жандуу туташты" : "Groq (Llama 3.3 70B) успешно подключен"
                          : language === "ky" ? "Gemini AI толук туташтырылган" : "Gemini AI успешно подключен"}
                      </p>
                      <p className="text-[10px] text-emerald-700">
                        {language === "ky"
                          ? "Чатбот суроолорго жандуу нейротармак аркылуу динамикалык түрдө жооп берип жатат."
                          : "Чатбот отвечает в режиме реального времени через активную нейросеть."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5 bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-stone-800">
                    <div className="font-semibold text-amber-900 flex items-center gap-1.5 text-xs">
                      <span>
                        {aiStatus.errorType === "GROQ_AUTH_ERROR"
                          ? language === "ky"
                            ? "⚠️ Groq API: 401 Ачкыч катасы (Invalid Key)"
                            : "⚠️ Ошибка авторизации Groq API (401 Invalid Key)"
                          : aiStatus.errorType === "AUTHENTICATION_ERROR"
                          ? language === "ky"
                            ? "⚠️ Gemini API: 401 (UNAUTHENTICATED)"
                            : "⚠️ Gemini API: 401 (UNAUTHENTICATED) — ключ не активирован"
                          : language === "ky"
                          ? "ℹ️ Серверде жигердүү AI ачкычы табылган жок"
                          : "ℹ️ На сервере не найден активный AI-ключ"}
                      </span>
                    </div>

                    <p className="text-[11px] text-stone-700">
                      {language === "ky"
                        ? "Чатбот азыр резервдик кыргыз билим базасынан жооп берүүдө. Жандуу нейротармакты күйгүзүү үчүн Groq (100% бекер, картасыз) же Gemini ачкычын кошуңуз."
                        : "Чатбот сейчас отвечает по встроенной экспертной базе традиций и скота. Чтобы включить живой ИИ, добавьте бесплатный ключ Groq или активируйте Gemini."}
                    </p>

                    <div className="bg-white/90 p-2.5 rounded border border-amber-200 text-[11px] space-y-1.5">
                      <div className="font-bold text-[#8B1E1E]">
                        {language === "ky" ? "Жандуу ИИни кошуунун эң тез жолу:" : "Самый быстрый способ включить живой ИИ:"}
                      </div>

                      <div className="p-2 rounded bg-blue-50/80 border border-blue-200 text-blue-950 space-y-1">
                        <div className="font-semibold flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                          <span>Бесплатный Groq (без привязки карты за 30 сек):</span>
                        </div>
                        <p className="text-[11px] text-blue-800">
                          1. Зайдите на <b>console.groq.com/keys</b> и нажмите <b>Create API Key</b>.
                          <br />
                          2. Скопируйте ключ (начинается на <b>gsk_...</b>).
                          <br />
                          3. <b>Просто отправьте этот ключ прямо в этот чат!</b> Сервер мгновенно проверит его и активирует живой ИИ.
                        </p>
                      </div>

                      {onOpenAiGuide && (
                        <div className="pt-1">
                          <button
                            id="btn-open-full-guide-from-banner"
                            onClick={onOpenAiGuide}
                            className="w-full py-1.5 px-3 rounded-lg bg-[#8B1E1E] text-white font-bold text-xs hover:bg-[#731717] transition-all flex items-center justify-center gap-1.5 shadow-sm"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                            <span>
                              {language === "ky"
                                ? "Толук колдонмону ачуу (Groq жана Gemini)"
                                : "Открыть подробную инструкцию по ключам"}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Chat Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FAF7F2]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs ${
                  msg.sender === "user"
                    ? "bg-[#8B1E1E] text-white rounded-br-xs"
                    : "bg-white text-[#1E1B18] border border-[#E5DFD5] rounded-bl-xs"
                }`}
              >
                {msg.sender === "aksakal" && (
                  <div className="flex items-center justify-between gap-2 mb-1 pb-1 border-b border-[#F0EAE1]">
                    <span className="text-[10px] font-bold text-[#8B1E1E] flex items-center gap-1 font-['Cinzel',serif]">
                      <Bot className="w-3 h-3 text-[#D97706]" />
                      {language === "ky" ? "Аксакал кеңеши" : "Консультация эксперта"}
                    </span>
                    <button
                      onClick={() => speakMessage(msg.text)}
                      className="text-[#888177] hover:text-[#8B1E1E] p-0.5 rounded transition-all"
                      title={language === "ky" ? "Үн чыгарып окуу" : "Озвучить"}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="whitespace-pre-line">{msg.text}</div>

                <div
                  className={`text-[9px] mt-1.5 flex items-center gap-1.5 ${
                    msg.sender === "user" ? "text-white/70 justify-end" : "text-[#888177]"
                  }`}
                >
                  <span>{msg.timestamp}</span>
                  {msg.source === "gemini-ai" ? (
                    <span className="text-[9px] text-[#D97706] font-medium flex items-center gap-0.5">
                      • <Sparkles className="w-2.5 h-2.5 inline" /> Gemini AI
                    </span>
                  ) : msg.sender === "aksakal" ? (
                    <span
                      className="text-[9px] text-[#888177] flex items-center gap-0.5"
                      title={msg.geminiError || "Локальная база"}
                    >
                      • {language === "ky" ? "Локалдык билим базасы" : "Локальная база"}
                      {msg.geminiError && (
                        <span className="text-amber-700 font-medium"> (API 401)</span>
                      )}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-start gap-2">
              <div className="bg-white border border-[#E5DFD5] rounded-2xl px-4 py-3 text-xs text-[#6B655D] flex items-center gap-2 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-[#8B1E1E] animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-[#8B1E1E] animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-[#8B1E1E] animate-bounce [animation-delay:0.4s]" />
                <span className="text-[11px] text-[#8B1E1E] font-medium">
                  {language === "ky" ? "Аксакал ойлонуп, кеңеш даярдоодо..." : "Аксакал обдумывает ответ..."}
                </span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-3 pt-2 pb-1 bg-[#F5EFEB] border-t border-[#E5DFD5] overflow-x-auto whitespace-nowrap scrollbar-none flex gap-1.5">
          {SAMPLE_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(language === "ky" ? q.ky : q.ru)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-white hover:bg-[#FAF7F2] text-[#4A453E] border border-[#D5CEC2] transition-all flex items-center gap-1 flex-shrink-0 active:scale-95"
            >
              <Sparkles className="w-2.5 h-2.5 text-[#D97706]" />
              <span>{language === "ky" ? q.ky : q.ru}</span>
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-[#FAF7F2] border-t border-[#E5DFD5]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              id="input-aksakal-query"
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={
                language === "ky"
                  ? "Каалаган сурооңузду жазыңыз (турмуш, салт, мал эсеби)..."
                  : "Задайте любой вопрос (жизнь, традиции, расчет скота)..."
              }
              className="flex-1 bg-white border border-[#D5CEC2] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1B18] placeholder-[#9E978E] focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/30"
            />
            <button
              id="btn-send-aksakal-message"
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              className="w-10 h-10 rounded-xl bg-[#8B1E1E] hover:bg-[#781717] disabled:opacity-50 text-white flex items-center justify-center shadow-sm active:scale-95 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
