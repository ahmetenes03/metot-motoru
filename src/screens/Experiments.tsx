import { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { cardEnter } from "../lib/motion";
import type { Experiment } from "../types";
import { uid, formatDate, cx, localeUpper } from "../lib/utils";
import { useLang, type Lang } from "../i18n";
import { useStore } from "../lib/store";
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
    rTitle: "Reality",
    rHint: "after the event",
    rOutcome: "What actually happened?",
    rOutcomeHint: "as it was, no interpretation",
    rOutcomePh: "E.g., I spoke up, first sentence was tense, then it normalized. Nobody said a thing.",
    rSev: "How bad was it really?",
    saveEvidence: "Save the evidence",
  },
} as const;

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
    cancelExperimentReminder(id);
    if (Platform.OS === "web") {
      removeExperiment(id);
      return;
    }
    Alert.alert(L.delTitle, L.delBody, [
      { text: L.cancel, style: "cancel" },
      { text: L.del, style: "destructive", onPress: () => removeExperiment(id) },
    ]);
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
            scheduleExperimentReminder(exp.id, exp.plan);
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
                <Text className="mb-1 font-inter-semibold text-[10px] tracking-widest text-clay">
                  {L.scenarioLabel} · %{e.predictedSeverity} {L.bad}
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
            const gap = e.predictedSeverity - (e.actualSeverity ?? 0);
            return (
              <Animated.View key={e.id} entering={cardEnter(i)}>
              <Card className="gap-3">
                <View className="flex-row items-center justify-between">
                  <Text className="font-inter text-xs text-fog-600">
                    {formatDate(e.createdAt)}
                  </Text>
                  <View className="flex-row items-center gap-2">
                    {gap > 0 ? (
                      <Pill tone="sage">{L.inflated.replace("{n}", String(gap))}</Pill>
                    ) : gap < 0 ? (
                      <Pill tone="amber">{L.harder.replace("{n}", String(-gap))}</Pill>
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
          %{value}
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

  const canSave = plan.trim().length > 0 && prediction.trim().length > 0;

  return (
    <Card className="gap-4">
      <SectionHeader index="01" title={L.fTitle} hint={L.fHint} />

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

      <Field label={L.fSev}>
        <Slider accent="clay" value={severity} onChange={setSeverity} />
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
  const [severity, setSeverity] = useState(30);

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

      <Field label={L.rSev}>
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
