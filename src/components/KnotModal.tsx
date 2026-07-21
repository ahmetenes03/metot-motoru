import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { X, ChevronLeft } from "lucide-react-native";
import type { AutomaticThought, Emotion } from "../types";
import { uid, cx } from "../lib/utils";
import { useStore } from "../lib/store";
import { colors } from "../theme/tokens";
import { notifySuccess, tapLight } from "../lib/haptics";
import { scheduleExperimentReminder } from "../lib/notifications";
import { Button, PressableScale, SectionHeader, TextArea } from "./ui";

/**
 * Düğüm Çözücü — sıfır kararlı kriz girişi.
 * Beyin yanarken araç seçilmez: kullanıcı her şeyi döker, uygulama parça parça
 * sorar (duygu/düşünce/iş/senaryo) ve her parçayı doğru modüle yerleştirir.
 * Karar yükü parça başına TEK dokunuşa iner.
 */

type Kind = "emotion" | "thought" | "task" | "scenario" | "skip";
type Frag = { text: string; kind?: Kind };
type Phase = "dump" | "sort" | "done";

const KIND_OPTIONS: {
  kind: Kind;
  label: string;
  desc: string;
  tone: string;
  activeText: string;
}[] = [
  {
    kind: "emotion",
    label: "Duygu",
    desc: "hissettiğim bir şey",
    tone: "border-clay/50 bg-clay/10",
    activeText: "text-fog-100",
  },
  {
    kind: "thought",
    label: "Düşünce",
    desc: "kafamda dönen bir cümle",
    tone: "border-line bg-ink-850",
    activeText: "text-fog-100",
  },
  {
    kind: "task",
    label: "Yapılacak iş",
    desc: "yapmam gereken somut bir şey",
    tone: "border-sage-600/50 bg-sage-500/10",
    activeText: "text-fog-100",
  },
  {
    kind: "scenario",
    label: "Felaket senaryosu",
    desc: "olacağından korktuğum şey",
    tone: "border-amber/40 bg-amber/10",
    activeText: "text-fog-100",
  },
];

