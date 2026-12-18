import { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { cardEnter } from "../lib/motion";
import type { Experiment } from "../types";
import { uid, formatDate, cx, localeUpper, pct } from "../lib/utils";
import { useLang, type Lang } from "../i18n";
import { useStore } from "../lib/store";
import { confirmDestructive } from "../lib/confirm";
import { notifySuccess, tapLight } from "../lib/haptics";
import {
  scheduleExperimentReminder,
  cancelExperimentReminder,
} from "../lib/notifications";
import {
  Button,
  Card,
  EmptyState,
  Field,
  HintCard,
  Pill,
  SectionHeader,
  Slider,
  TextArea,
} from "../components/ui";

const STR = {
  tr: {
    hint1: "Bir şeyden kaçınmak üzereyken ya da felaket senaryosu dönerken: ne olacağını düşünüyorsan onu YAZ ve mühürle.",
    hint2: "Olay yaşandıktan sonra dön, gerçekte ne olduğunu ekle.",
    hint3: "Uygulama ikisini yan yana koyar — beynin kehanet payı sayıya dönüşür ve kanıt arşivinde birikir.",
    newBtn: "+ Yeni tahmin kaydet",
    delTitle: "Deneyi sil",
    delBody: "Bu deneyi silmek istediğine emin misin?",
    cancel: "Vazgeç",
    del: "Sil",
    delSmall: "sil",
    emptyTitle: "Henüz deney yok.",
    emptyBody: "Bir şeyden kaçınmak üzereyken ya da felaket senaryosu dönerken buraya yaz. Olay geçince gerçek sonucu ekle — beynin kehanet payı burada belgelenecek.",
    openSection: "Bekleyen tahminler",
    closedSection: "Kanıt arşivi",
    scenarioLabel: "BEYNİN SENARYOSU",
    bad: "KÖTÜ",
    inflated: "kehanet %{n} şişirmiş",
    harder: "gerçek %{n} daha zordu",
    exact: "birebir",
    resolveBtn: "Olay yaşandı — sonucu yaz",
    expected: "Beklenen",
    actual: "Gerçek",
    fTitle: "Tahmin",
    fHint: "olay olmadan önce",
    fPlan: "Ne yapacaksın / neyle yüzleşeceksin?",
    fPlanPh: "Örn: Yarın toplantıda söz alacağım.",
    fPred: "Beynin senaryosu ne?",
    fPredHint: "tam olarak ne olacak diyor",
    fPredPh: "Örn: Sesim titreyecek, herkes garipseyecek, rezil olacağım.",
    fSev: "Ne kadar kötü geçecek?",
    seal: "Tahmini mühürle",
    modeSev: "Korku testi",
    modeSevDesc: "ne kadar kötü geçecek?",
    modePle: "Keyif testi",
    modePleDesc: "ne kadar keyif alacaksın?",
    fSevP: "Ne kadar keyif alacaksın?",
    predLabelP: "BEYNİN TAHMİNİ",
    joy: "KEYİF",
    rSevP: "Gerçekte ne kadar keyif aldın?",
    moreJoy: "beklediğinden %{n} daha keyifli",
    lessJoy: "%{n} daha az keyif",
    templates: "Şablonlar — Burns'ün klasik deneyleri",
    rTitle: "Gerçek",
    rHint: "olay yaşandıktan sonra",
    rOutcome: "Gerçekte ne oldu?",
    rOutcomeHint: "olduğu gibi, yorumsuz",
    rOutcomePh: "Örn: Söz aldım, ilk cümlede gerginlik vardı, sonra normalleşti. Kimse bir şey demedi.",
    rSev: "Gerçekte ne kadar kötüydü?",
    saveEvidence: "Kanıtı kaydet",
  },
  en: {
    hint1: "When you're about to avoid something, or a catastrophe scenario is looping: WRITE what you think will happen and seal it.",
    hint2: "After the event happens, come back and add what actually happened.",
    hint3: "The app puts the two side by side — your brain's prophecy margin becomes a number and piles up in the evidence archive.",
    newBtn: "+ Record a new prediction",
    delTitle: "Delete experiment",
    delBody: "Are you sure you want to delete this experiment?",
    cancel: "Cancel",
    del: "Delete",
    delSmall: "delete",
    emptyTitle: "No experiments yet.",
    emptyBody: "When you're about to avoid something or a catastrophe scenario is looping, write it here. After the event, add the real outcome — your brain's prophecy margin gets documented here.",
    openSection: "Pending predictions",
    closedSection: "Evidence archive",
    scenarioLabel: "YOUR BRAIN'S SCENARIO",
    bad: "BAD",
    inflated: "prophecy inflated by {n}%",
    harder: "reality was {n}% harder",
    exact: "spot on",
    resolveBtn: "It happened — write the outcome",
    expected: "Expected",
    actual: "Actual",
    fTitle: "Prediction",
    fHint: "before the event",
    fPlan: "What will you do / face?",
    fPlanPh: "E.g., I'll speak up in tomorrow's meeting.",
    fPred: "What does your brain's scenario say?",
    fPredHint: "exactly what it claims will happen",
    fPredPh: "E.g., My voice will shake, everyone will cringe, I'll humiliate myself.",
    fSev: "How badly will it go?",
    seal: "Seal the prediction",
    modeSev: "Fear test",
    modeSevDesc: "how badly will it go?",
    modePle: "Pleasure test",
    modePleDesc: "how much will you enjoy it?",
    fSevP: "How much will you enjoy it?",
    predLabelP: "YOUR BRAIN'S FORECAST",
    joy: "JOY",
    rSevP: "How much did you actually enjoy it?",
    moreJoy: "{n}% more enjoyable than predicted",
    lessJoy: "{n}% less joy",
    templates: "Templates — Burns' classic experiments",
    rTitle: "Reality",
    rHint: "after the event",
    rOutcome: "What actually happened?",
    rOutcomeHint: "as it was, no interpretation",
    rOutcomePh: "E.g., I spoke up, first sentence was tense, then it normalized. Nobody said a thing.",
    rSev: "How bad was it really?",
    saveEvidence: "Save the evidence",
  },
} as const;

type ExpTemplate = {
  title: string;
  plan: string;
  prediction: string;
  sev: number;
  mode: "severity" | "pleasure";
};

function templatesFor(lang: "tr" | "en"): ExpTemplate[] {
  if (lang === "tr")
    return [
      { title: "Ortalama ol", plan: "Bugün bir işi bilerek 'yeterince iyi' seviyesinde bırakacağım.", prediction: "Kalitesizliğim hemen fark edilecek, itibarım zedelenecek.", sev: 70, mode: "severity" },
      { title: "Hayır de", plan: "Bugün bir isteğe açıkça hayır diyeceğim.", prediction: "Karşımdaki kırılacak ve benden soğuyacak.", sev: 70, mode: "severity" },
      { title: "Hatanı söyle", plan: "Küçük bir hatamı kendim dile getireceğim.", prediction: "Saygınlığımı kaybedeceğim, zayıf görüneceğim.", sev: 65, mode: "severity" },
      { title: "Eleştiriye soru sor", plan: "Bir eleştiri geldiğinde savunmaya geçmeden tek soru soracağım: 'Tam olarak neyi kastediyorsun?'", prediction: "Eleştiri büyüyecek, ezileceğim.", sev: 65, mode: "severity" },
      { title: "Keyif testi", plan: "Eskiden sevdiğim bir şeyi 20 dakika yapacağım.", prediction: "Hiçbir şey hissetmeyeceğim, boşuna olacak.", sev: 20, mode: "pleasure" },
    ];
  return [
    { title: "Dare to be average", plan: "Today I'll deliberately leave one task at 'good enough'.", prediction: "The drop in quality will be noticed immediately; my reputation will suffer.", sev: 70, mode: "severity" },
    { title: "Say no", plan: "Today I'll clearly say no to a request.", prediction: "They'll be hurt and grow cold toward me.", sev: 70, mode: "severity" },
    { title: "Admit a mistake", plan: "I'll bring up a small mistake of mine myself.", prediction: "I'll lose respect and look weak.", sev: 65, mode: "severity" },
    { title: "Ask about criticism", plan: "When criticism comes, I'll ask one question before defending: 'What exactly do you mean?'", prediction: "The criticism will grow and crush me.", sev: 65, mode: "severity" },
    { title: "Pleasure test", plan: "I'll do something I used to love for 20 minutes.", prediction: "I'll feel nothing; it'll be pointless.", sev: 20, mode: "pleasure" },
  ];
}

/**
 * Beklenen vs Gerçek — kaygı anında beynin senaryosu kaydedilir,
 * olay yaşandıktan sonra gerçek sonuçla yan yana konur.
 * Amaç: beyne kendi kehanetlerinin kanıtlı hata payını göstermek.
 */
export function Experiments() {
  const { experiments, upsertExperiment, removeExperiment } = useStore();
  const lang = useLang();
  const L = STR[lang];
  const [creating, setCreating] = useState(false);
  const [resolving, setResolving] = useState<string | null>(null);

  const open = experiments.filter((e) => e.resolvedAt == null);
  const closed = experiments.filter((e) => e.resolvedAt != null);

  function confirmDelete(id: string) {
    confirmDestructive({
      title: L.delTitle,
      body: L.delBody,
      cancel: L.cancel,
      confirm: L.del,
      onConfirm: () => {
        removeExperiment(id);
        cancelExperimentReminder(id);
      },
    });
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false}
      className="flex-1"
      contentContainerClassName="gap-5 px-4 pb-28 pt-2"
      keyboardShouldPersistTaps="handled"
    >
      <HintCard steps={[L.hint1, L.hint2, L.hint3]} />

      {creating ? (
        <NewExperimentForm
          L={L}
          onCancel={() => setCreating(false)}
          onSave={async (exp) => {
            await upsertExperiment(exp);
            scheduleExperimentReminder(exp.id, exp.plan).catch(() => {});
            notifySuccess();
            setCreating(false);
          }}
        />
      ) : (
        <Button label={L.newBtn} onPress={() => setCreating(true)} />
      )}

      {experiments.length === 0 && !creating ? (
        <EmptyState
          title={L.emptyTitle}
          body={L.emptyBody}
        />
      ) : null}

      {open.length > 0 ? (
        <View className="gap-3">
          <SectionHeader title={L.openSection} hint={`${open.length}`} />
          {open.map((e, i) => (
            <Animated.View key={e.id} entering={cardEnter(i)}>
            <Card className="gap-3">
              <View className="flex-row items-center justify-between">
                <Text className="font-inter text-xs text-fog-600">
                  {formatDate(e.createdAt)}
                </Text>
                <Pressable onPress={() => confirmDelete(e.id)} hitSlop={8}>
                  <Text className="font-inter text-xs text-fog-600">{L.delSmall}</Text>
                </Pressable>
              </View>

              <Text className="font-inter-medium text-[15px] leading-relaxed text-fog-100">
                {e.plan}
              </Text>

              <View className="rounded-2xl bg-ink-900 px-4 py-3">
                <Text
                  className={cx(
                    "mb-1 font-inter-semibold text-[10px] tracking-widest",
                    e.mode === "pleasure" ? "text-amber" : "text-clay"
                  )}
                >
                  {e.mode === "pleasure"
                    ? `${L.predLabelP} · %${e.predictedSeverity} ${L.joy}`
                    : `${L.scenarioLabel} · %${e.predictedSeverity} ${L.bad}`}
                </Text>
                <Text className="font-inter text-sm italic leading-relaxed text-fog-300">
                  “{e.prediction}”
                </Text>
              </View>

              {resolving === e.id ? (
                <ResolveForm
                  L={L}
                  experiment={e}
                  onCancel={() => setResolving(null)}
                  onSave={async (exp) => {
                    await upsertExperiment(exp);
                    cancelExperimentReminder(exp.id);
                    notifySuccess();
                    setResolving(null);
                  }}
                />
              ) : (
                <Button
                  variant="subtle"
                  label={L.resolveBtn}
                  onPress={() => {
                    tapLight();
                    setResolving(e.id);
                  }}
                />
              )}
            </Card>
            </Animated.View>
          ))}
        </View>
      ) : null}

      {closed.length > 0 ? (
        <View className="gap-3">
          <SectionHeader title={L.closedSection} hint={`${closed.length}`} />
          {closed.map((e, i) => {
            const isPle = e.mode === "pleasure";
            const gap = isPle
              ? (e.actualSeverity ?? 0) - e.predictedSeverity
              : e.predictedSeverity - (e.actualSeverity ?? 0);
            return (
              <Animated.View key={e.id} entering={cardEnter(i)}>
              <Card className="gap-3">
                <View className="flex-row items-center justify-between">
                  <Text className="font-inter text-xs text-fog-600">
                    {formatDate(e.createdAt)}
                  </Text>
                  <View className="flex-row items-center gap-2">
                    {gap > 0 ? (
                      <Pill tone="sage">
                        {(isPle ? L.moreJoy : L.inflated).replace("{n}", String(gap))}
                      </Pill>
                    ) : gap < 0 ? (
                      <Pill tone="amber">
                        {(isPle ? L.lessJoy : L.harder).replace("{n}", String(-gap))}
                      </Pill>
                    ) : (
                      <Pill>{L.exact}</Pill>
                    )}
                    <Pressable onPress={() => confirmDelete(e.id)} hitSlop={8}>
                      <Text className="font-inter text-xs text-fog-600">{L.delSmall}</Text>
                    </Pressable>
                  </View>
                </View>

                <Text className="font-inter-medium text-[15px] leading-relaxed text-fog-100">
                  {e.plan}
                </Text>

                {/* Karşılaştırma: beklenen | gerçek */}
                <View className="gap-2">
                  <CompareRow
                    label={L.expected}
                    value={e.predictedSeverity}
                    text={e.prediction}
                    tone="clay"
                    lang={lang}
                  />
                  <CompareRow
                    label={L.actual}
                    value={e.actualSeverity ?? 0}
                    text={e.outcome ?? ""}
                    tone="sage"
                    lang={lang}
                  />
                </View>
              </Card>
              </Animated.View>
            );
          })}
        </View>
      ) : null}
    </ScrollView>
  );
}

