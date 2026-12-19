import React, { useState } from "react";
import { Language, SellerChatThread, Livestock } from "../types";
import { PhotoPlaceholder, getLivestockImage } from "./BrandAssets";
import { ChevronLeft, Send, CheckCircle2, Phone } from "lucide-react";

interface SellerChatsViewProps {
  threads: SellerChatThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string | null) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onOpenLot?: (livestockId: string) => void;
  livestockList: Livestock[];
  language: Language;
}

const QUICK_SELLER_QUESTIONS = [
  "Какой точный живой вес на весах?",
  "Есть ли видео осмотра и казы?",
  "Возможна ли доставка до Бишкека?",
];

/**
 * Чаты с продавцами (Right of Catalog in Buyer Bottom Navigation)
 * - Russian-only interface
 * - Borderless warm reddish-beige panels (#f5e6e0)
 * - No horizontal scrollbar
 */
export const SellerChatsView: React.FC<SellerChatsViewProps> = ({
  threads,
  activeThreadId,
  onSelectThread,
  onSendMessage,
  onOpenLot,
}) => {
  const [draft, setDraft] = useState("");

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    onSendMessage(activeThread.id, draft.trim());
    setDraft("");
  };

  if (activeThread) {
    return (
      <div className="bg-white rounded-[28px] shadow-xs overflow-hidden flex flex-col h-[calc(100vh-145px)] max-h-[720px]">
        {/* Thread Header */}
        <div className="px-4 py-3.5 bg-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onSelectThread(null)}
              aria-label="Назад"
              className="min-w-[48px] min-h-[48px] rounded-full bg-[#280e12] text-[#fff5e4] flex items-center justify-center hover:bg-[#661a21] transition-all shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="w-9 h-9 rounded-full bg-[#280e12] text-[#fff5e4] font-bold text-xs flex items-center justify-center shrink-0">
              {activeThread.farmerInitials}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h3 className="text-sm font-extrabold text-[#280e12] truncate">
                  {activeThread.farmName}
                </h3>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#661a21] shrink-0" />
              </div>
              <p className="text-[11px] text-[#91653d] truncate">
                Продавец на связи · Детали лота
              </p>
            </div>
          </div>

          <a
            href="tel:+996700000000"
            className="w-9 h-9 rounded-full bg-[#f5e6e0] text-[#661a21] flex items-center justify-center hover:bg-[#edd8d0] transition-all shrink-0"
            title="Позвонить фермеру"
          >
            <Phone className="w-4 h-4" />
          </a>
        </div>

        {/* Attached Lot Summary Bar (borderless reddish-beige) */}
        <div
          onClick={() => onOpenLot?.(activeThread.livestockId)}
          className="px-4 py-2.5 bg-[#f5e6e0] flex items-center justify-between gap-3 cursor-pointer hover:bg-[#edd8d0] transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <PhotoPlaceholder
              src={getLivestockImage(activeThread.livestockTitle)}
              alt={activeThread.livestockTitle}
              rounded="rounded-xl"
              className="w-10 h-10 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#280e12] truncate">
                {activeThread.livestockTitle}
              </div>
              <div className="text-[11px] font-extrabold text-[#661a21] tabular-nums">
                {activeThread.priceKgs.toLocaleString("ru-RU")} с
              </div>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-[#661a21] shrink-0">
            К лоту →
          </span>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#fff5e4]/50 scrollbar-none">
          {activeThread.messages.map((m) => {
            const isBuyer = m.sender === "buyer";
            return (
              <div
                key={m.id}
                className={`flex flex-col ${
                  isBuyer ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    isBuyer
                      ? "bg-[#661a21] text-[#fff5e4] rounded-br-xs"
                      : "bg-[#f5e6e0] text-[#280e12] rounded-bl-xs"
                  }`}
                >
                  <div>{m.text}</div>
                  <div
                    className={`text-[10px] mt-1 text-right ${
                      isBuyer ? "text-[#caa77b]" : "text-[#91653d]"
                    }`}
                  >
                    {m.timestamp}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Questions to Seller (wrapping without horizontal scroll) */}
        <div className="px-3.5 py-2 bg-[#fff5e4] flex flex-wrap items-center gap-1.5">
          {QUICK_SELLER_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSendMessage(activeThread.id, q)}
              className="px-3 py-1 rounded-full bg-[#f5e6e0] text-[#280e12] text-[11px] font-medium hover:bg-[#edd8d0] cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-3 bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Уточнить детали у продавца..."
            className="flex-1 bg-[#f5e6e0] rounded-2xl px-4 py-2.5 text-xs sm:text-sm text-[#280e12] placeholder-[#91653d] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="w-10 h-10 rounded-full bg-[#661a21] hover:bg-[#280e12] disabled:opacity-50 text-[#fff5e4] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="pt-1">
        <h1 className="text-xl font-extrabold text-[#280e12]">
          Чаты с продавцами
        </h1>
        <p className="text-xs text-[#91653d]">
          Прямое общение с фермами для уточнения деталей лота
        </p>
      </div>

      <div className="space-y-2.5">
        {threads.map((thread) => {
          const lastMsg = thread.messages[thread.messages.length - 1];
          return (
            <div
              key={thread.id}
              onClick={() => onSelectThread(thread.id)}
              className="bg-white rounded-[24px] p-4 shadow-xs hover:bg-[#f5e6e0]/60 transition-all cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-full bg-[#280e12] text-[#fff5e4] font-bold text-xs flex items-center justify-center shrink-0">
                  {thread.farmerInitials}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#280e12] truncate">
                      {thread.farmName}
                    </span>
                    <span className="text-[11px] font-semibold text-[#661a21] truncate">
                      · {thread.livestockTitle}
                    </span>
                  </div>
                  <p className="text-xs text-[#91653d] truncate mt-0.5">
                    {lastMsg?.text}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0 space-y-1">
                <span className="block text-[10px] text-[#91653d] tabular-nums">
                  {lastMsg?.timestamp}
                </span>
                {thread.unreadCount > 0 && (
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#661a21] text-[#fff5e4] text-[10px] font-bold">
                    {thread.unreadCount}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
