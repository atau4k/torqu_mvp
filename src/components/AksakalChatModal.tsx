import React, { useState, useEffect, useRef } from "react";
import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import { ChatMessage, Language } from "../types";
import {
  GeminiSparkIcon,
  PhotoPlaceholder,
  TORQU_IMAGES,
} from "./BrandAssets";
import { ChevronLeft, Send } from "lucide-react";

interface AksakalChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  initialPrompt?: string;
  onBrowseLots?: () => void;
}

const EVENT_PRESET_CHIPS = [
  {
    id: "toi",
    ru: "Той",
    promptRu: "Той, 150 гостей. Помоги рассчитать скот, вес и устуканы.",
  },
  {
    id: "birthday",
    ru: "Туулган кун",
    promptRu: "Туулган кун на 50 гостей: сколько овец нужно и какие устуканы?",
  },
  {
    id: "kuran",
    ru: "Куран окутуу",
    promptRu: "Куран окутуу на 100 человек: какой скот выбрать и какой выход мяса?",
  },
];

/**
 * Screen 08 · AI-Аксакал ("AI-Аксакал • строго по обычаям")
 * - Russian-only interface
 * - Borderless reddish-beige panels (#f5e6e0)
 * - No horizontal scroll
 */
export const AksakalChatModal: React.FC<AksakalChatModalProps> = ({
  isOpen,
  onClose,
  initialPrompt,
  onBrowseLots,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "init-user-1",
      sender: "user",
      text: "Планируем той. С чего начать?",
      timestamp: "14:20",
    },
    {
      id: "init-aksakal-1",
      sender: "aksakal",
      text: "Скажите формат и число гостей. Подскажу вид скота, объём и стандарты по обычаям, а также помогу с распределением.",
      timestamp: "14:20",
      source: "cultural-knowledge-base",
    },
    {
      id: "init-user-2",
      sender: "user",
      text: "Той, 150 гостей",
      timestamp: "14:21",
    },
    {
      id: "init-aksakal-plan",
      sender: "aksakal",
      text: "",
      timestamp: "14:21",
      source: "cultural-knowledge-base",
      structuredPlan: {
        title: "Той · 150 гостей",
        items: [
          {
            count: 1,
            name: "Конь",
            subtitle: "взрослый, проверенный",
          },
          {
            count: 6,
            name: "Овцы",
            subtitle: "упитанные, от 2 лет",
          },
        ],
      },
    },
  ]);

  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    if (initialPrompt && isOpen) {
      handleSendMessage(initialPrompt);
    }
  }, [initialPrompt, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ChatMessage = {
      id: "usr-" + Date.now(),
      sender: "user",
      text,
      timestamp: nowTime,
    };

    const historySnapshot = messages.filter((m) => m.text).slice(-6);
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage("");
    setIsLoading(true);

    const streamMsgId = "ak-stream-" + Date.now();

    try {
      const res = await fetch("/api/aksakal-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          conversationHistory: historySnapshot,
          language: "ru",
          stream: true,
        }),
      });

      const contentType = res.headers.get("content-type") || "";

      if (contentType.includes("text/event-stream") && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let accumulated = "";
        let buffer = "";
        let addedBubble = false;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (payload === "[DONE]") break;

            try {
              const parsed = JSON.parse(payload);
              if (parsed.text) {
                accumulated += parsed.text;
                if (!addedBubble) {
                  addedBubble = true;
                  setIsLoading(false);
                  setMessages((prev) => [
                    ...prev,
                    {
                      id: streamMsgId,
                      sender: "aksakal",
                      text: accumulated,
                      timestamp: nowTime,
                      source: parsed.source || "gemini-ai",
                      model: parsed.model || "gemini-3.1-flash-lite",
                      provider: "gemini",
                    },
                  ]);
                } else {
                  const currentText = accumulated;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === streamMsgId ? { ...m, text: currentText } : m
                    )
                  );
                }
              }
            } catch {}
          }
        }

        if (accumulated.trim()) {
          return;
        }
      }

      const data = await res.json();
      if (data && data.reply) {
        const aksakalReply: ChatMessage = {
          id: "ak-" + Date.now(),
          sender: "aksakal",
          text: data.reply,
          timestamp: nowTime,
          source: data.source || "gemini-ai",
          model: data.model,
          provider: data.activeProvider,
        };
        setMessages((prev) => [...prev, aksakalReply]);
      } else {
        throw new Error("Empty reply");
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: "err-" + Date.now(),
          sender: "aksakal",
          text: "**Расчёт веса и устуканов:**\n- Норма на тое: **450–500 г** чистого мяса на гостя (1 табак на 10–12 человек).\n- **Жеребец / Конь (400–420 кг живого веса)** даёт ~210–230 кг чистого мяса + казы-карта и чучук.\n- **Овца / Баран (60–65 кг живого веса)** даёт ~32–36 кг мяса и **12 основных устуканов** (баш, жамбаш, кашка жилик, жото жилик, каржилик, далы, кабырга, куйрук).",
          timestamp: nowTime,
          source: "cultural-knowledge-base",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#280e12]/75 backdrop-blur-xs p-0 sm:p-4 overflow-hidden animate-in fade-in duration-150">
      <div className="relative w-full max-w-[410px] h-[100dvh] max-h-[100dvh] sm:h-[88vh] sm:max-h-[780px] bg-[#fff5e4] sm:rounded-[36px] shadow-2xl flex flex-col overflow-hidden">
        {/* Top Bar matching Screen 08: < | Dashed Avatar Slot | AI-Аксакал • строго по обычаям | ✦ */}
        <div className="px-4 pt-[calc(0.85rem+env(safe-area-inset-top,0px))] sm:pt-3.5 pb-3.5 bg-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              id="btn-close-chat"
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#f5e6e0] text-[#280e12] flex items-center justify-center hover:bg-[#edd8d0] active:scale-[0.98] transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <PhotoPlaceholder
              src={TORQU_IMAGES.aksakalAvatar}
              alt="AI-Аксакал"
              rounded="rounded-full"
              className="w-9 h-9 shrink-0"
            />

            <div>
              <h3 className="text-sm font-extrabold text-[#280e12] leading-tight">
                AI-Аксакал
              </h3>
              <div className="flex items-center gap-1 text-[11px] text-[#91653d]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#661a21]" />
                <span>строго по обычаям</span>
              </div>
            </div>
          </div>

          <div className="w-9 h-9 rounded-full bg-[#f5e6e0] text-[#661a21] flex items-center justify-center">
            <GeminiSparkIcon className="w-5 h-5" />
          </div>
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-none">
          {messages.map((msg, idx) => {
            if (msg.structuredPlan) {
              return (
                <div
                  key={msg.id}
                  className="bg-white rounded-[24px] p-4 shadow-xs space-y-3 max-w-[92%]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#280e12]">
                      {msg.structuredPlan.title}
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#f5e6e0] text-[#91653d]">
                      ПРИМЕР
                    </span>
                  </div>

                  <div className="space-y-2">
                    {msg.structuredPlan.items.map((it, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 py-1.5"
                      >
                        <div className="w-8 h-8 rounded-xl bg-[#f5e6e0] text-[#661a21] font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums">
                          {it.count}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#280e12]">
                            {it.name}
                          </div>
                          <div className="text-[11px] text-[#91653d]">
                            {it.subtitle}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onBrowseLots?.();
                      }}
                      className="py-2.5 px-3 rounded-full bg-[#280e12] hover:bg-[#661a21] text-[#fff5e4] font-bold text-xs active:scale-[0.98] transition-all cursor-pointer"
                    >
                      Подобрать лоты
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSendMessage(
                          "Покажи подробное распределение устуканов на 150 гостей по столам (табакам)"
                        )
                      }
                      className="py-2.5 px-3 rounded-full bg-[#f5e6e0] hover:bg-[#edd8d0] text-[#280e12] font-bold text-xs active:scale-[0.98] transition-all cursor-pointer"
                    >
                      Распределение
                    </button>
                  </div>
                </div>
              );
            }

            const isUser = msg.sender === "user";

            return (
              <React.Fragment key={msg.id}>
                <div
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-[22px] px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-xs ${
                      isUser
                        ? "bg-white text-[#280e12] rounded-br-xs"
                        : "bg-[#661a21] text-[#fff5e4] rounded-bl-xs"
                    }`}
                  >
                    {isUser ? (
                      <div className="font-medium">{msg.text}</div>
                    ) : (
                      <div className="aksakal-markdown">
                        <Markdown
                          remarkPlugins={[remarkBreaks]}
                          components={{
                            p: ({ children }) => (
                              <p className="mb-1.5 last:mb-0 leading-relaxed">
                                {children}
                              </p>
                            ),
                            strong: ({ children }) => (
                              <strong className="font-extrabold text-[#caa77b]">
                                {children}
                              </strong>
                            ),
                            ul: ({ children }) => (
                              <ul className="list-disc pl-4 mb-1.5 space-y-1">
                                {children}
                              </ul>
                            ),
                            ol: ({ children }) => (
                              <ol className="list-decimal pl-4 mb-1.5 space-y-1">
                                {children}
                              </ol>
                            ),
                          }}
                        >
                          {msg.text}
                        </Markdown>
                      </div>
                    )}

                    {/* Status dot under Aksakal message (green = live AI, orange = local knowledge base, no text) */}
                    {!isUser && (
                      <div className="mt-1.5 flex items-center justify-end">
                        <span
                          className={`inline-block w-2 h-2 rounded-full ${
                            msg.source && msg.source !== "cultural-knowledge-base"
                              ? "bg-emerald-400"
                              : "bg-amber-400"
                          }`}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Screen 08 Event Format Chips */}
                {idx === 1 && (
                  <div className="flex flex-wrap items-center gap-2 pl-1">
                    {EVENT_PRESET_CHIPS.map((chip, cIdx) => (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => handleSendMessage(chip.promptRu)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold active:scale-[0.98] transition-all cursor-pointer ${
                          cIdx === 0
                            ? "bg-[#661a21] text-[#fff5e4]"
                            : "bg-[#f5e6e0] text-[#280e12] hover:bg-[#edd8d0]"
                        }`}
                      >
                        {chip.ru}
                      </button>
                    ))}
                  </div>
                )}
              </React.Fragment>
            );
          })}

          {isLoading && (
            <div className="flex items-start">
              <div className="bg-[#661a21] text-[#fff5e4] rounded-2xl px-4 py-3 text-xs flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#caa77b] animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-[#caa77b] animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-[#caa77b] animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Questions Bar for Ustukans & Weight (Wrapping without horizontal scroll) */}
        <div className="px-4 py-2 bg-[#fff5e4] flex flex-wrap items-center gap-1.5 shrink-0">
          {[
            "Какие устуканы у барана и коня?",
            "Сколько чистого мяса с коня 420 кг?",
          ].map((q, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSendMessage(q)}
              className="px-3 py-1 rounded-full bg-[#f5e6e0] text-[#280e12] text-[11px] font-medium hover:bg-[#edd8d0] active:scale-[0.98] cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Bottom Input Bar matching Screen 08 */}
        <div className="px-3.5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-3.5 bg-white shrink-0">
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
              placeholder="Напишите сообщение..."
              className="flex-1 bg-[#f5e6e0] rounded-2xl px-4 py-3 text-xs sm:text-sm text-[#280e12] placeholder-[#91653d] focus:outline-none"
            />
            <button
              id="btn-send-aksakal-message"
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              className="w-11 h-11 rounded-full bg-[#661a21] hover:bg-[#280e12] disabled:opacity-50 text-[#fff5e4] flex items-center justify-center shadow-xs active:scale-[0.98] transition-all shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