function CompareRow({
  label,
  value,
  text,
  tone,
  lang,
}: {
  label: string;
  value: number;
  text: string;
  tone: "clay" | "sage";
  lang: Lang;
}) {
  const barColor = tone === "clay" ? "bg-clay" : "bg-sage-500";
  const labelColor = tone === "clay" ? "text-clay" : "text-sage-400";
  return (
    <View className="rounded-2xl bg-ink-900 px-4 py-3">
      <View className="mb-1.5 flex-row items-center justify-between">
        <Text
          className={cx(
            "font-inter-semibold text-[10px] tracking-widest",
            labelColor
          )}
        >
          {localeUpper(label, lang)}
        </Text>
        <Text
          className={cx("font-inter-semibold text-xs", labelColor)}
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {pct(value, lang)}
        </Text>
      </View>
      <View className="mb-2 h-1.5 overflow-hidden rounded-full bg-ink-700">
        <View className={cx("h-full rounded-full", barColor)} style={{ width: `${value}%` }} />
      </View>
      {text ? (
        <Text className="font-inter text-[13px] leading-relaxed text-fog-300">
          {text}
        </Text>
      ) : null}
    </View>
  );
}

/* ---------- Yeni tahmin formu ---------- */

function NewExperimentForm({
  onSave,
  onCancel,
  L,
}: {
  onSave: (exp: Experiment) => void;
  onCancel: () => void;
  L: (typeof STR)["tr"] | (typeof STR)["en"];
}) {
  const [plan, setPlan] = useState("");
  const [prediction, setPrediction] = useState("");
  const [severity, setSeverity] = useState(70);
  const [mode, setMode] = useState<"severity" | "pleasure">("severity");
  const lang2 = useLang();
  const TEMPLATES = templatesFor(lang2);

  const canSave = plan.trim().length > 0 && prediction.trim().length > 0;

  function applyTemplate(t: ExpTemplate) {
    setPlan(t.plan);
    setPrediction(t.prediction);
    setSeverity(t.sev);
    setMode(t.mode);
  }

  return (
    <Card className="gap-4">
      <SectionHeader index="01" title={L.fTitle} hint={L.fHint} />

      {/* Mod seçimi: korku / keyif */}
      <View className="flex-row gap-2.5">
        {(["severity", "pleasure"] as const).map((m) => {
          const on = mode === m;
          const sev = m === "severity";
          return (
            <Pressable key={m} onPress={() => setMode(m)} className="flex-1">
              <View
                className={cx(
                  "rounded-2xl border px-4 py-3",
                  on
                    ? sev
                      ? "border-clay/50 bg-clay/10"
                      : "border-amber/50 bg-amber/10"
                    : "border-line bg-ink-900"
                )}
              >
                <Text
                  className={cx(
                    "font-inter-semibold text-[14px]",
                    on ? "text-fog-100" : "text-fog-500"
                  )}
                >
                  {sev ? L.modeSev : L.modePle}
                </Text>
                <Text className="mt-0.5 font-inter text-[11px] text-fog-600">
                  {sev ? L.modeSevDesc : L.modePleDesc}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Şablonlar */}
      <View>
        <Text className="mb-2 font-inter text-[11px] text-fog-600">
          {L.templates}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {TEMPLATES.map((t) => (
            <Pressable
              key={t.title}
              onPress={() => {
                tapLight();
                applyTemplate(t);
              }}
              className="rounded-full border border-line bg-ink-900 px-3 py-1.5"
            >
              <Text className="font-inter-medium text-[12px] text-fog-300">
                {t.title}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Field label={L.fPlan}>
        <TextArea
          value={plan}
          onChangeText={setPlan}
          autoFocus
          placeholder={L.fPlanPh}
        />
      </Field>

      <Field label={L.fPred} hint={L.fPredHint}>
        <TextArea
          value={prediction}
          onChangeText={setPrediction}
          placeholder={L.fPredPh}
        />
      </Field>

      <Field label={mode === "pleasure" ? L.fSevP : L.fSev}>
        <Slider
          accent={mode === "pleasure" ? "amber" : "clay"}
          value={severity}
          onChange={setSeverity}
        />
      </Field>

      <View className="flex-row gap-3">
        <Button variant="ghost" label={L.cancel} onPress={onCancel} className="flex-1" />
        <Button
          label={L.seal}
          disabled={!canSave}
          className="flex-[2]"
          onPress={() =>
            onSave({
              id: uid(),
              createdAt: Date.now(),
              mode,
              plan: plan.trim(),
              prediction: prediction.trim(),
              predictedSeverity: severity,
            })
          }
        />
      </View>
    </Card>
  );
}

/* ---------- Sonuçlandırma formu ---------- */

function ResolveForm({
  experiment,
  onSave,
  onCancel,
  L,
}: {
  experiment: Experiment;
  onSave: (exp: Experiment) => void;
  onCancel: () => void;
  L: (typeof STR)["tr"] | (typeof STR)["en"];
}) {
  const [outcome, setOutcome] = useState("");
  // Start at the prediction so an untouched slider records "as predicted", not a fake gap.
  const [severity, setSeverity] = useState(experiment.predictedSeverity);

  const canSave = outcome.trim().length > 0;

  return (
    <View className="gap-4 border-t border-line pt-4">
      <SectionHeader index="02" title={L.rTitle} hint={L.rHint} />

      <Field label={L.rOutcome} hint={L.rOutcomeHint}>
        <TextArea
          value={outcome}
          onChangeText={setOutcome}
          autoFocus
          placeholder={L.rOutcomePh}
        />
      </Field>

      <Field label={experiment.mode === "pleasure" ? L.rSevP : L.rSev}>
        <Slider accent="sage" value={severity} onChange={setSeverity} />
      </Field>

      <View className="flex-row gap-3">
        <Button variant="ghost" label={L.cancel} onPress={onCancel} className="flex-1" />
        <Button
          label={L.saveEvidence}
          disabled={!canSave}
          className="flex-[2]"
          onPress={() =>
            onSave({
              ...experiment,
              outcome: outcome.trim(),
              actualSeverity: severity,
              resolvedAt: Date.now(),
            })
          }
        />
      </View>
    </View>
  );
}
