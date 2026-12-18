import { useState } from "react";
import { Alert, Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { X, Waves, Scale } from "lucide-react-native";
import { cardEnter } from "../lib/motion";
import type { Habit, HabitEvent } from "../types";
import { uid, cx } from "../lib/utils";
import { useStore } from "../lib/store";
import { confirmDestructive } from "../lib/confirm";
import { useLang, type Lang } from "../i18n";
import { colors } from "../theme/tokens";
import { notifySuccess, tapLight, tapMedium } from "../lib/haptics";
import { CBAModal } from "../components/CBAModal";
import {
  Button,
  Card,
  EmptyState,
  Field,
  HintCard,
  Pill,
  PressableScale,
  SectionHeader,
  TextArea,
} from "../components/ui";

/**
 * Alışkanlık Döngüsü — kur (build) / kır (break).
 * STREAK YOK (kayma anında birikimi sıfırlayan utanç makinesi) — yerine:
 * toplam oy, direnme oranı, 7 günlük aktivite noktaları. Kayma = veri.
 * Bilimsel eşleme: docs/METHODS.md "Kaynak 2".
 */

const STR = {
  tr: {
    hint1: "Kur: kazanmak istediğin alışkanlığı bir kimliğe bağla ('ben ... biriyim') ve 2 dakikalık ilk adımı belirle. Her 'Yaptım', o kimliğe bir oy.",
    hint2: "Kır: bırakmak istediğin şeyin tetikleyicisini ve yerine koyacağın tepkiyi yaz. Dürtü gelince 'Dürtü anı'nı aç — dalga geçene kadar sörf yap.",
    hint3: "Kayma olursa utanç yok: tek soru sorarız — tetikleyici neydi? O veri, döngünün haritasını çıkarır. Zincir/streak yok; oylar birikir, asla sıfırlanmaz.",
    newBtn: "+ Yeni döngü",
    cba: "Fayda-maliyet analizi",
    cbaSub: "bu alışkanlık sana ne veriyor, neye mal oluyor?",
    emptyTitle: "Henüz döngü yok.",
    emptyBody: "Kazanmak istediğin bir alışkanlık ya da kırmak istediğin bir bağımlılık ekle. Streak yok, utanç yok — sadece oylar ve veri.",
    build: "Kur",
    buildDesc: "kazanmak istediğim bir alışkanlık",
    brk: "Kır",
    brkDesc: "bırakmak istediğim bir alışkanlık / bağımlılık",
    name: "Alışkanlık",
    namePhBuild: "Örn: Her gün yürüyüş",
    namePhBreak: "Örn: Gece telefon kaydırmak",
    identity: "Kim olmak istiyorsun?",
    identityHint: "her eylem bu kişiye bir oy",
    identityPhBuild: "Örn: Ben hareket eden biriyim.",
    identityPhBreak: "Örn: Ben uykusuna sahip çıkan biriyim.",
    cueBuild: "Neyin ardından?",
    cueBuildHint: "mevcut bir rutine bağla",
    cueBuildPh: "Örn: Sabah kahvemi koyduktan sonra",
    planBuild: "İlk 2 dakikalık adım?",
    planBuildHint: "utanç verecek kadar küçük",
    planBuildPh: "Örn: Sadece ayakkabılarımı giyip kapıdan çıkmak",
    cueBreak: "Bilinen tetikleyicin?",
    cueBreakHint: "dürtü genelde ne zaman geliyor",
    cueBreakPh: "Örn: Gece yatakta yalnız kalınca",
    planBreak: "Yerine ne yapacaksın?",
    planBreakHint: "ikame tepki — boşluk boş kalmaz",
    planBreakPh: "Örn: Telefonu salona bırak, 10 derin nefes",
    create: "Döngüyü kur",
    cancel: "Vazgeç",
    delTitle: "Döngüyü sil",
    delBody: "Bu döngüyü ve tüm kaydını silmek istediğine emin misin?",
    del: "Sil",
    delSmall: "sil",
    didIt: "Bugün yaptım",
    urgeBtn: "Dürtü anı",
    thisWeek: "bu hafta",
    total: "toplam oy",
    resistRate: "direnme oranı",
    urges: "dürtü",
    triggers: "TETİKLEYİCİ HARİTASI",
    // Dürtü anı
    urgeTitle: "Dürtü anı",
    surf: "Dürtü bir dalgadır — tepe yapar, kırılır ve iner. Şu an karar vermek zorunda değilsin; sadece dalganın geçişini izle.",
    yourPlan: "SENİN PLANIN",
    resisted: "Direndim",
    lapsed: "Oldu",
    resistedMsg: "Bir oy daha. Sessiz başarılarına işlendi.",
    whatTrigger: "Tetikleyici neydi?",
    triggerNote: "Utanç yok — bu sadece veri. Döngünün haritasını çıkarıyoruz.",
    saveLapse: "Veriyi kaydet",
    lapseSaved: "Kaydedildi. Kayma, nüks değildir — yarın oylamaya devam.",
  },
  en: {
    hint1: "Build: tie the habit you want to an identity ('I am someone who ...') and set a 2-minute first step. Every 'Did it' is a vote for that person.",
    hint2: "Break: write the trigger of what you want to quit and the response you'll put in its place. When the urge hits, open 'Urge moment' — surf until the wave passes.",
    hint3: "If you lapse, no shame: we ask one question — what was the trigger? That data maps your loop. No chains, no streaks; votes accumulate and never reset.",
    newBtn: "+ New loop",
    cba: "Cost-benefit analysis",
    cbaSub: "what does this habit give you — and cost you?",
    emptyTitle: "No loops yet.",
    emptyBody: "Add a habit you want to build or an addiction you want to break. No streaks, no shame — just votes and data.",
    build: "Build",
    buildDesc: "a habit I want to gain",
    brk: "Break",
    brkDesc: "a habit / addiction I want to quit",
    name: "Habit",
    namePhBuild: "E.g., Daily walk",
    namePhBreak: "E.g., Late-night phone scrolling",
    identity: "Who do you want to become?",
    identityHint: "every action is a vote for this person",
    identityPhBuild: "E.g., I am someone who moves.",
    identityPhBreak: "E.g., I am someone who protects their sleep.",
    cueBuild: "After what?",
    cueBuildHint: "stack it on an existing routine",
    cueBuildPh: "E.g., After I pour my morning coffee",
    planBuild: "The 2-minute first step?",
    planBuildHint: "embarrassingly small",
    planBuildPh: "E.g., Just put on my shoes and step outside",
    cueBreak: "Your known trigger?",
    cueBreakHint: "when does the urge usually come",
    cueBreakPh: "E.g., Alone in bed at night",
    planBreak: "What will you do instead?",
    planBreakHint: "replacement response — the gap never stays empty",
    planBreakPh: "E.g., Leave the phone in the living room, 10 deep breaths",
    create: "Set up the loop",
    cancel: "Cancel",
    delTitle: "Delete loop",
    delBody: "Are you sure you want to delete this loop and all its history?",
    del: "Delete",
    delSmall: "delete",
    didIt: "Did it today",
    urgeBtn: "Urge moment",
    thisWeek: "this week",
    total: "total votes",
    resistRate: "resist rate",
    urges: "urges",
    triggers: "TRIGGER MAP",
    urgeTitle: "Urge moment",
    surf: "An urge is a wave — it crests, breaks, and falls. You don't have to decide anything right now; just watch the wave pass.",
    yourPlan: "YOUR PLAN",
    resisted: "I resisted",
    lapsed: "It happened",
    resistedMsg: "One more vote. Filed into your silent victories.",
    whatTrigger: "What was the trigger?",
    triggerNote: "No shame — this is just data. We're mapping the loop.",
    saveLapse: "Save the data",
    lapseSaved: "Saved. A lapse is not a relapse — back to voting tomorrow.",
  },
} as const;

type L10n = (typeof STR)["tr"] | (typeof STR)["en"];

function triggerChips(lang: Lang): string[] {
  return lang === "tr"
    ? ["Yalnızlık", "Stres", "Can sıkıntısı", "Yorgunluk", "Açlık", "Sosyal ortam", "Telefon/ekran", "Gece"]
    : ["Loneliness", "Stress", "Boredom", "Tiredness", "Hunger", "Social setting", "Phone/screen", "Late night"];
}

const DAY = 86_400_000;

function dayStart(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function Habits() {
  const { habits, upsertHabit, removeHabit } = useStore();
  const lang = useLang();
  const L = STR[lang];
  const [creating, setCreating] = useState(false);
  const [urgeHabitId, setUrgeHabitId] = useState<string | null>(null);
  const [cbaOpen, setCbaOpen] = useState(false);

  const urgeHabit = habits.find((h) => h.id === urgeHabitId);

  function confirmDelete(id: string) {
    confirmDestructive({
      title: L.delTitle,
      body: L.delBody,
      cancel: L.cancel,
      confirm: L.del,
      onConfirm: () => removeHabit(id),
    });
  }

  async function addEvent(habit: Habit, kind: HabitEvent["kind"], trigger?: string) {
    const ev: HabitEvent = { id: uid(), at: Date.now(), kind, trigger };
    await upsertHabit({ ...habit, log: [...habit.log, ev] });
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      className="flex-1"
      contentContainerClassName="gap-5 px-4 pb-28 pt-2"
      keyboardShouldPersistTaps="handled"
    >
      <HintCard steps={[L.hint1, L.hint2, L.hint3]} />

      <CBAModal visible={cbaOpen} onClose={() => setCbaOpen(false)} />

      <Pressable
        onPress={() => {
          tapLight();
          setCbaOpen(true);
        }}
        className="flex-row items-center gap-3 rounded-2xl border border-line bg-ink-850/70 px-4 py-3"
      >
        <Scale size={18} color={colors.fog500} strokeWidth={1.8} />
        <View className="flex-1">
          <Text className="font-inter-medium text-[13px] text-fog-300">{L.cba}</Text>
          <Text className="mt-0.5 font-inter text-[11px] text-fog-600">{L.cbaSub}</Text>
        </View>
      </Pressable>

      {creating ? (
        <NewHabitForm
          L={L}
          onCancel={() => setCreating(false)}
          onSave={async (h) => {
            await upsertHabit(h);
            notifySuccess();
            setCreating(false);
          }}
        />
      ) : (
        <Button label={L.newBtn} onPress={() => setCreating(true)} />
      )}

      {habits.length === 0 && !creating ? (
        <EmptyState title={L.emptyTitle} body={L.emptyBody} />
      ) : null}

      {habits.map((habit, i) => (
        <Animated.View key={habit.id} entering={cardEnter(i)}>
          <HabitCard
            L={L}
            habit={habit}
            onDone={async () => {
              tapMedium();
              await addEvent(habit, "done");
            }}
            onUrge={() => {
              tapMedium();
              setUrgeHabitId(habit.id);
            }}
            onDelete={() => confirmDelete(habit.id)}
          />
        </Animated.View>
      ))}

      {urgeHabit ? (
        <UrgeModal
          L={L}
          lang={lang}
          habit={urgeHabit}
          onClose={() => setUrgeHabitId(null)}
          onResisted={async () => {
            await addEvent(urgeHabit, "resisted");
            notifySuccess();
          }}
          onLapse={async (trigger) => {
            await addEvent(urgeHabit, "lapse", trigger);
          }}
        />
      ) : null}
    </ScrollView>
  );
}

/* ---------- Alışkanlık kartı ---------- */

function HabitCard({
  L,
  habit,
  onDone,
  onUrge,
  onDelete,
}: {
  L: L10n;
  habit: Habit;
  onDone: () => void;
  onUrge: () => void;
  onDelete: () => void;
}) {
  const isBuild = habit.type === "build";
  const now = Date.now();
  const weekAgo = dayStart(now) - 6 * DAY;

  const weekCount = habit.log.filter(
    (e) => e.at >= weekAgo && (isBuild ? e.kind === "done" : e.kind === "resisted")
  ).length;
  const totalVotes = habit.log.filter((e) =>
    isBuild ? e.kind === "done" : e.kind === "resisted"
  ).length;
  const urgeCount = habit.log.filter(
    (e) => e.kind === "resisted" || e.kind === "lapse"
  ).length;
  const resistRate =
    urgeCount > 0
      ? Math.round(
          (habit.log.filter((e) => e.kind === "resisted").length / urgeCount) * 100
        )
      : null;

  // Son 7 gün aktivite noktaları (streak DEĞİL — sadece görünürlük)
  const dots = Array.from({ length: 7 }, (_, i) => {
    const d0 = dayStart(now) - (6 - i) * DAY;
    const evs = habit.log.filter((e) => e.at >= d0 && e.at < d0 + DAY);
    if (evs.length === 0) return "none";
    if (!isBuild && evs.some((e) => e.kind === "lapse")) return "lapse";
    return "vote";
  });

  // Tetikleyici haritası (kır)
  const triggerCounts = new Map<string, number>();
  for (const e of habit.log)
    if (e.kind === "lapse" && e.trigger)
      triggerCounts.set(e.trigger, (triggerCounts.get(e.trigger) ?? 0) + 1);
  const topTriggers = [...triggerCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  return (
    <Card className="gap-3.5">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className="font-inter-semibold text-[16px] leading-snug text-fog-100">
            {habit.name}
          </Text>
          {habit.identity ? (
            <Text className="mt-1 font-inter text-[12px] italic leading-snug text-sage-400">
              {habit.identity}
            </Text>
          ) : null}
        </View>
        <View className="items-end gap-2">
          <Pill tone={isBuild ? "sage" : "amber"}>
            {isBuild ? L.build : L.brk}
          </Pill>
          <Pressable onPress={onDelete} hitSlop={8}>
            <Text className="font-inter text-xs text-fog-600">{L.delSmall}</Text>
          </Pressable>
        </View>
      </View>

      {/* 7 gün noktaları + istatistik */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row gap-1.5">
          {dots.map((d, i) => (
            <View
              key={i}
              className={cx(
                "h-2.5 w-2.5 rounded-full",
                d === "none" && "bg-ink-700",
                d === "vote" && "bg-sage-500",
                d === "lapse" && "bg-clay"
              )}
            />
          ))}
        </View>
        <Text
          className="font-inter text-[11px] text-fog-600"
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {isBuild
            ? `${L.thisWeek} ${weekCount} · ${L.total} ${totalVotes}`
            : resistRate != null
            ? `${L.resistRate} %${resistRate} · ${urgeCount} ${L.urges}`
            : `${L.total} ${totalVotes}`}
        </Text>
      </View>

      {/* Tetikleyici haritası */}
      {!isBuild && topTriggers.length > 0 ? (
        <View className="rounded-2xl bg-ink-900 px-4 py-3">
          <Text className="mb-1.5 font-inter-semibold text-[10px] tracking-widest text-fog-600">
            {L.triggers}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {topTriggers.map(([t, n]) => (
              <Pill key={t} tone="clay">
                {t} · {n}×
              </Pill>
            ))}
          </View>
        </View>
      ) : null}

      {isBuild ? (
        <Button label={L.didIt} onPress={onDone} />
      ) : (
        <Button variant="subtle" label={L.urgeBtn} onPress={onUrge} />
      )}
    </Card>
  );
}

/* ---------- Dürtü Anı (urge surfing) ---------- */

function UrgeModal({
  L,
  lang,
  habit,
  onClose,
  onResisted,
  onLapse,
}: {
  L: L10n;
  lang: Lang;
  habit: Habit;
  onClose: () => void;
  onResisted: () => Promise<void>;
  onLapse: (trigger?: string) => Promise<void>;
}) {
  const [phase, setPhase] = useState<"surf" | "lapse" | "resistedDone" | "lapseDone">(
    "surf"
  );
  const [trigger, setTrigger] = useState<string | null>(null);
  const [customTrigger, setCustomTrigger] = useState("");

  function close() {
    setPhase("surf");
    setTrigger(null);
    setCustomTrigger("");
    onClose();
  }

  return (
    <Modal visible transparent animationType="slide" onRequestClose={close}>
      <View className="flex-1 bg-ink-950/95">
        <View className="mx-auto w-full max-w-md flex-1 px-6 pt-16">
          <View className="mb-6 flex-row items-center justify-between">
            <SectionHeader title={L.urgeTitle} />
            <Pressable
              onPress={close}
              hitSlop={10}
              className="-mt-3 h-9 w-9 items-center justify-center rounded-full bg-ink-800"
            >
              <X size={16} color={colors.fog500} />
            </Pressable>
          </View>

          {phase === "surf" ? (
            <View className="flex-1">
              <View className="mb-6 items-center">
                <Waves size={40} color={colors.sage400} strokeWidth={1.5} />
              </View>
              <Text className="mb-2 text-center font-display text-[22px] leading-tight text-fog-50">
                {habit.name}
              </Text>
              {habit.identity ? (
                <Text className="mb-5 text-center font-inter text-[14px] italic text-sage-400">
                  {habit.identity}
                </Text>
              ) : null}
              <Text className="mb-5 text-center font-inter text-[15px] leading-relaxed text-fog-300">
                {L.surf}
              </Text>

              {habit.plan ? (
                <View className="mb-6 rounded-2xl border border-sage-600/40 bg-sage-500/10 px-4 py-3">
                  <Text className="mb-1 font-inter-semibold text-[10px] tracking-widest text-sage-400">
                    {L.yourPlan}
                  </Text>
                  <Text className="font-inter text-[14px] leading-relaxed text-fog-100">
                    {habit.plan}
                  </Text>
                </View>
              ) : null}

              <View className="mt-auto gap-3 pb-10">
                <Button
                  label={L.resisted}
                  onPress={async () => {
                    await onResisted();
                    setPhase("resistedDone");
                  }}
                />
                <Button
                  variant="ghost"
                  label={L.lapsed}
                  onPress={() => setPhase("lapse")}
                />
              </View>
            </View>
          ) : null}

          {phase === "lapse" ? (
            <View className="flex-1">
              <Text className="mb-2 font-inter-bold text-[20px] leading-tight text-fog-50">
                {L.whatTrigger}
              </Text>
              <Text className="mb-5 font-inter text-[13px] leading-relaxed text-fog-500">
                {L.triggerNote}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {triggerChips(lang).map((t) => (
                  <Pressable
                    key={t}
                    onPress={() => {
                      tapLight();
                      setTrigger(trigger === t ? null : t);
                    }}
                    className={cx(
                      "rounded-full border px-3.5 py-2",
                      trigger === t
                        ? "border-clay/50 bg-clay/15"
                        : "border-line bg-ink-900"
                    )}
                  >
                    <Text
                      className={cx(
                        "font-inter-medium text-[13px]",
                        trigger === t ? "text-fog-100" : "text-fog-500"
                      )}
                    >
                      {t}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View className="mt-4">
                <TextArea
                  value={customTrigger}
                  onChangeText={setCustomTrigger}
                  className="min-h-[48px]"
                  placeholder={L.cueBreakPh}
                />
              </View>
              <View className="mt-auto gap-3 pb-10">
                <Button
                  label={L.saveLapse}
                  onPress={async () => {
                    await onLapse(customTrigger.trim() || trigger || undefined);
                    setPhase("lapseDone");
                  }}
                />
              </View>
            </View>
          ) : null}

          {phase === "resistedDone" || phase === "lapseDone" ? (
            <View className="flex-1 items-center justify-center gap-4 px-6 pb-20">
              <View className="h-14 w-14 items-center justify-center rounded-full bg-sage-500/15">
                <Text className="text-xl text-sage-400">
                  {phase === "resistedDone" ? "✓" : "→"}
                </Text>
              </View>
              <Text className="text-center font-inter text-[15px] leading-relaxed text-fog-300">
                {phase === "resistedDone" ? L.resistedMsg : L.lapseSaved}
              </Text>
              <Button variant="ghost" label="OK" onPress={close} />
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

/* ---------- Yeni döngü formu ---------- */

function NewHabitForm({
  L,
  onSave,
  onCancel,
}: {
  L: L10n;
  onSave: (h: Habit) => void;
  onCancel: () => void;
}) {
  const [type, setType] = useState<"build" | "break">("build");
  const [name, setName] = useState("");
  const [identity, setIdentity] = useState("");
  const [cue, setCue] = useState("");
  const [plan, setPlan] = useState("");

  const isBuild = type === "build";

  return (
    <Card className="gap-4">
      {/* Tip seçimi */}
      <View className="flex-row gap-2.5">
        {(["build", "break"] as const).map((t) => {
          const on = type === t;
          const b = t === "build";
          return (
            <PressableScale key={t} onPress={() => setType(t)} className="flex-1">
              <View
                className={cx(
                  "rounded-2xl border px-4 py-3.5",
                  on
                    ? b
                      ? "border-sage-600 bg-sage-500/10"
                      : "border-amber/50 bg-amber/10"
                    : "border-line bg-ink-900"
                )}
              >
                <Text
                  className={cx(
                    "font-inter-semibold text-[15px]",
                    on ? "text-fog-100" : "text-fog-500"
                  )}
                >
                  {b ? L.build : L.brk}
                </Text>
                <Text className="mt-0.5 font-inter text-[11px] leading-snug text-fog-600">
                  {b ? L.buildDesc : L.brkDesc}
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </View>

      <Field label={L.name}>
        <TextArea
          value={name}
          onChangeText={setName}
          autoFocus
          className="min-h-[48px]"
          placeholder={isBuild ? L.namePhBuild : L.namePhBreak}
        />
      </Field>

      <Field label={L.identity} hint={L.identityHint}>
        <TextArea
          value={identity}
          onChangeText={setIdentity}
          className="min-h-[48px]"
          placeholder={isBuild ? L.identityPhBuild : L.identityPhBreak}
        />
      </Field>

      <Field
        label={isBuild ? L.cueBuild : L.cueBreak}
        hint={isBuild ? L.cueBuildHint : L.cueBreakHint}
      >
        <TextArea
          value={cue}
          onChangeText={setCue}
          className="min-h-[48px]"
          placeholder={isBuild ? L.cueBuildPh : L.cueBreakPh}
        />
      </Field>

      <Field
        label={isBuild ? L.planBuild : L.planBreak}
        hint={isBuild ? L.planBuildHint : L.planBreakHint}
      >
        <TextArea
          value={plan}
          onChangeText={setPlan}
          className="min-h-[48px]"
          placeholder={isBuild ? L.planBuildPh : L.planBreakPh}
        />
      </Field>

      <View className="flex-row gap-3">
        <Button variant="ghost" label={L.cancel} onPress={onCancel} className="flex-1" />
        <Button
          label={L.create}
          disabled={!name.trim()}
          className="flex-[2]"
          onPress={() =>
            onSave({
              id: uid(),
              createdAt: Date.now(),
              type,
              name: name.trim(),
              identity: identity.trim() || undefined,
              cue: cue.trim() || undefined,
              plan: plan.trim() || undefined,
              log: [],
            })
          }
        />
      </View>
    </Card>
  );
}
