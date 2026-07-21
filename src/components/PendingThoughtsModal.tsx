import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { X, ArrowRight } from "lucide-react-native";
import type { MoodLog, AutomaticThought } from "../types";
import { formatDate } from "../lib/utils";
import { useStore } from "../lib/store";
import { colors } from "../theme/tokens";
import { tapLight } from "../lib/haptics";
import { PressableScale, SectionHeader } from "./ui";
import { useLang } from "../i18n";

/**
 * İşlenmemiş düşünceler kuyruğu: Düğüm Çözücü'nün (veya düşük enerji gününün)
 * bıraktığı, henüz çarpıtma/rasyonel cevap çalışması yapılmamış düşünceler.
 * Birini seçince düşünce kaynağından ALINIR ve Kayıt formuna taşınır —
 * kuyruk gerçekten erir, ölü veri kalmaz.
 */

export function pendingThoughtsOf(
  logs: MoodLog[]
): { log: MoodLog; thought: AutomaticThought }[] {
  return logs
    .flatMap((log) =>
      log.thoughts
        .filter(
          (t) =>
            t.rationalResponse.trim().length === 0 &&
            t.distortions.length === 0 &&
            t.beliefAfter == null
        )
        .map((thought) => ({ log, thought }))
    )
    .sort((a, b) => b.log.createdAt - a.log.createdAt);
}

export function PendingThoughtsModal({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  /** Düşünce kaynaktan çıkarıldı; formu bu metinle doldur */
  onPick: (thoughtText: string) => void;
}) {
  const { logs, addLog } = useStore();
  const pending = pendingThoughtsOf(logs);
  const lang = useLang();
  const L = {
    tr: {
      title: "Bekleyen düşünceler",
      intro:
        "Döküp bıraktığın, henüz çalışılmamış düşünceler. Birini seç — forma taşıyayım, üzerinde çalış. Acele yok: burada durmaları da sorun değil.",
      empty: "Kuyruk boş — her düşünceyle yüzleşilmiş.",
    },
    en: {
      title: "Waiting thoughts",
      intro:
        "Thoughts you dumped but haven't worked on yet. Pick one — I'll carry it into the form. No rush: it's fine for them to sit here.",
      empty: "The queue is empty — every thought has been faced.",
    },
  }[lang];

  async function pick(log: MoodLog, thought: AutomaticThought) {
    tapLight();
    // Düşünceyi kaynağından çıkar — kuyruğun erimesi için
    await addLog({
      ...log,
      thoughts: log.thoughts.filter((t) => t.id !== thought.id),
    });
    onPick(thought.text);
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-ink-950/95">
        <View className="mx-auto w-full max-w-md flex-1 px-6 pt-16">
          <View className="mb-2 flex-row items-center justify-between">
            <SectionHeader title={L.title} hint={`${pending.length}`} />
            <Pressable
              onPress={onClose}
              hitSlop={10}
              className="-mt-3 h-9 w-9 items-center justify-center rounded-full bg-ink-800"
            >
              <X size={16} color={colors.fog500} />
            </Pressable>
          </View>

          <Text className="mb-5 font-inter text-[13px] leading-relaxed text-fog-500">
            {L.intro}
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="gap-2.5 pb-10">
            {pending.length === 0 ? (
              <Text className="py-8 text-center font-inter text-[13px] text-fog-600">
                {L.empty}
              </Text>
            ) : (
              pending.map(({ log, thought }) => (
                <PressableScale key={thought.id} onPress={() => pick(log, thought)}>
                  <View className="flex-row items-center gap-3 rounded-2xl border border-line bg-ink-850 px-4 py-3.5">
                    <View className="flex-1">
                      <Text className="font-inter text-[14px] leading-snug text-fog-100">
                        “{thought.text}”
                      </Text>
                      <Text className="mt-1 font-inter text-[11px] text-fog-600">
                        {formatDate(log.createdAt)}
                      </Text>
                    </View>
                    <ArrowRight size={16} color={colors.sage500} />
                  </View>
                </PressableScale>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
