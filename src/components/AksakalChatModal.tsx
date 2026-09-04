import React, { useState, useEffect, useRef } from "react";
import { ChatMessage, Language } from "../types";
import { SAMPLE_QUESTIONS, TRANSLATIONS } from "../data/culturalData";
import { Send, Sparkles, Volume2, X, RotateCcw, Bot } from "lucide-react";
import { KyrgyzOrnament } from "./KyrgyzOrnament";

interface AksakalChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  initialPrompt?: string;
}

export const AksakalChatModal: React.FC<AksakalChatModalProps> = ({
  isOpen,
  onClose,
  language,
  initialPrompt,
}) => {
  const t = TRANSLATIONS[language];
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      sender: "aksakal",
      text:
        language === "ky"
          ? "Ассалому алейкум, айланайын балам! Мен — Санариптик AI-Аксакалмын. Кыргыздын нарк-насилине, салтына ылайык той, кыз узатуу, куран окутуу жана аштарга ылайыктуу мал тандоого, устукан бөлүштүрүүгө жана сапаттуу малды аныктоого кеңеш берем. Мага сурооңду бер, балам."
          : "Ассалому алейкум! Я — Цифровой AI-Аксакал. С уважением к традициям помогу рассчитать объем мяса, выбрать скот для тоя, кыз узатуу или поминок, а также объясню правила распределения устуканов. Чем могу помочь?",
      timestamp: "10:30",
      source: "cultural-knowledge-base",
    },
  ]);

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
          conversationHistory: [...messages, userMsg],
          language,
        }),
      });

      const data = await res.json();
      if (data.success) {
        const aksakalReply: ChatMessage = {
          id: "ak-" + Date.now(),
          sender: "aksakal",
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          source: data.source || "gemini-ai",
        };
        setMessages((prev) => [...prev, aksakalReply]);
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
              ? "Балам, байланыш бир аз кармалып калды. Бирок унутпа: мал соёрдо эң башкысы — адалдыгы, ветеринардык тазалыгы жана устукандын толук чыгышы. Дагы бир жолу сурап көрчү."
              : "Связь на мгновение прервалась. Но помните главное: скот должен иметь ветеринарный паспорт и соответствовать числу гостей.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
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

          <div className="flex items-center gap-1">
            <button
              id="btn-reset-chat"
              onClick={() =>
                setMessages([
                  {
                    id: "msg-welcome-new",
                    sender: "aksakal",
                    text:
                      language === "ky"
                        ? "Балам, кайрадан угуп жатам. Кандай сурооң бар?"
                        : "Слушаю вас снова. Какой вопрос вас интересует?",
                    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                  },
                ])
              }
              className="p-1.5 rounded-lg text-[#FAF7F2]/75 hover:text-white hover:bg-white/10 transition-all"
              title="Маекти тазалоо"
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
                      Аксакал кеңеши
                    </span>
                    <button
                      onClick={() => speakMessage(msg.text)}
                      className="text-[#888177] hover:text-[#8B1E1E] p-0.5 rounded transition-all"
                      title="Үн чыгарып окуу"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="whitespace-pre-line">{msg.text}</div>

                <div
                  className={`text-[9px] mt-1.5 flex items-center gap-1 ${
                    msg.sender === "user" ? "text-white/70 justify-end" : "text-[#888177]"
                  }`}
                >
                  <span>{msg.timestamp}</span>
                  {msg.source === "gemini-ai" && (
                    <span className="text-[9px] text-[#D97706] font-medium">• Gemini AI</span>
                  )}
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
                  ? "Той, устукан же мал тандоо боюнча сураңыз..."
                  : "Спросите о традициях, устуканах или выборе скота..."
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
