import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { X, ChevronLeft } from "lucide-react-native";
import type { CheckIn } from "../types";
import { getPhq9Items, getPhq9Options, phq9Band } from "../data/phq9";
import { useLang } from "../i18n";
import { uid, cx } from "../lib/utils";
import { useStore } from "../lib/store";
import { colors } from "../theme/tokens";
import { notifySuccess, tapLight } from "../lib/haptics";
import { Button, SectionHeader } from "./ui";

/**
 * PHQ-9 ölçüm akışı: tek soru ekranda, seçince otomatik ilerler.
 * ~9 dokunuş, bir dakikadan kısa. Sonuç: toplam + bant + sakin yorum.
 */
export function CheckInModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { addCheckIn } = useStore();
  const lang = useLang();
  const L = {
    tr: {
      title: "Ruh hali ölçümü",
      stem: "Son 2 hafta içinde bu seni ne sıklıkla rahatsız etti?",
      notDiagnosis:
        "Bu bir teşhis değil — iki haftalık bir fotoğraf. Asıl değerli olan, zaman içindeki trend.",
      shTitle: 'Son soruyu "Hiç"in üzerinde işaretledin.',
      shBody:
        "Bu uygulama bunun için doğru araç değil. Bu düşünceyi güvendiğin bir uzmanla ya da yakınınla konuşmanı öneririm. Acil bir durumda 112'yi ara.",
      save: "Ölçümü kaydet",
      discard: "Kaydetme, çık",
    },
    en: {
      title: "Mood check-in",
      stem: "Over the last 2 weeks, how often has this bothered you?",
      notDiagnosis:
        "This is not a diagnosis — it's a two-week snapshot. What really matters is the trend over time.",
      shTitle: 'You marked the last question above "Not at all".',
      shBody:
        "This app is not the right tool for that. Please talk about this with a professional or someone you trust. In an emergency, call your local emergency line.",
      save: "Save check-in",
      discard: "Discard and exit",
    },
  }[lang];
  const PHQ9_ITEMS = getPhq9Items(lang);
  const PHQ9_OPTIONS = getPhq9Options(lang);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  const total = answers.reduce((s, a) => s + a, 0);
  const band = phq9Band(total, lang);
  const selfHarmFlag = (answers[8] ?? 0) > 0;

  function reset() {
    setStep(0);
    setAnswers([]);
    setDone(false);
  }

  function close() {
    reset();
    onClose();
  }

  function answer(value: number) {
    tapLight();
    const next = [...answers];
    next[step] = value;
    setAnswers(next);
    if (step < PHQ9_ITEMS.length - 1) {
      setStep(step + 1);
    } else {
      setDone(true);
    }
  }

  async function save() {
    const entry: CheckIn = {
      id: uid(),
      createdAt: Date.now(),
      scale: "phq9",
      answers,
      total,
    };
    await addCheckIn(entry);
    notifySuccess();
    close();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={close}
    >
      <View className="flex-1 bg-ink-950/95">
        <View className="mx-auto w-full max-w-md flex-1 px-6 pt-16">
          {/* Üst bar */}
          <View className="mb-8 flex-row items-center justify-between">
            {!done && step > 0 ? (
              <Pressable
                onPress={() => setStep(step - 1)}
                hitSlop={10}
                className="h-9 w-9 items-center justify-center rounded-full bg-ink-800"
              >
                <ChevronLeft size={18} color={colors.fog300} />
              </Pressable>
            ) : (
              <View className="h-9 w-9" />
            )}
            <SectionHeader title={L.title} />
            <Pressable
              onPress={close}
              hitSlop={10}
              className="h-9 w-9 items-center justify-center rounded-full bg-ink-800"
            >
              <X size={16} color={colors.fog500} />
            </Pressable>
          </View>

          {!done ? (
            <>
              {/* İlerleme noktaları */}
              <View className="mb-8 flex-row justify-center gap-1.5">
                {PHQ9_ITEMS.map((_, i) => (
                  <View
                    key={i}
                    className={cx(
                      "h-1.5 rounded-full",
                      i === step
                        ? "w-6 bg-sage-500"
                        : i < step || answers[i] != null
                        ? "w-1.5 bg-sage-600"
                        : "w-1.5 bg-ink-700"
                    )}
                  />
                ))}
              </View>

              <Text className="mb-2 font-inter text-[13px] text-fog-600">
                {L.stem}
              </Text>
              <Text className="mb-8 font-inter-semibold text-[19px] leading-relaxed text-fog-100">
                {PHQ9_ITEMS[step]}
              </Text>

              <View className="gap-2.5">
                {PHQ9_OPTIONS.map((o) => {
                  const selected = answers[step] === o.value;
                  return (
                    <Pressable
                      key={o.value}
                      onPress={() => answer(o.value)}
                      className={cx(
                        "flex-row items-center justify-between rounded-2xl border px-5 py-4",
                        selected
                          ? "border-sage-600 bg-sage-500/10"
                          : "border-line bg-ink-850 active:bg-ink-800"
                      )}
                    >
                      <Text
                        className={cx(
                          "font-inter-medium text-[15px]",
                          selected ? "text-fog-100" : "text-fog-300"
                        )}
                      >
                        {o.label}
                      </Text>
                      <Text
                        className="font-inter text-xs text-fog-600"
                        style={{ fontVariant: ["tabular-nums"] }}
                      >
                        {o.value}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text className="mt-8 text-center font-inter text-[11px] text-fog-600">
                {step + 1} / {PHQ9_ITEMS.length}
              </Text>
            </>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-10">
              {/* Sonuç */}
              <View className="items-center py-6">
                <Text
                  className="font-display text-[56px] text-fog-50"
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {total}
                </Text>
                <Text className="font-inter text-[13px] text-fog-600">
                  / 27 · {band.label}
                </Text>
              </View>

              <View className="rounded-3xl border border-line bg-ink-850 p-5">
                <Text className="font-inter text-sm leading-relaxed text-fog-300">
                  {band.note}
                </Text>
                <Text className="mt-3 font-inter text-[12px] leading-relaxed text-fog-600">
                  {L.notDiagnosis}
                </Text>
              </View>

              {selfHarmFlag ? (
                <View className="mt-4 rounded-3xl border border-amber/40 bg-amber/10 p-5">
                  <Text className="font-inter-medium text-sm leading-relaxed text-fog-100">
                    {L.shTitle}
                  </Text>
                  <Text className="mt-2 font-inter text-[13px] leading-relaxed text-fog-300">
                    {L.shBody}
                  </Text>
                </View>
              ) : null}

              <View className="mt-6 gap-3">
                <Button label={L.save} onPress={save} />
                <Button variant="ghost" label={L.discard} onPress={close} />
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}
