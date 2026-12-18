import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { cardEnter } from "../lib/motion";
import { useStore } from "../lib/store";
import { colors } from "../theme/tokens";
import { Layers } from "lucide-react-native";
import { confirmDestructive } from "../lib/confirm";
import { getDistortionMap } from "../data/distortions";
import { useLang } from "../i18n";
import { formatDate, pct } from "../lib/utils";
import { Card, EmptyState, Pill } from "../components/ui";
import { useState } from "react";
import {
  CopingCardsModal,
  copingCardsOf,
} from "../components/CopingCards";

const STR = {
  tr: {
    delTitle: "Kaydı sil",
    delBody: "Bu kaydı silmek istediğine emin misin?",
    cancel: "Vazgeç",
    del: "Sil",
    emptyTitle: "Henüz kayıt yok.",
    emptyBody:
      "İlk kaydını tuttuğunda burada birikmeye başlayacak. Zamanla bu bir kanıt arşivine dönüşecek.",
    lowEnergy: "düşük enerji",
    belief: "inanç",
    points: "puan",
    deepDive: "DİKEY OK",
    core: "çekirdek",
    cards: "Başa çıkma kartları",
    cardsSub: "kriz anında kendi cevaplarını oku",
  },
  en: {
    delTitle: "Delete entry",
    delBody: "Are you sure you want to delete this entry?",
    cancel: "Cancel",
    del: "Delete",
    emptyTitle: "No entries yet.",
    emptyBody:
      "Once you write your first entry it will start piling up here. Over time this becomes an evidence archive.",
    lowEnergy: "low energy",
    belief: "belief",
    points: "pts",
    deepDive: "DOWNWARD ARROW",
    core: "core",
    cards: "Coping cards",
    cardsSub: "read your own answers in a bad moment",
  },
} as const;

export function History() {
  const { logs, removeLog } = useStore();
  const lang = useLang();
  const L = STR[lang];
  const DISTORTION_MAP = getDistortionMap(lang);
  const [cardsOpen, setCardsOpen] = useState(false);
  const cards = copingCardsOf(logs);

  function confirmDelete(id: string) {
    confirmDestructive({
      title: L.delTitle,
      body: L.delBody,
      cancel: L.cancel,
      confirm: L.del,
      onConfirm: () => removeLog(id),
    });
  }

  if (logs.length === 0) {
    return (
      <EmptyState
        title={L.emptyTitle}
        body={L.emptyBody}
      />
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} className="flex-1" contentContainerClassName="gap-4 px-4 pb-10 pt-2">
      <CopingCardsModal
        visible={cardsOpen}
        onClose={() => setCardsOpen(false)}
        cards={cards}
      />

      {cards.length > 0 ? (
        <Pressable
          onPress={() => setCardsOpen(true)}
          className="flex-row items-center gap-3 rounded-2xl border border-sage-600/40 bg-sage-500/10 px-4 py-3"
        >
          <Layers size={18} color={colors.sage300} strokeWidth={1.8} />
          <View className="flex-1">
            <Text className="font-inter-medium text-[13px] text-fog-100">
              {L.cards} · {cards.length}
            </Text>
            <Text className="mt-0.5 font-inter text-[11px] text-fog-600">
              {L.cardsSub}
            </Text>
          </View>
        </Pressable>
      ) : null}

      {logs.map((log, cardIndex) => (
        <Animated.View key={log.id} entering={cardEnter(cardIndex)}>
        <Card>
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="font-inter text-xs text-fog-600">
              {formatDate(log.createdAt)}
            </Text>
            <View className="flex-row items-center gap-2">
              {log.lowEnergy ? <Pill tone="amber">{L.lowEnergy}</Pill> : null}
              <Pressable onPress={() => confirmDelete(log.id)} hitSlop={8}>
                <Text className="font-inter text-xs text-fog-600">{L.del.toLowerCase()}</Text>
              </Pressable>
            </View>
          </View>

          {log.event ? (
            <Text className="mb-3 font-inter text-[15px] leading-relaxed text-fog-100">
              {log.event}
            </Text>
          ) : null}

          {log.emotions.length > 0 ? (
            <View className="mb-3 flex-row flex-wrap gap-2">
              {log.emotions.map((e) => (
                <Pill key={e.name} tone={e.after != null && e.after < e.before ? "sage" : "clay"}>
                  {e.name} · {pct(e.before, lang)}
                  {e.after != null ? ` → %${e.after}` : ""}
                </Pill>
              ))}
            </View>
          ) : null}

          {log.thoughts.map((t, idx) => {
            const shift = t.beliefAfter != null ? t.beliefBefore - t.beliefAfter : null;
            return (
              <View
                key={t.id}
                className={idx === 0 ? "" : "mt-3 border-t border-line pt-3"}
              >
                <Text className="font-inter text-sm leading-relaxed text-fog-300">
                  “{t.text}”
                </Text>
                <View className="mt-2 flex-row flex-wrap items-center gap-2">
                  <Text
                    className="font-inter text-xs text-fog-600"
                    style={{ fontVariant: ["tabular-nums"] }}
                  >
                    {L.belief} {pct(t.beliefBefore, lang)}
                    {t.beliefAfter != null ? (
                      <Text className="text-sage-400"> → {pct(t.beliefAfter, lang)}</Text>
                    ) : null}
                  </Text>
                  {shift != null && shift > 0 ? (
                    <Pill tone="sage">−{shift} {L.points}</Pill>
                  ) : null}
                  {t.distortions.map((d) => (
                    <Pill key={d}>{DISTORTION_MAP[d]?.name ?? d}</Pill>
                  ))}
                </View>
                {t.deepDive?.length ? (
                  <View className="mt-2.5 rounded-2xl border border-line bg-ink-900 px-4 py-3">
                    <Text className="mb-1.5 font-inter-semibold text-[10px] tracking-widest text-fog-600">
                      {L.deepDive}
                    </Text>
                    {t.deepDive.map((step, i) => {
                      const isCore = i === (t.deepDive?.length ?? 0) - 1;
                      return (
                        <Text
                          key={i}
                          className={
                            "font-inter text-[13px] leading-relaxed " +
                            (isCore
                              ? "font-inter-medium text-sage-400"
                              : "text-fog-500")
                          }
                          style={{ paddingLeft: i * 10 }}
                        >
                          ↓ {step}
                          {isCore ? "  ·  " + L.core : ""}
                        </Text>
                      );
                    })}
                  </View>
                ) : null}
                {t.rationalResponse ? (
                  <View className="mt-2.5 rounded-2xl bg-ink-900 px-4 py-3">
                    <Text className="font-inter text-[13px] italic leading-relaxed text-fog-500">
                      {t.rationalResponse}
                    </Text>
                  </View>
                ) : null}
              </View>
            );
          })}
        </Card>
        </Animated.View>
      ))}
    </ScrollView>
  );
}
