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
import { useLang, type Lang } from "../i18n";

/**
 * Düğüm Çözücü — sıfır kararlı kriz girişi.
 * Beyin yanarken araç seçilmez: kullanıcı her şeyi döker, uygulama parça parça
 * sorar (duygu/düşünce/iş/senaryo) ve her parçayı doğru modüle yerleştirir.
 * Karar yükü parça başına TEK dokunuşa iner.
 */

type Kind = "emotion" | "thought" | "task" | "scenario" | "skip";
type Frag = { text: string; kind?: Kind };
type Phase = "dump" | "sort" | "done";

type KindOption = { kind: Kind; label: string; desc: string; tone: string };

function kindOptions(lang: Lang): KindOption[] {
  const tones = {
    emotion: "border-clay/50 bg-clay/10",
    thought: "border-line bg-ink-850",
    task: "border-sage-600/50 bg-sage-500/10",
    scenario: "border-amber/40 bg-amber/10",
  } as const;
  if (lang === "tr")
    return [
      { kind: "emotion", label: "Duygu", desc: "hissettiğim bir şey", tone: tones.emotion },
      { kind: "thought", label: "Düşünce", desc: "kafamda dönen bir cümle", tone: tones.thought },
      { kind: "task", label: "Yapılacak iş", desc: "yapmam gereken somut bir şey", tone: tones.task },
      { kind: "scenario", label: "Felaket senaryosu", desc: "olacağından korktuğum şey", tone: tones.scenario },
    ];
  return [
    { kind: "emotion", label: "Feeling", desc: "something I'm feeling", tone: tones.emotion },
    { kind: "thought", label: "Thought", desc: "a sentence looping in my head", tone: tones.thought },
    { kind: "task", label: "Task", desc: "something concrete I need to do", tone: tones.task },
    { kind: "scenario", label: "Catastrophe scenario", desc: "something I fear will happen", tone: tones.scenario },
  ];
}

const KNOT_STR = {
  tr: {
    title: "Düğüm çözücü",
    dumpTitle: "Kafandakini olduğu gibi dök.",
    dumpBody:
      "Cümle kurma. Sıralama. Düzeltme yok. Her şeyi alt alta yaz — duygu, iş, korku, düşünce, ne varsa. Ayırma işini ben yapacağım.",
    dumpPh: "rapor bitmedi\nkalbim sıkışıyor\nherkes benden iyi\nfaturayı ödemem lazım\nyarın rezil olacağım",
    dumped: "Döktüm — ayrıştır",
    whatIs: "Bu parça ne?",
    skip: "bunu at — önemli değil",
    doneTitle: "Kafanda sıfır parça kaldı.",
    doneBody: "Hepsi yerinde — hiçbiri kaybolmadı, hiçbirini şu an taşıman gerekmiyor:",
    sumEmotion: "duygu", sumEmotionDest: "Kayıt'a işlendi",
    sumThought: "düşünce", sumThoughtDest: "Kayıt'a işlendi — istediğinde çalışırsın",
    sumTask: "iş", sumTaskDest: "Görev'e adım olarak eklendi",
    sumScenario: "senaryo", sumScenarioDest: "Deney'e tahmin olarak mühürlendi",
    workNow: "En üstteki düşünceyle şimdi çalış",
    enough: "Bugünlük bu kadar yeter",
    dumpEvent: "Zihin dökümü",
    fromDump: "Bu senaryoyu gerçekle test et",
    fromDumpTask: "Zihin dökümünden gelenler",
  },
  en: {
    title: "Knot untangler",
    dumpTitle: "Dump what's in your head, as is.",
    dumpBody:
      "No sentences. No order. No editing. Write everything line by line — feelings, tasks, fears, thoughts, whatever's there. I'll do the sorting.",
    dumpPh: "report isn't done\nmy chest feels tight\neveryone is better than me\nneed to pay that bill\nI'll embarrass myself tomorrow",
    dumped: "Dumped — sort it",
    whatIs: "What is this piece?",
    skip: "toss this — not important",
    doneTitle: "Zero pieces left in your head.",
    doneBody: "Everything is in its place — nothing lost, nothing you have to carry right now:",
    sumEmotion: "feeling", sumEmotionDest: "filed into Log",
    sumThought: "thought", sumThoughtDest: "filed into Log — work on it whenever",
    sumTask: "task", sumTaskDest: "added to Tasks as a step",
    sumScenario: "scenario", sumScenarioDest: "sealed into Experiments as a prediction",
    workNow: "Work on the top thought now",
    enough: "That's enough for today",
    dumpEvent: "Mind dump",
    fromDump: "Test this scenario against reality",
    fromDumpTask: "From the mind dump",
  },
} as const;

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
  const lang = useLang();
  const L = KNOT_STR[lang];
  const KIND_OPTIONS = kindOptions(lang);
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

  async function close() {
    // In the "done" phase the screen promises nothing is lost: closing
    // (X / back button) saves the sorted pieces like "enough for today".
    if (phase === "done" && !saving && frags.length > 0) {
      await dispatch(frags);
    }
    reset();
    onClose();
  }

  function closeWithoutSave() {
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
    try {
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
        event: L.dumpEvent,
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
        task: L.fromDumpTask,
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
        plan: L.fromDump,
        prediction: f.text,
        predictedSeverity: 70,
      });
      scheduleExperimentReminder(expId, f.text).catch(() => {});
    }

    notifySuccess();
    } finally {
      setSaving(false);
    }
  }

  async function handleFinish(workNow: boolean) {
    const firstTh = frags.find((f) => f.kind === "thought")?.text;
    await dispatch(frags, workNow ? firstTh : undefined);
    if (workNow && firstTh) onWorkThought(firstTh);
    closeWithoutSave();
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
            <SectionHeader title={L.title} />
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
                {L.dumpTitle}
              </Text>
              <Text className="mb-5 font-inter text-[14px] leading-relaxed text-fog-500">
                {L.dumpBody}
              </Text>
              <TextArea
                value={dump}
                onChangeText={setDump}
                autoFocus
                className="min-h-[220px]"
                placeholder={L.dumpPh}
              />
              <View className="mt-5">
                <Button
                  label={L.dumped}
                  disabled={dump.trim().length === 0}
                  onPress={startSort}
                />
              </View>
            </ScrollView>
          ) : null}

          {phase === "sort" && frag ? (
            <View className="flex-1">
              <Text className="mb-1 font-inter text-[12px] text-fog-600">
                {L.whatIs}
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
                    {L.skip}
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
                {L.doneTitle}
              </Text>
              <Text className="mb-5 font-inter text-[14px] leading-relaxed text-fog-500">
                {L.doneBody}
              </Text>

              <View className="gap-2">
                {counts.emotion > 0 ? (
                  <SummaryRow n={counts.emotion} label={L.sumEmotion} dest={L.sumEmotionDest} />
                ) : null}
                {counts.thought > 0 ? (
                  <SummaryRow n={counts.thought} label={L.sumThought} dest={L.sumThoughtDest} />
                ) : null}
                {counts.task > 0 ? (
                  <SummaryRow n={counts.task} label={L.sumTask} dest={L.sumTaskDest} />
                ) : null}
                {counts.scenario > 0 ? (
                  <SummaryRow n={counts.scenario} label={L.sumScenario} dest={L.sumScenarioDest} />
                ) : null}
              </View>

              <View className="mt-6 gap-3">
                {firstThought ? (
                  <Button
                    label={L.workNow}
                    disabled={saving}
                    onPress={() => handleFinish(true)}
                  />
                ) : null}
                <Button
                  variant="ghost"
                  label={L.enough}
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
