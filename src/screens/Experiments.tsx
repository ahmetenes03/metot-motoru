import { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { cardEnter } from "../lib/motion";
import type { Experiment } from "../types";
import { uid, formatDate, cx, trUpper } from "../lib/utils";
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

/**
 * Beklenen vs Gerçek — kaygı anında beynin senaryosu kaydedilir,
 * olay yaşandıktan sonra gerçek sonuçla yan yana konur.
 * Amaç: beyne kendi kehanetlerinin kanıtlı hata payını göstermek.
 */
export function Experiments() {
  const { experiments, upsertExperiment, removeExperiment } = useStore();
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
    Alert.alert("Deneyi sil", "Bu deneyi silmek istediğine emin misin?", [
      { text: "Vazgeç", style: "cancel" },
      { text: "Sil", style: "destructive", onPress: () => removeExperiment(id) },
    ]);
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false}
      className="flex-1"
      contentContainerClassName="gap-5 px-4 pb-28 pt-2"
      keyboardShouldPersistTaps="handled"
    >
      <HintCard
        steps={[
          "Bir şeyden kaçınmak üzereyken ya da felaket senaryosu dönerken: ne olacağını düşünüyorsan onu YAZ ve mühürle.",
          "Olay yaşandıktan sonra dön, gerçekte ne olduğunu ekle.",
          "Uygulama ikisini yan yana koyar — beynin kehanet payı sayıya dönüşür ve kanıt arşivinde birikir.",
        ]}
      />

      {creating ? (
        <NewExperimentForm
          onCancel={() => setCreating(false)}
          onSave={async (exp) => {
            await upsertExperiment(exp);
            scheduleExperimentReminder(exp.id, exp.plan);
            notifySuccess();
            setCreating(false);
          }}
        />
      ) : (
        <Button label="+ Yeni tahmin kaydet" onPress={() => setCreating(true)} />
      )}

      {experiments.length === 0 && !creating ? (
        <EmptyState
          title="Henüz deney yok."
          body="Bir şeyden kaçınmak üzereyken ya da felaket senaryosu dönerken buraya yaz. Olay geçince gerçek sonucu ekle — beynin kehanet payı burada belgelenecek."
        />
      ) : null}

      {open.length > 0 ? (
        <View className="gap-3">
          <SectionHeader title="Bekleyen tahminler" hint={`${open.length}`} />
          {open.map((e, i) => (
            <Animated.View key={e.id} entering={cardEnter(i)}>
            <Card className="gap-3">
              <View className="flex-row items-center justify-between">
                <Text className="font-inter text-xs text-fog-600">
                  {formatDate(e.createdAt)}
                </Text>
                <Pressable onPress={() => confirmDelete(e.id)} hitSlop={8}>
                  <Text className="font-inter text-xs text-fog-600">sil</Text>
                </Pressable>
              </View>

              <Text className="font-inter-medium text-[15px] leading-relaxed text-fog-100">
                {e.plan}
              </Text>

              <View className="rounded-2xl bg-ink-900 px-4 py-3">
                <Text className="mb-1 font-inter-semibold text-[10px] tracking-widest text-clay">
                  BEYNİN SENARYOSU · %{e.predictedSeverity} KÖTÜ
                </Text>
                <Text className="font-inter text-sm italic leading-relaxed text-fog-300">
                  “{e.prediction}”
                </Text>
              </View>

              {resolving === e.id ? (
                <ResolveForm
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
                  label="Olay yaşandı — sonucu yaz"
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
          <SectionHeader title="Kanıt arşivi" hint={`${closed.length}`} />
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
                      <Pill tone="sage">kehanet %{gap} şişirmiş</Pill>
                    ) : gap < 0 ? (
                      <Pill tone="amber">gerçek %{-gap} daha zordu</Pill>
                    ) : (
                      <Pill>birebir</Pill>
                    )}
                    <Pressable onPress={() => confirmDelete(e.id)} hitSlop={8}>
                      <Text className="font-inter text-xs text-fog-600">sil</Text>
                    </Pressable>
                  </View>
                </View>

                <Text className="font-inter-medium text-[15px] leading-relaxed text-fog-100">
                  {e.plan}
                </Text>

                {/* Karşılaştırma: beklenen | gerçek */}
                <View className="gap-2">
                  <CompareRow
                    label="Beklenen"
                    value={e.predictedSeverity}
                    text={e.prediction}
                    tone="clay"
                  />
                  <CompareRow
                    label="Gerçek"
                    value={e.actualSeverity ?? 0}
                    text={e.outcome ?? ""}
                    tone="sage"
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
}: {
  label: string;
  value: number;
  text: string;
  tone: "clay" | "sage";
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
          {trUpper(label)}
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
}: {
  onSave: (exp: Experiment) => void;
  onCancel: () => void;
}) {
  const [plan, setPlan] = useState("");
  const [prediction, setPrediction] = useState("");
  const [severity, setSeverity] = useState(70);

  const canSave = plan.trim().length > 0 && prediction.trim().length > 0;

  return (
    <Card className="gap-4">
      <SectionHeader index="01" title="Tahmin" hint="olay olmadan önce" />

      <Field label="Ne yapacaksın / neyle yüzleşeceksin?">
        <TextArea
          value={plan}
          onChangeText={setPlan}
          autoFocus
          placeholder="Örn: Yarın toplantıda söz alacağım."
        />
      </Field>

      <Field label="Beynin senaryosu ne?" hint="tam olarak ne olacak diyor">
        <TextArea
          value={prediction}
          onChangeText={setPrediction}
          placeholder="Örn: Sesim titreyecek, herkes garipseyecek, rezil olacağım."
        />
      </Field>

      <Field label="Ne kadar kötü geçecek?">
        <Slider accent="clay" value={severity} onChange={setSeverity} />
      </Field>

      <View className="flex-row gap-3">
        <Button variant="ghost" label="Vazgeç" onPress={onCancel} className="flex-1" />
        <Button
          label="Tahmini mühürle"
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
}: {
  experiment: Experiment;
  onSave: (exp: Experiment) => void;
  onCancel: () => void;
}) {
  const [outcome, setOutcome] = useState("");
  const [severity, setSeverity] = useState(30);

  const canSave = outcome.trim().length > 0;

  return (
    <View className="gap-4 border-t border-line pt-4">
      <SectionHeader index="02" title="Gerçek" hint="olay yaşandıktan sonra" />

      <Field label="Gerçekte ne oldu?" hint="olduğu gibi, yorumsuz">
        <TextArea
          value={outcome}
          onChangeText={setOutcome}
          autoFocus
          placeholder="Örn: Söz aldım, ilk cümlede gerginlik vardı, sonra normalleşti. Kimse bir şey demedi."
        />
      </Field>

      <Field label="Gerçekte ne kadar kötüydü?">
        <Slider accent="sage" value={severity} onChange={setSeverity} />
      </Field>

      <View className="flex-row gap-3">
        <Button variant="ghost" label="Vazgeç" onPress={onCancel} className="flex-1" />
        <Button
          label="Kanıtı kaydet"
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
