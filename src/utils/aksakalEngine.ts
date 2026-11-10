import { ChatMessage } from "../types";

/**
 * Generates an accurate zootechnical & Kyrgyz cultural response for any query
 * when offline or if the backend endpoint is unreachable in a static deployment.
 */
export function generateLocalAksakalReply(message: string): string {
  const lowerMsg = message.toLowerCase();

  const weightMatch = lowerMsg.match(/(\d+)\s*(кг|кило)/);
  const explicitGuestMatch = lowerMsg.match(
    /(\d+)\s*(киши|адам|человек|гост|чел|персон)/
  );
  const standaloneNumberMatch =
    !weightMatch && !explicitGuestMatch ? lowerMsg.match(/\b(\d{2,4})\b/) : null;

  const detectedWeightKg = weightMatch ? parseInt(weightMatch[1], 10) : 0;
  const detectedGuests = explicitGuestMatch
    ? parseInt(explicitGuestMatch[1], 10)
    : standaloneNumberMatch
    ? parseInt(standaloneNumberMatch[1], 10)
    : 0;

  if (
    lowerMsg.includes("распредел") ||
    lowerMsg.includes("по столам") ||
    lowerMsg.includes("табак")
  ) {
    const guestCount = detectedGuests > 0 ? detectedGuests : 150;
    const tabakCount = Math.max(2, Math.round(guestCount / 11));
    return (
      `**Распределение устуканов на ${guestCount} гостей (${tabakCount} столов / табаков по 10–12 человек):**\n\n` +
      `- **Почётный табак № 1 (Аксакалы, башкы кудалар):** **Баш** (голова барана — старшему мужчине), **Жамбаш** (тазовая кость коня и барана), отборная нарезка **казы-карта** и **чучук**.\n` +
      `- **Табаки № 2–4 (Сваты и старшие родственники):** **Кашка жилик** (бедренная кость), **Жото жилик** (большая берцовая кость), **Куймулчак** (крестец с курдюком — для главных кудагый и байбиче).\n` +
      `- **Табак молодых / жениха (Күйөө табак):** **Төш** (грудинка — строго жениху) и **Каржилик** (лучевая кость).\n` +
      `- **Гостевые табаки № 5–${tabakCount}:** **Далы** (лопатка), **Кабырга** (мясистые рёбра по 2–3 штуки на табак), **Омуртка** (позвоночник) + щедрая нарезка мяса (тууралган эт) и по 6–8 кружков чучука на каждый стол.\n\n` +
      `Для ${tabakCount} полноценных табаков без нехватки почётных костей оптимально взять **1 жеребца/коня (400–420 кг)** + **5–6 упитанных овец** из проверенного каталога Torqu.`
    );
  }

  if (
    detectedWeightKg > 0 ||
    lowerMsg.includes("сколько чистого мяса") ||
    lowerMsg.includes("выход мяса")
  ) {
    const weight = detectedWeightKg > 0 ? detectedWeightKg : 420;
    const isHorse =
      lowerMsg.includes("кон") ||
      lowerMsg.includes("жереб") ||
      lowerMsg.includes("кобыл") ||
      lowerMsg.includes("байтал") ||
      lowerMsg.includes("жылкы") ||
      weight >= 370;
    const isSheep =
      lowerMsg.includes("овц") ||
      lowerMsg.includes("баран") ||
      lowerMsg.includes("кочкор") ||
      weight <= 115;

    const yieldRatio = isSheep ? 0.54 : isHorse ? 0.56 : 0.57;
    const cleanMeatKg = Math.round(weight * yieldRatio);
    const delicaciesKg = isHorse
      ? Math.round(weight * 0.05)
      : isSheep
      ? Math.round(weight * 0.08)
      : 0;
    const guestsCapacity = Math.round(cleanMeatKg / 0.45);

    if (isHorse) {
      return (
        `**Зоотехнический расчёт выхода мяса для лошади живым весом ${weight} кг:**\n\n` +
        `- **Чистое мясо на кости (убойный выход ~56%):** **~${cleanMeatKg} кг** отборной конины.\n` +
        `- **Деликатесы (казы-карта, чучук, жал, жая):** дополнительно **~${delicaciesKg} кг** (при упитанности 4–5 эли).\n` +
        `- **Комплект устуканов:** **24 почётных устукана** (2 жамбаша, 2 кашка жилика, 2 жото жилика, 2 каржилика, 2 далы, кабырга, уча).\n` +
        `- **На сколько гостей хватит:** при норме 450 г на человека одного такого коня достаточно на **${guestsCapacity}–${guestsCapacity + 20} гостей** (12–15 табаков).\n\n` +
        `В каталоге Torqu сейчас доступен проверенный лот **«Жеребец, 4 года» (420 кг, 185 000 с, Иссык-Куль)** с весовым актом инспектора.`
      );
    }
    if (isSheep) {
      return (
        `**Расчёт выхода мяса для барана/овцы живым весом ${weight} кг:**\n\n` +
        `- **Чистое мясо на кости:** **~${cleanMeatKg} кг** + курдюк (**~${delicaciesKg} кг**).\n` +
        `- **Устуканы:** **12 классических устуканов** (баш, 2 жамбаша, 2 кашка жилика, 2 жото жилика, 2 каржилика, 2 далы, куймулчак, төш).\n` +
        `- **Вместимость:** 1 голова рассчитана на **2–3 табака (25–35 гостей)**.`
      );
    }
    return (
      `**Расчёт выхода мяса для бычка/КРС живым весом ${weight} кг:**\n\n` +
      `- **Чистый убойный выход (~57%):** **~${cleanMeatKg} кг** мяса на кости.\n` +
      `- **Устуканы:** **14 крупных порционных устуканов** + мякоть на бешбармак и куурдак.\n` +
      `- **На сколько гостей хватит:** оптимально на **${guestsCapacity} гостей**. В каталоге Torqu доступен проверенный лот **«Бычок, 2 года» (360 кг, 142 000 с)**.`
    );
  }

  if (lowerMsg.includes("устукан") || lowerMsg.includes("жилик")) {
    return (
      `**Иерархия устуканов у барана и коня (строго по обычаям):**\n\n` +
      `- **Главные почётные устуканы (аксакалам и башкы куда):** **Баш** (голова барана — подаётся только у овец/коз), **Уча / Жамбаш** (тазовая кость), **Кашка жилик** (бедренная кость).\n` +
      `- **Средние почётные устуканы (уважаемым родственникам):** **Жото жилик** (голень), **Каржилик** (предплечье — оберег в дороге), **Далы** (лопатка).\n` +
      `- **Особые адресные устуканы:** **Куймулчак** (крестец) — старшим женщинам (байбиче, кудагый); **Төш** (грудинка) — жениху (күйөө бала) или замужней дочери.\n` +
      `- **Отличие коня от барана:** у коня голова на стол не подаётся, но конь даёт **24 крупных устукана** и главные деликатесы тоя — **казы-карта, чучук, жал и жая**.`
    );
  }

  if (
    (detectedGuests > 0 && detectedGuests <= 2500) ||
    lowerMsg.includes("куран") ||
    lowerMsg.includes("аш") ||
    lowerMsg.includes("помин") ||
    lowerMsg.includes("туулган") ||
    lowerMsg.includes("день рожд") ||
    lowerMsg.includes("той") ||
    lowerMsg.includes("свадьб") ||
    lowerMsg.includes("узатуу")
  ) {
    const isKuran =
      lowerMsg.includes("куран") ||
      lowerMsg.includes("аш") ||
      lowerMsg.includes("помин");
    const isBirthday =
      lowerMsg.includes("туулган") ||
      lowerMsg.includes("день рожд") ||
      (detectedGuests > 0 && detectedGuests <= 65);

    const effectiveGuests =
      detectedGuests > 0
        ? detectedGuests
        : isKuran
        ? 100
        : isBirthday
        ? 50
        : 150;

    const gramsPerGuest = isKuran ? 0.38 : 0.45;
    const cleanMeat = Math.ceil(effectiveGuests * gramsPerGuest);
    const tabaks = Math.max(1, Math.round(effectiveGuests / 11));

    let recommendation = "";
    let budgetRange = "";

    if (effectiveGuests >= 130) {
      const extraSheep = Math.max(4, Math.round((effectiveGuests - 100) / 10));
      recommendation = `**1 взрослый конь / жеребец (400–420 кг)** для основного мяса и казы + **${extraSheep} упитанных овец (от 2 лет)** для подачи баша и парных устуканов на все ${tabaks} табаков`;
      budgetRange = "235 000 – 255 000 сом";
    } else if (effectiveGuests >= 75) {
      recommendation = `**1 упитанный бычок Ала-Тоо (340–360 кг)** или **молодая кобылица (байтал)** + **2–3 барана породы Арашан** для почётных устуканов`;
      budgetRange = "165 000 – 195 000 сом";
    } else {
      const sheepCount = Math.max(1, Math.ceil(effectiveGuests / 25));
      recommendation = `**${sheepCount} упитанных барана породы Арашан/Гиссар (65–75 кг живого веса каждый)** — дадут по 12 почётных устуканов с головы`;
      budgetRange = `${(sheepCount * 12000).toLocaleString("ru-RU")} – ${(
        sheepCount * 28000
      ).toLocaleString("ru-RU")} сом`;
    }

    const eventName = isKuran
      ? "Куран окутуу"
      : isBirthday
      ? "Туулган кун / семейный той"
      : "Той";

    return (
      `**Расчёт скота на ${eventName} (${effectiveGuests} гостей · ${tabaks} табаков):**\n\n` +
      `- **Норма чистого мяса:** **${cleanMeat} кг** (по ${Math.round(
        gramsPerGuest * 1000
      )} г на гостя).\n` +
      `- **Рекомендуемый выбор по обычаям:** ${recommendation}.\n` +
      `- **Ориентировочный бюджет на Torqu:** **${budgetRange}** (прямая цена от фермера + безопасная сделка).\n\n` +
      `Нажмите **«Подобрать лоты»**, чтобы сразу перейти к проверенным лотам в каталоге, или спросите про **распределение устуканов по табакам**.`
    );
  }

  return (
    `Приветствую вас! Я — **AI-Аксакал**, эксперт Torqu по кыргызским традициям и расчёту скота.\n\n` +
    `Укажите **формат мероприятия и число гостей** (например: *«Той на 150 гостей»*, *«Куран окутуу на 100 человек»* или *«Туулган кун на 50 гостей»*), и я рассчитаю:\n` +
    `- Точный объём чистого мяса и живой вес скота;\n` +
    `- Какие виды животных выбрать по обычаям;\n` +
    `- Как распределить устуканы (баш, жамбаш, кашка жилик, төш, куймулчак) по гостевым табакам.`
  );
}

/**
 * Streams or fetches an AI-Aksakal reply with resilient fallback.
 */
export async function streamAksakalResponse(options: {
  text: string;
  history: ChatMessage[];
  onToken: (accumulatedText: string) => void;
}): Promise<string> {
  const { text, history, onToken } = options;

  try {
    const res = await fetch("/api/aksakal-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        conversationHistory: history,
        language: "ru",
        stream: true,
      }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const contentType = res.headers.get("content-type") || "";

    if (contentType.includes("text/event-stream") && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let accumulated = "";
      let buffer = "";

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
              onToken(accumulated);
            }
          } catch {}
        }
      }

      if (accumulated.trim()) {
        return accumulated;
      }
      throw new Error("Empty SSE stream");
    }

    const data = await res.json();
    if (data && typeof data.reply === "string" && data.reply.trim()) {
      onToken(data.reply);
      return data.reply;
    }
    throw new Error("Empty JSON reply");
  } catch {
    const fallbackText = generateLocalAksakalReply(text);
    onToken(fallbackText);
    return fallbackText;
  }
}
