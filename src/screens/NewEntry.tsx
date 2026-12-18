import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { popEnter } from "../lib/motion";
import type { AutomaticThought, Emotion, MoodLog } from "../types";
import { uid, cx, pct } from "../lib/utils";
import { useLang, type Lang } from "../i18n";
import { useStore } from "../lib/store";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../theme/tokens";
import { Brain, Moon, Zap } from "lucide-react-native";
import { notifySuccess, tapLight, tapMedium } from "../lib/haptics";
import {
  Button,
  Card,
  Field,
  HintCard,
  SectionHeader,
  Slider,
  TextArea,
} from "../components/ui";
import { DistortionPicker } from "../components/DistortionPicker";
import { DeepDiveModal } from "../components/DeepDiveModal";
import { KnotModal } from "../components/KnotModal";
import {
  PendingThoughtsModal,
  pendingThoughtsOf,
} from "../components/PendingThoughtsModal";

const STR = {
  tr: {
    hint1: "Seni sarsan olayı kısaca yaz, hissettiğin duyguları seç ve şiddetini işaretle.",
    hint2: "Aklından geçen düşünceyi OLDUĞU GİBİ yaz; hangi düşünce tuzağına benzediğini seç (kartlardaki ? işaretinde örnekler var).",
    hint3: "'Bir arkadaşın söyleseydi ne derdin?' — rasyonel cevabını yaz ve inancını yeniden puanla. Düşüş, senin toplanmış kanıtındır.",
    hint4: "Kafan çok karışıksa hiçbirini yapma: üstteki “Kafan mı karıştı?” kapısından her şeyi dök, ayırmayı uygulama yapar.",
    knotTitle: "Kafan mı karıştı?",
    knotSub: "Her şeyi dök — ayırmayı ben yaparım. Hiçbir şey seçmene gerek yok.",
    pending: "işlenmemiş düşünce bekliyor",
    work: "çalış →",
    lowOn: "Düşük enerji günü — açık",
    lowOff: "Bugün enerjim düşük",
    lowOnSub: "Sadece olay ve tek bir düşünce yeter. Gerisi opsiyonel.",
    lowOffSub: "Formu %10'a indir. Suçluluk yok.",
    event: "Olay", eventHint: "tetikleyen durum",
    eventPh: "Kısaca, olduğu gibi. Örn: Mesajıma cevap gelmedi.",
    emotion: "Duygu", emotionHint: "ne hissettin",
    thought: "Düşünce", thoughtHint: "aklından ne geçti",
    remove: "kaldır",
    thoughtPh: "Kafandan tam olarak ne geçtiyse. Örn: Kimse beni ciddiye almıyor.",
    belief: "Bu düşünceye ne kadar inanıyorsun?",
    coreN: "çekirdek inanç · {n} katman",
    deep: "Derine in",
    deepSub: "Bu düşüncenin altında ne var? (dikey ok)",
    whichTrap: "Bu düşünce hangisine benziyor?",
    rational: "Rasyonel cevap", rationalHint: "daha dengeli, kanıta dayalı",
    rationalPh: "Bir arkadaşın bunu söyleseydi ne derdin?",
    beliefNow: "Şimdi o düşünceye ne kadar inanıyorsun?",
    oneMore: "+ Bir düşünce daha",
    rerate: "Yeniden puanla", rerateHint: "çalışmadan sonra",
    rerateBody: "Rasyonel cevabını yazdın. Şimdi aynı duygulara tekrar bak — şu an ne şiddette?",
    before: "önce",
    saveBtn: "Kaydet",
    savedTitle: "Kaydedildi.",
    savedLow: "Yarım da olsa kayıt kayıttır. Bugün bu yeterli.",
    savedFull: "Bir düşünceyi kağıda döktün — beynin artık onunla yüzleşebilir.",
    dumpEvent: "Zihin dökümü",
  },
  en: {
    hint1: "Briefly write what shook you, pick the feelings and mark their intensity.",
    hint2: "Write the thought EXACTLY as it ran through your head; pick which thinking trap it resembles (the ? on each card has examples).",
    hint3: "'What would you tell a friend who said this?' — write your rational response and re-rate your belief. The drop is your collected evidence.",
    hint4: "If your head is a mess, skip all of this: use the “Head all tangled?” door above, dump everything, and the app does the sorting.",
    knotTitle: "Head all tangled?",
    knotSub: "Dump everything — I'll do the sorting. You don't have to choose a thing.",
    pending: "unworked thought(s) waiting",
    work: "work →",
    lowOn: "Low energy day — on",
    lowOff: "Low energy today",
    lowOnSub: "Just the event and a single thought is enough. The rest is optional.",
    lowOffSub: "Shrink the form to 10%. No guilt.",
    event: "Event", eventHint: "what triggered it",
    eventPh: "Briefly, as it happened. E.g., No reply to my message.",
    emotion: "Feeling", emotionHint: "what you felt",
    thought: "Thought", thoughtHint: "what went through your head",
    remove: "remove",
    thoughtPh: "Exactly what crossed your mind. E.g., Nobody takes me seriously.",
    belief: "How much do you believe this thought?",
    coreN: "core belief · {n} layers",
    deep: "Dig deeper",
    deepSub: "What sits under this thought? (downward arrow)",
    whichTrap: "Which trap does this thought resemble?",
    rational: "Rational response", rationalHint: "more balanced, evidence-based",
    rationalPh: "What would you tell a friend who said this?",
    beliefNow: "How much do you believe that thought now?",
    oneMore: "+ One more thought",
    rerate: "Re-rate", rerateHint: "after the work",
    rerateBody: "You wrote your rational response. Now look at the same feelings again — how intense are they right now?",
    before: "before",
    saveBtn: "Save",
    savedTitle: "Saved.",
    savedLow: "Half an entry is still an entry. That's enough for today.",
    savedFull: "You put a thought on paper — now your brain can face it.",
    dumpEvent: "Mind dump",
  },
} as const;

