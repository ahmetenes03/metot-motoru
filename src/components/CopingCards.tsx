import { useEffect, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { X, ChevronLeft, ChevronRight } from "lucide-react-native";
import type { MoodLog } from "../types";
import { formatDate, cx } from "../lib/utils";
import { useLang } from "../i18n";
import { colors } from "../theme/tokens";
import { tapLight } from "../lib/haptics";
import { Pill, SectionHeader } from "./ui";

/**
 * Başa Çıkma Kartları (coping cards, klasik BDT): kullanıcının KENDİ yazdığı
 * en iyi rasyonel cevaplar, kriz anında okunacak kart destesine dönüşür.
 * Yeni veri girişi yok — arşivden türetilir; en büyük inanç düşüşü öne gelir.
 */

const STR = {
  tr: {
    title: "Başa çıkma kartları",
    intro:
      "Bunları sen yazdın — sakin anlarında, kendi kanıtınla. Kötü anda başkasının sözü değil, kendi sözün işler.",
    thoughtLabel: "O AN İNANDIĞIN",
    answerLabel: "SENİN CEVABIN",
    drop: "puan düşürdün",
    empty:
      "Henüz kart yok. Kayıt'ta bir düşünceye rasyonel cevap yazdığında, o cevap burada kartın olur.",
  },
  en: {
    title: "Coping cards",
    intro:
      "You wrote these — in calm moments, with your own evidence. In a bad moment, your own words work better than anyone else's.",
    thoughtLabel: "WHAT YOU BELIEVED",
    answerLabel: "YOUR ANSWER",
    drop: "points dropped",
    empty:
      "No cards yet. When you write a rational response to a thought in Log, it becomes a card here.",
  },
} as const;

export interface CopingCard {
  id: string;
  date: number;
  thought: string;
  answer: string;
  drop: number | null;
}

export function copingCardsOf(logs: MoodLog[]): CopingCard[] {
  return logs
    .flatMap((log) =>
      log.thoughts
        .filter((t) => t.rationalResponse.trim().length > 0)
        .map((t) => ({
          id: t.id,
          date: log.createdAt,
          thought: t.text,
          answer: t.rationalResponse,
          drop: t.beliefAfter != null ? t.beliefBefore - t.beliefAfter : null,
        }))
    )
    .sort((a, b) => (b.drop ?? -1) - (a.drop ?? -1));
}

export function CopingCardsModal({
  visible,
  onClose,
  cards,
}: {
  visible: boolean;
  onClose: () => void;
  cards: CopingCard[];
}) {
  const lang = useLang();
  const L = STR[lang];
  const [idx, setIdx] = useState(0);
  // Start from the first card on every open; the deck may have shrunk meanwhile.
  useEffect(() => {
    if (visible) setIdx(0);
  }, [visible]);

  const card = cards[Math.min(idx, Math.max(0, cards.length - 1))];

  function nav(dir: 1 | -1) {
    tapLight();
    setIdx((i) => Math.max(0, Math.min(cards.length - 1, i + dir)));
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-ink-950/95">
        <View className="mx-auto w-full max-w-md flex-1 px-6 pt-16">
          <View className="mb-4 flex-row items-center justify-between">
            <SectionHeader
              title={L.title}
              hint={cards.length > 0 ? `${idx + 1} / ${cards.length}` : undefined}
            />
            <Pressable
              onPress={onClose}
              hitSlop={10}
              className="-mt-3 h-9 w-9 items-center justify-center rounded-full bg-ink-800"
            >
              <X size={16} color={colors.fog500} />
            </Pressable>
          </View>

          <Text className="mb-6 font-inter text-[13px] leading-relaxed text-fog-500">
            {L.intro}
          </Text>

          {!card ? (
            <Text className="py-10 text-center font-inter text-[13px] leading-relaxed text-fog-600">
              {L.empty}
            </Text>
          ) : (
            <View className="flex-1">
              {/* Kart */}
              <View className="relative overflow-hidden rounded-3xl border border-line bg-ink-850 p-6">
                <View
                  pointerEvents="none"
                  className="absolute left-4 right-4 top-0 h-px bg-fog-100/10"
                />
                <Text className="font-inter-semibold text-[10px] tracking-widest text-clay">
                  {L.thoughtLabel}
                </Text>
                <Text className="mt-1.5 font-inter text-[14px] italic leading-relaxed text-fog-500">
                  “{card.thought}”
                </Text>

                <View className="my-5 h-px bg-line" />

                <Text className="font-inter-semibold text-[10px] tracking-widest text-sage-400">
                  {L.answerLabel}
                </Text>
                <Text className="mt-2 font-display text-[19px] leading-relaxed text-fog-50">
                  {card.answer}
                </Text>

                <View className="mt-5 flex-row items-center justify-between">
                  <Text className="font-inter text-[11px] text-fog-600">
                    {formatDate(card.date)}
                  </Text>
                  {card.drop != null && card.drop > 0 ? (
                    <Pill tone="sage">
                      −{card.drop} {L.drop}
                    </Pill>
                  ) : null}
                </View>
              </View>

              {/* Gezinme */}
              <View className="mt-6 flex-row items-center justify-center gap-6">
                <Pressable
                  onPress={() => nav(-1)}
                  disabled={idx === 0}
                  hitSlop={10}
                  className={cx(
                    "h-12 w-12 items-center justify-center rounded-full border border-line bg-ink-850",
                    idx === 0 && "opacity-30"
                  )}
                >
                  <ChevronLeft size={20} color={colors.fog300} />
                </Pressable>
                <View className="flex-row gap-1.5">
                  {cards.slice(0, 8).map((_, i) => (
                    <View
                      key={i}
                      className={cx(
                        "h-1.5 rounded-full",
                        i === idx ? "w-5 bg-sage-500" : "w-1.5 bg-ink-700"
                      )}
                    />
                  ))}
                </View>
                <Pressable
                  onPress={() => nav(1)}
                  disabled={idx >= cards.length - 1}
                  hitSlop={10}
                  className={cx(
                    "h-12 w-12 items-center justify-center rounded-full border border-line bg-ink-850",
                    idx >= cards.length - 1 && "opacity-30"
                  )}
                >
                  <ChevronRight size={20} color={colors.fog300} />
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}