export function KnotModal({
  visible,
  onClose,
  onWorkThought,
}: {
  visible: boolean;
  onClose: () => void;
  /** Kullanıcı "şimdi çalış" derse: ilk düşünce Kayıt formuna önden doldurulur */
  onWorkThought: (thought: string) => void;
}) {
  const { addLog, upsertTaskPlan, upsertExperiment } = useStore();
  const [phase, setPhase] = useState<Phase>("dump");
  const [dump, setDump] = useState("");
  const [frags, setFrags] = useState<Frag[]>([]);
  const [idx, setIdx] = useState(0);
  const [saving, setSaving] = useState(false);

  function reset() {
    setPhase("dump");
    setDump("");
    setFrags([]);
    setIdx(0);
    setSaving(false);
  }

  function close() {
    reset();
    onClose();
  }

  function startSort() {
    const parts = dump
      .split(/\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .map((text) => ({ text }));
    if (parts.length === 0) return;
    setFrags(parts);
    setIdx(0);
    setPhase("sort");
  }

  function pick(kind: Kind) {
    tapLight();
    const next = [...frags];
    next[idx] = { ...next[idx], kind };
    setFrags(next);
    if (idx < frags.length - 1) {
      setIdx(idx + 1);
    } else {
      setPhase("done"); // dağıtım, kullanıcı "şimdi çalış / yeter" seçince yapılır
    }
  }

  // Dağıtım: excludeThought verilirse o düşünce kayda YAZILMAZ (kullanıcı onu
  // Kayıt formunda hemen çalışacak — çift kayıt olmasın)
  async function dispatch(all: Frag[], excludeThought?: string) {
    setSaving(true);
    const emotions = all.filter((f) => f.kind === "emotion");
    const thoughts = all.filter(
      (f) => f.kind === "thought" && f.text !== excludeThought
    );
    const tasks = all.filter((f) => f.kind === "task");
    const scenarios = all.filter((f) => f.kind === "scenario");
    const now = Date.now();

    // Duygular + düşünceler → tek bir "Zihin dökümü" kaydı
    if (emotions.length > 0 || thoughts.length > 0) {
      const emo: Emotion[] = emotions.map((f) => ({ name: f.text, before: 60 }));
      const th: AutomaticThought[] = thoughts.map((f) => ({
        id: uid(),
        text: f.text,
        beliefBefore: 70,
        distortions: [],
        rationalResponse: "",
      }));
      await addLog({
        id: uid(),
        createdAt: now,
        event: "Zihin dökümü",
        emotions: emo,
        thoughts: th,
        lowEnergy: true, // döküm anı tanım gereği düşük kapasite anıdır — suçlama yok
      });
    }

    // İşler → tek görev planı, her parça küçük bir adım
    if (tasks.length > 0) {
      await upsertTaskPlan({
        id: uid(),
        createdAt: now,
        task: "Zihin dökümünden gelenler",
        steps: tasks.map((f) => ({
          id: uid(),
          text: f.text,
          predictedDifficulty: 60,
          predictedSatisfaction: 40,
        })),
      });
    }

    // Senaryolar → test edilecek tahminler
    for (const f of scenarios) {
      const expId = uid();
      await upsertExperiment({
        id: expId,
        createdAt: now,
        plan: "Bu senaryoyu gerçekle test et",
        prediction: f.text,
        predictedSeverity: 70,
      });
      scheduleExperimentReminder(expId, f.text);
    }

    setSaving(false);
    notifySuccess();
  }

  async function handleFinish(workNow: boolean) {
    const firstTh = frags.find((f) => f.kind === "thought")?.text;
    await dispatch(frags, workNow ? firstTh : undefined);
    if (workNow && firstTh) onWorkThought(firstTh);
    close();
  }

  const frag = frags[idx];
  const counts = {
    emotion: frags.filter((f) => f.kind === "emotion").length,
    thought: frags.filter((f) => f.kind === "thought").length,
    task: frags.filter((f) => f.kind === "task").length,
    scenario: frags.filter((f) => f.kind === "scenario").length,
  };
  const firstThought = frags.find((f) => f.kind === "thought")?.text ?? null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <View className="flex-1 bg-ink-950/95">
        <View className="mx-auto w-full max-w-md flex-1 px-6 pt-16">
          {/* Üst bar */}
          <View className="mb-6 flex-row items-center justify-between">
            {phase === "sort" && idx > 0 ? (
              <Pressable
                onPress={() => setIdx(idx - 1)}
                hitSlop={10}
                className="h-9 w-9 items-center justify-center rounded-full bg-ink-800"
              >
                <ChevronLeft size={18} color={colors.fog300} />
              </Pressable>
            ) : (
              <View className="h-9 w-9" />
            )}
            <SectionHeader title="Düğüm çözücü" />
            <Pressable
              onPress={close}
              hitSlop={10}
              className="h-9 w-9 items-center justify-center rounded-full bg-ink-800"
            >
              <X size={16} color={colors.fog500} />
            </Pressable>
          </View>

          {phase === "dump" ? (
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="pb-10">
              <Text className="mb-2 font-inter-bold text-[22px] leading-tight text-fog-50">
                Kafandakini olduğu gibi dök.
              </Text>
              <Text className="mb-5 font-inter text-[14px] leading-relaxed text-fog-500">
                Cümle kurma. Sıralama. Düzeltme yok. Her şeyi alt alta yaz —
                duygu, iş, korku, düşünce, ne varsa. Ayırma işini ben yapacağım.
              </Text>
              <TextArea
                value={dump}
                onChangeText={setDump}
                autoFocus
                className="min-h-[220px]"
                placeholder={"rapor bitmedi\nkalbim sıkışıyor\nherkes benden iyi\nfaturayı ödemem lazım\nyarın rezil olacağım"}
              />
              <View className="mt-5">
                <Button
                  label="Döktüm — ayrıştır"
                  disabled={dump.trim().length === 0}
                  onPress={startSort}
                />
              </View>
            </ScrollView>
          ) : null}

          {phase === "sort" && frag ? (
            <View className="flex-1">
              <Text className="mb-1 font-inter text-[12px] text-fog-600">
                Bu parça ne?
              </Text>
              <Text className="mb-6 font-inter-semibold text-[19px] leading-relaxed text-fog-100">
                “{frag.text}”
              </Text>

              <View className="gap-2.5">
                {KIND_OPTIONS.map((o) => (
                  <PressableScale key={o.kind} onPress={() => pick(o.kind)}>
                    <View
                      className={cx(
                        "rounded-2xl border px-5 py-3.5",
                        o.tone
                      )}
                    >
                      <Text className="font-inter-medium text-[15px] text-fog-100">
                        {o.label}
                      </Text>
                      <Text className="mt-0.5 font-inter text-[11px] text-fog-500">
                        {o.desc}
                      </Text>
                    </View>
                  </PressableScale>
                ))}
                <Pressable onPress={() => pick("skip")} className="items-center py-2">
                  <Text className="font-inter text-[12px] text-fog-600">
                    bunu at — önemli değil
                  </Text>
                </Pressable>
              </View>

              <Text
                className="mt-6 text-center font-inter text-[11px] text-fog-600"
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {idx + 1} / {frags.length}
              </Text>
            </View>
          ) : null}

          {phase === "done" ? (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-10">
              <Text className="mb-2 font-inter-bold text-[22px] leading-tight text-fog-50">
                Kafanda sıfır parça kaldı.
              </Text>
              <Text className="mb-5 font-inter text-[14px] leading-relaxed text-fog-500">
                Hepsi yerinde — hiçbiri kaybolmadı, hiçbirini şu an taşıman
                gerekmiyor:
              </Text>

              <View className="gap-2">
                {counts.emotion > 0 ? (
                  <SummaryRow n={counts.emotion} label="duygu" dest="Kayıt'a işlendi" />
                ) : null}
                {counts.thought > 0 ? (
                  <SummaryRow n={counts.thought} label="düşünce" dest="Kayıt'a işlendi — istediğinde çalışırsın" />
                ) : null}
                {counts.task > 0 ? (
                  <SummaryRow n={counts.task} label="iş" dest="Görev'e adım olarak eklendi" />
                ) : null}
                {counts.scenario > 0 ? (
                  <SummaryRow n={counts.scenario} label="senaryo" dest="Deney'e tahmin olarak mühürlendi" />
                ) : null}
              </View>

              <View className="mt-6 gap-3">
                {firstThought ? (
                  <Button
                    label="En üstteki düşünceyle şimdi çalış"
                    disabled={saving}
                    onPress={() => handleFinish(true)}
                  />
                ) : null}
                <Button
                  variant="ghost"
                  label="Bugünlük bu kadar yeter"
                  disabled={saving}
                  onPress={() => handleFinish(false)}
                />
              </View>
            </ScrollView>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

function SummaryRow({ n, label, dest }: { n: number; label: string; dest: string }) {
  return (
    <View className="flex-row items-center gap-3 rounded-2xl border border-line bg-ink-850 px-4 py-3">
      <Text
        className="font-inter-bold text-[18px] text-sage-400"
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {n}
      </Text>
      <View className="flex-1">
        <Text className="font-inter-medium text-[13px] text-fog-100">{label}</Text>
        <Text className="font-inter text-[11px] text-fog-600">{dest}</Text>
      </View>
    </View>
  );
}