function emotionPresets(lang: Lang): string[] {
  return lang === "tr"
    ? ["Kaygı", "Üzüntü", "Öfke", "Utanç", "Suçluluk", "Korku", "Panik", "Yalnızlık", "Çaresizlik", "Umutsuzluk", "Hayal kırıklığı", "Boşluk"]
    : ["Anxiety", "Sadness", "Anger", "Shame", "Guilt", "Fear", "Panic", "Loneliness", "Helplessness", "Hopelessness", "Disappointment", "Emptiness"];
}

function newThought(): AutomaticThought {
  return {
    id: uid(),
    text: "",
    beliefBefore: 70,
    distortions: [],
    rationalResponse: "",
    beliefAfter: undefined,
  };
}

export function NewEntry({ onSaved }: { onSaved: () => void }) {
  const { addLog, removeLog, logs } = useStore();
  const lang = useLang();
  const L = STR[lang];
  const EMOTION_PRESETS = emotionPresets(lang);
  const [lowEnergy, setLowEnergy] = useState(false);
  const [event, setEvent] = useState("");
  const [emotions, setEmotions] = useState<Emotion[]>([]);
  const [thoughts, setThoughts] = useState<AutomaticThought[]>([newThought()]);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  // Pending thought carried in from the queue: removed from its source log only after a successful save.
  const [pendingSource, setPendingSource] = useState<{ logId: string; thoughtId: string } | null>(null);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (savedTimer.current) clearTimeout(savedTimer.current);
  }, []);
  const [divingId, setDivingId] = useState<string | null>(null);
  const [knotOpen, setKnotOpen] = useState(false);
  const [pendingOpen, setPendingOpen] = useState(false);

  const pendingCount = pendingThoughtsOf(logs).length;

  const divingThought = thoughts.find((t) => t.id === divingId);

  function toggleEmotion(name: string) {
    tapLight();
    setEmotions((prev) =>
      prev.some((e) => e.name === name)
        ? prev.filter((e) => e.name !== name)
        : [...prev, { name, before: 60 }]
    );
  }

  function setEmotionValue(name: string, before: number) {
    setEmotions((prev) => prev.map((e) => (e.name === name ? { ...e, before } : e)));
  }

  function setEmotionAfter(name: string, after: number) {
    setEmotions((prev) => prev.map((e) => (e.name === name ? { ...e, after } : e)));
  }

  function updateThought(id: string, patch: Partial<AutomaticThought>) {
    setThoughts((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  function toggleDistortion(thoughtId: string, dId: string) {
    setThoughts((prev) =>
      prev.map((t) =>
        t.id === thoughtId
          ? {
              ...t,
              distortions: t.distortions.includes(dId)
                ? t.distortions.filter((x) => x !== dId)
                : [...t.distortions, dId],
            }
          : t
      )
    );
  }

  const canSave = event.trim().length > 0 || thoughts.some((t) => t.text.trim());

  // Burns'ün kapanış adımı: rasyonel cevap yazıldıysa duyguları yeniden puanlat
  const showReRate =
    !lowEnergy &&
    emotions.length > 0 &&
    thoughts.some((t) => t.rationalResponse.trim().length > 0);

  async function handleSave() {
    if (saving) return;
    setSaving(true);
    try {
      const log: MoodLog = {
        id: uid(),
        createdAt: Date.now(),
        event: event.trim(),
        // A re-rate slider left untouched means "unchanged", not "missing".
        emotions: showReRate
          ? emotions.map((e) => ({ ...e, after: e.after ?? e.before }))
          : emotions,
        thoughts: thoughts
          .filter((t) => t.text.trim().length > 0)
          .map((t) =>
            t.rationalResponse.trim()
              ? { ...t, beliefAfter: t.beliefAfter ?? t.beliefBefore }
              : t
          ),
        lowEnergy,
      };
      await addLog(log);
      if (pendingSource) {
        const src = logs.find((l) => l.id === pendingSource.logId);
        if (src) {
          const rest = src.thoughts.filter((t) => t.id !== pendingSource.thoughtId);
          if (rest.length === 0 && src.emotions.length === 0) await removeLog(src.id);
          else await addLog({ ...src, thoughts: rest });
        }
        setPendingSource(null);
      }
      notifySuccess();
      setSaved(true);
      savedTimer.current = setTimeout(() => {
        resetForm();
        onSaved();
      }, 1100);
    } finally {
      setSaving(false);
    }
  }

  function resetForm() {
    setSaved(false);
    setLowEnergy(false);
    setEvent("");
    setEmotions([]);
    setThoughts([newThought()]);
    setPendingSource(null);
  }

  if (saved) {
    return (
      <View className="flex-1 items-center justify-center gap-4 px-10">
        <Animated.View entering={popEnter()}>
          <View className="h-16 w-16 items-center justify-center rounded-full bg-sage-500/15">
            <Text className="text-2xl text-sage-400">✓</Text>
          </View>
        </Animated.View>
        <Text className="font-inter-semibold text-lg text-fog-100">
          {L.savedTitle}
        </Text>
        <Text className="text-center font-inter text-sm leading-relaxed text-fog-500">
          {lowEnergy ? L.savedLow : L.savedFull}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <ScrollView showsVerticalScrollIndicator={false}
        className="flex-1"
        contentContainerClassName="gap-5 px-4 pb-32 pt-2"
        keyboardShouldPersistTaps="handled"
      >
        <HintCard steps={[L.hint1, L.hint2, L.hint3, L.hint4]} />

        {/* Sıfır kararlı kriz kapısı: Düğüm Çözücü */}
        <Pressable
          onPress={() => {
            tapMedium();
            setKnotOpen(true);
          }}
          className="flex-row items-center gap-3.5 rounded-3xl border border-sage-600/40 bg-sage-500/10 p-4"
        >
          <View className="h-10 w-10 items-center justify-center rounded-full bg-sage-500/20">
            <Brain size={19} color={colors.sage300} strokeWidth={1.8} />
          </View>
          <View className="flex-1">
            <Text className="font-inter-medium text-sm text-fog-100">
              {L.knotTitle}
            </Text>
            <Text className="mt-0.5 font-inter text-xs text-fog-600">
              {L.knotSub}
            </Text>
          </View>
        </Pressable>

        {/* Bekleyen düşünceler kuyruğu */}
        {pendingCount > 0 ? (
          <Pressable
            onPress={() => {
              tapLight();
              setPendingOpen(true);
            }}
            className="flex-row items-center gap-3 rounded-2xl border border-line bg-ink-850/70 px-4 py-3"
          >
            <View className="h-6 min-w-6 items-center justify-center rounded-full bg-sage-500/15 px-1.5">
              <Text
                className="font-inter-semibold text-[12px] text-sage-400"
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {pendingCount}
              </Text>
            </View>
            <Text className="flex-1 font-inter-medium text-[13px] text-fog-300">
              {L.pending}
            </Text>
            <Text className="font-inter text-[12px] text-fog-600">{L.work}</Text>
          </Pressable>
        ) : null}

        {/* Düşük enerji modu */}
        <Pressable
          onPress={() => {
            tapMedium();
            setLowEnergy((v) => !v);
          }}
          className={cx(
            "flex-row items-center gap-3.5 rounded-3xl border p-4",
            lowEnergy ? "border-amber/40 bg-amber/10" : "border-line bg-ink-850"
          )}
        >
          <View
            className={cx(
              "h-10 w-10 items-center justify-center rounded-full",
              lowEnergy ? "bg-amber/20" : "bg-ink-800"
            )}
          >
            {lowEnergy ? (
              <Moon size={18} color={colors.amber} strokeWidth={1.8} />
            ) : (
              <Zap size={18} color={colors.fog500} strokeWidth={1.8} />
            )}
          </View>
          <View className="flex-1">
            <Text className="font-inter-medium text-sm text-fog-100">
              {lowEnergy ? L.lowOn : L.lowOff}
            </Text>
            <Text className="mt-0.5 font-inter text-xs text-fog-600">
              {lowEnergy ? L.lowOnSub : L.lowOffSub}
            </Text>
          </View>
          <View
            className={cx(
              "h-7 w-12 justify-center rounded-full px-0.5",
              lowEnergy ? "bg-amber" : "bg-ink-700"
            )}
          >
            <View
              className={cx(
                "h-6 w-6 rounded-full bg-ink-950",
                lowEnergy ? "self-end" : "self-start"
              )}
            />
          </View>
        </Pressable>

        {/* 01 — Olay */}
        <Card>
          <SectionHeader index="01" title={L.event} hint={L.eventHint} />
          <TextArea
            value={event}
            onChangeText={setEvent}
            placeholder={L.eventPh}
          />
        </Card>

        {/* 02 — Duygular */}
        <Card>
          <SectionHeader index="02" title={L.emotion} hint={L.emotionHint} />
          <View className="flex-row flex-wrap gap-2">
            {EMOTION_PRESETS.map((name) => {
              const on = emotions.some((e) => e.name === name);
              return (
                <Pressable
                  key={name}
                  onPress={() => toggleEmotion(name)}
                  className={cx(
                    "rounded-full border px-3.5 py-2",
                    on ? "border-clay/50 bg-clay/15" : "border-line bg-ink-900"
                  )}
                >
                  <Text
                    className={cx(
                      "font-inter-medium text-[13px]",
                      on ? "text-fog-100" : "text-fog-500"
                    )}
                  >
                    {name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {emotions.length > 0 ? (
            <View className="mt-4 gap-3.5 border-t border-line pt-4">
              {emotions.map((e) => (
                <View key={e.name}>
                  <Text className="mb-1 font-inter-medium text-xs text-fog-500">
                    {e.name}
                  </Text>
                  <Slider
                    accent="clay"
                    value={e.before}
                    onChange={(v) => setEmotionValue(e.name, v)}
                  />
                </View>
              ))}
            </View>
          ) : null}
        </Card>

        {/* 03 — Otomatik düşünceler */}
        <View className="gap-4">
          {thoughts.map((t, i) => (
            <Card key={t.id} className="gap-4">
              <View className="flex-row items-center justify-between">
                <SectionHeader
                  index="03"
                  title={thoughts.length > 1 ? `${L.thought} ${i + 1}` : L.thought}
                  hint={L.thoughtHint}
                />
                {thoughts.length > 1 ? (
                  <Pressable
                    onPress={() =>
                      setThoughts((prev) => prev.filter((x) => x.id !== t.id))
                    }
                    hitSlop={8}
                    className="-mt-3"
                  >
                    <Text className="font-inter text-xs text-fog-600">{L.remove}</Text>
                  </Pressable>
                ) : null}
              </View>

              <TextArea
                value={t.text}
                onChangeText={(text) => updateThought(t.id, { text })}
                placeholder={L.thoughtPh}
              />

              <Field label={L.belief}>
                <Slider
                  value={t.beliefBefore}
                  onChange={(v) => updateThought(t.id, { beliefBefore: v })}
                />
              </Field>

              {!lowEnergy && t.text.trim() ? (
                <Pressable
                  onPress={() => {
                    tapLight();
                    setDivingId(t.id);
                  }}
                  className={cx(
                    "flex-row items-center justify-between rounded-2xl border px-4 py-3",
                    t.deepDive?.length
                      ? "border-sage-600/40 bg-sage-500/10"
                      : "border-line bg-ink-900"
                  )}
                >
                  <View className="flex-1 pr-3">
                    {t.deepDive?.length ? (
                      <>
                        <Text className="font-inter text-[11px] text-fog-600">
                          {L.coreN.replace("{n}", String(t.deepDive.length))}
                        </Text>
                        <Text className="mt-0.5 font-inter-medium text-[13px] text-sage-400">
                          “{t.deepDive[t.deepDive.length - 1]}”
                        </Text>
                      </>
                    ) : (
                      <>
                        <Text className="font-inter-medium text-[13px] text-fog-300">
                          {L.deep}
                        </Text>
                        <Text className="mt-0.5 font-inter text-[11px] text-fog-600">
                          {L.deepSub}
                        </Text>
                      </>
                    )}
                  </View>
                  <Text className="font-inter text-fog-600">⤵</Text>
                </Pressable>
              ) : null}

              {!lowEnergy ? (
                <>
                  <View>
                    <Text className="mb-2 font-inter-medium text-sm text-fog-300">
                      {L.whichTrap}
                    </Text>
                    <DistortionPicker
                      selected={t.distortions}
                      onToggle={(dId) => toggleDistortion(t.id, dId)}
                    />
                  </View>

                  <Field label={L.rational} hint={L.rationalHint}>
                    <TextArea
                      value={t.rationalResponse}
                      onChangeText={(text) =>
                        updateThought(t.id, { rationalResponse: text })
                      }
                      placeholder={L.rationalPh}
                    />
                  </Field>

                  {t.rationalResponse.trim() ? (
                    <Field label={L.beliefNow}>
                      <Slider
                        accent="sage"
                        value={t.beliefAfter ?? t.beliefBefore}
                        onChange={(v) => updateThought(t.id, { beliefAfter: v })}
                      />
                    </Field>
                  ) : null}
                </>
              ) : null}
            </Card>
          ))}

          {!lowEnergy ? (
            <Button
              variant="subtle"
              label={L.oneMore}
              onPress={() => setThoughts((prev) => [...prev, newThought()])}
            />
          ) : null}
        </View>

        {/* 04 — Duyguları yeniden puanla (Burns'ün kapanış adımı) */}
        {showReRate ? (
          <Card>
            <SectionHeader index="04" title={L.rerate} hint={L.rerateHint} />
            <Text className="mb-4 font-inter text-[13px] leading-relaxed text-fog-500">
              {L.rerateBody}
            </Text>
            <View className="gap-3.5">
              {emotions.map((e) => (
                <View key={e.name}>
                  <View className="mb-1 flex-row items-baseline justify-between">
                    <Text className="font-inter-medium text-xs text-fog-500">
                      {e.name}
                    </Text>
                    <Text
                      className="font-inter text-[11px] text-fog-600"
                      style={{ fontVariant: ["tabular-nums"] }}
                    >
                      {L.before} {pct(e.before, lang)}
                    </Text>
                  </View>
                  <Slider
                    accent="sage"
                    value={e.after ?? e.before}
                    onChange={(v) => setEmotionAfter(e.name, v)}
                  />
                </View>
              ))}
            </View>
          </Card>
        ) : null}
      </ScrollView>

      {/* Sabit kaydet çubuğu */}
      <View className="absolute inset-x-0 bottom-0 bg-ink-950 px-4 pb-2 pt-2">
        {/* Soft fade so scrolled content disappears under the bar instead of colliding with it */}
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(7,9,13,0)", "rgba(7,9,13,1)"]}
          style={{ position: "absolute", left: 0, right: 0, top: -28, height: 28 }}
        />
        <Button label={L.saveBtn} disabled={!canSave || saving} onPress={handleSave} />
      </View>

      {/* Bekleyen düşünceler */}
      <PendingThoughtsModal
        visible={pendingOpen}
        onClose={() => setPendingOpen(false)}
        onPick={(thought, sourceLogId) => {
          setEvent(L.dumpEvent);
          setThoughts([{ ...newThought(), text: thought.text }]);
          setPendingSource({ logId: sourceLogId, thoughtId: thought.id });
        }}
      />

      {/* Düğüm Çözücü */}
      <KnotModal
        visible={knotOpen}
        onClose={() => setKnotOpen(false)}
        onWorkThought={(thoughtText) => {
          // Döküm sonrası "şimdi çalış": form o düşünceyle önden doldurulur
          setEvent(L.dumpEvent);
          setThoughts([{ ...newThought(), text: thoughtText }]);
        }}
      />

      {/* Dikey ok modalı */}
      <DeepDiveModal
        visible={divingId != null}
        thoughtText={divingThought?.text ?? ""}
        initialChain={divingThought?.deepDive}
        onSave={(chain) => {
          if (divingId) updateThought(divingId, { deepDive: chain });
        }}
        onClose={() => setDivingId(null)}
      />
    </View>
  );
}
