import { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { Check } from "lucide-react-native";
import { cardEnter } from "../lib/motion";
import type { TaskPlan, TaskStep } from "../types";
import { uid, formatDate, cx } from "../lib/utils";
import { useStore } from "../lib/store";
import { colors } from "../theme/tokens";
import { notifySuccess, tapLight } from "../lib/haptics";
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
 * Erteleme-karşıtı çizelge. İki mekanizma:
 *  1) TIC-TOC: seni durduran düşünce ↔ göreve dönük cevap.
 *  2) Adım-bazlı beklenen/gerçek: her adımın beklenen zorluğu+tatmini önceden
 *     yazılır, adım yapılınca gerçeği girilir. Beynin "çok zor / anlamsız"
 *     kehaneti kanıtla çürütülür.
 */
export function Tasks() {
  const { taskPlans, upsertTaskPlan, removeTaskPlan } = useStore();
  const [creating, setCreating] = useState(false);

  function confirmDelete(id: string) {
    if (Platform.OS === "web") {
      removeTaskPlan(id);
      return;
    }
    Alert.alert("Görevi sil", "Bu görevi silmek istediğine emin misin?", [
      { text: "Vazgeç", style: "cancel" },
      { text: "Sil", style: "destructive", onPress: () => removeTaskPlan(id) },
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
          "Ertelediğin işi yaz; seni durduran düşünce varsa onu da adlandır.",
          "İşi utanç verecek kadar KÜÇÜK adımlara böl — 'klasörü aç' kadar küçük. Her adımın zorluk ve tatmin tahminini işaretle.",
          "Adımı yapınca kutucuğa dokun, gerçeği gir. Beklenen ile gerçek arasındaki fark, 'başlayamam' hissinin kanıtlı cevabıdır.",
        ]}
      />

      {creating ? (
        <NewTaskForm
          onCancel={() => setCreating(false)}
          onSave={async (plan) => {
            await upsertTaskPlan(plan);
            notifySuccess();
            setCreating(false);
          }}
        />
      ) : (
        <Button label="+ Neyi erteliyorsun?" onPress={() => setCreating(true)} />
      )}

      {taskPlans.length === 0 && !creating ? (
        <EmptyState
          title="Henüz görev yok."
          body="Ertelediğin bir işi buraya al. Onu küçük adımlara böl, her adımın ne kadar zor olacağını tahmin et — sonra gerçeğiyle karşılaştır. Genelde beynin abartıyordur."
        />
      ) : null}

      {taskPlans.map((plan, i) => (
        <Animated.View key={plan.id} entering={cardEnter(i)}>
          <TaskCard
            plan={plan}
            onChange={upsertTaskPlan}
            onDelete={() => confirmDelete(plan.id)}
          />
        </Animated.View>
      ))}
    </ScrollView>
  );
}

/* ---------- Görev kartı (çalışma) ---------- */

function TaskCard({
  plan,
  onChange,
  onDelete,
}: {
  plan: TaskPlan;
  onChange: (p: TaskPlan) => void;
  onDelete: () => void;
}) {
  const [resolvingStep, setResolvingStep] = useState<string | null>(null);

  const doneCount = plan.steps.filter((s) => s.doneAt != null).length;
  const allDone = plan.steps.length > 0 && doneCount === plan.steps.length;

  function updateStep(stepId: string, patch: Partial<TaskStep>) {
    onChange({
      ...plan,
      steps: plan.steps.map((s) => (s.id === stepId ? { ...s, ...patch } : s)),
    });
  }

  return (
    <Card className="gap-4">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className="font-inter text-xs text-fog-600">
            {formatDate(plan.createdAt)}
          </Text>
          <Text className="mt-1 font-inter-semibold text-[16px] leading-snug text-fog-100">
            {plan.task}
          </Text>
        </View>
        <View className="items-end gap-2">
          {plan.steps.length > 0 ? (
            <Pill tone={allDone ? "sage" : "neutral"}>
              {doneCount}/{plan.steps.length}
            </Pill>
          ) : null}
          <Pressable onPress={onDelete} hitSlop={8}>
            <Text className="font-inter text-xs text-fog-600">sil</Text>
          </Pressable>
        </View>
      </View>

      {/* TIC-TOC */}
      {plan.blockingThought || plan.taskOrientedResponse ? (
        <View className="gap-2">
          {plan.blockingThought ? (
            <View className="rounded-2xl bg-ink-900 px-4 py-3">
              <Text className="mb-1 font-inter-semibold text-[10px] tracking-widest text-clay">
                SENİ DURDURAN DÜŞÜNCE
              </Text>
              <Text className="font-inter text-[13px] italic leading-relaxed text-fog-300">
                “{plan.blockingThought}”
              </Text>
            </View>
          ) : null}
          {plan.taskOrientedResponse ? (
            <View className="rounded-2xl bg-ink-900 px-4 py-3">
              <Text className="mb-1 font-inter-semibold text-[10px] tracking-widest text-sage-400">
                GÖREVE DÖNÜK CEVAP
              </Text>
              <Text className="font-inter text-[13px] leading-relaxed text-fog-300">
                {plan.taskOrientedResponse}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Adımlar */}
      <View className="gap-2">
        {plan.steps.map((step) => {
          const done = step.doneAt != null;
          const diffGap =
            step.actualDifficulty != null
              ? step.predictedDifficulty - step.actualDifficulty
              : null;
          return (
            <View
              key={step.id}
              className={cx(
                "rounded-2xl border px-3.5 py-3",
                done ? "border-sage-600/40 bg-sage-500/5" : "border-line bg-ink-900"
              )}
            >
              <View className="flex-row items-start gap-3">
                <Pressable
                  onPress={() => {
                    if (done) return;
                    tapLight();
                    setResolvingStep(resolvingStep === step.id ? null : step.id);
                  }}
                  hitSlop={6}
                  className={cx(
                    "mt-0.5 h-5 w-5 items-center justify-center rounded-md border",
                    done ? "border-sage-500 bg-sage-500" : "border-ink-600"
                  )}
                >
                  {done ? <Check size={13} color={colors.ink950} strokeWidth={3} /> : null}
                </Pressable>
                <View className="flex-1">
                  <Text
                    className={cx(
                      "font-inter text-[14px] leading-snug",
                      done ? "text-fog-500" : "text-fog-100"
                    )}
                  >
                    {step.text}
                  </Text>

                  {/* Beklenen (her zaman) */}
                  <View className="mt-1.5 flex-row flex-wrap gap-2">
                    <Text
                      className="font-inter text-[11px] text-fog-600"
                      style={{ fontVariant: ["tabular-nums"] }}
                    >
                      beklenen: zorluk %{step.predictedDifficulty} · tatmin %
                      {step.predictedSatisfaction}
                    </Text>
                  </View>

                  {/* Gerçek (tamamlandıysa) */}
                  {done ? (
                    <View className="mt-1 flex-row flex-wrap items-center gap-2">
                      <Text
                        className="font-inter text-[11px] text-sage-400"
                        style={{ fontVariant: ["tabular-nums"] }}
                      >
                        gerçek: zorluk %{step.actualDifficulty} · tatmin %
                        {step.actualSatisfaction}
                      </Text>
                      {diffGap != null && diffGap > 0 ? (
                        <Pill tone="sage">%{diffGap} daha kolaydı</Pill>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              </View>

              {/* Sonuçlandırma formu */}
              {resolvingStep === step.id && !done ? (
                <StepResolve
                  step={step}
                  onCancel={() => setResolvingStep(null)}
                  onSave={(patch) => {
                    updateStep(step.id, { ...patch, doneAt: Date.now() });
                    notifySuccess();
                    setResolvingStep(null);
                  }}
                />
              ) : null}
            </View>
          );
        })}
      </View>

      {allDone ? (
        <View className="rounded-2xl border border-sage-600/40 bg-sage-500/10 px-4 py-3">
          <Text className="font-inter text-[13px] leading-relaxed text-sage-400">
            Bitti. Adımları yapmadan önce ne kadar zor görünüyordu — şimdi
            geriye bak. Bu, "başlayamam" hissinin ne kadar güvenilmez olduğunun
            kaydı.
          </Text>
        </View>
      ) : null}
    </Card>
  );
}

function StepResolve({
  step,
  onSave,
  onCancel,
}: {
  step: TaskStep;
  onSave: (patch: Partial<TaskStep>) => void;
  onCancel: () => void;
}) {
  const [difficulty, setDifficulty] = useState(
    Math.max(0, step.predictedDifficulty - 20)
  );
  const [satisfaction, setSatisfaction] = useState(
    Math.min(100, step.predictedSatisfaction + 20)
  );

  return (
    <View className="mt-3 gap-3 border-t border-line pt-3">
      <Field label="Gerçekte ne kadar zordu?">
        <Slider accent="sage" value={difficulty} onChange={setDifficulty} />
      </Field>
      <Field label="Yapınca ne kadar tatmin oldun?">
        <Slider accent="sage" value={satisfaction} onChange={setSatisfaction} />
      </Field>
      <View className="flex-row gap-3">
        <Button variant="ghost" label="Vazgeç" onPress={onCancel} className="flex-1" />
        <Button
          label="Adımı bitir"
          className="flex-[2]"
          onPress={() =>
            onSave({ actualDifficulty: difficulty, actualSatisfaction: satisfaction })
          }
        />
      </View>
    </View>
  );
}

/* ---------- Yeni görev formu ---------- */

function emptyStep(): TaskStep {
  return {
    id: uid(),
    text: "",
    predictedDifficulty: 60,
    predictedSatisfaction: 40,
  };
}

function NewTaskForm({
  onSave,
  onCancel,
}: {
  onSave: (plan: TaskPlan) => void;
  onCancel: () => void;
}) {
  const [task, setTask] = useState("");
  const [showUnblock, setShowUnblock] = useState(false);
  const [blocking, setBlocking] = useState("");
  const [rebuttal, setRebuttal] = useState("");
  const [steps, setSteps] = useState<TaskStep[]>([emptyStep()]);

  const validSteps = steps.filter((s) => s.text.trim().length > 0);
  const canSave = task.trim().length > 0 && validSteps.length > 0;

  function updateStep(id: string, patch: Partial<TaskStep>) {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  return (
    <Card className="gap-4">
      <SectionHeader index="01" title="Görev" hint="ertelediğin iş" />
      <TextArea
        value={task}
        onChangeText={setTask}
        autoFocus
        placeholder="Örn: Vergi evraklarını hazırlamak."
      />

      {/* TIC-TOC (opsiyonel) */}
      {showUnblock ? (
        <View className="gap-3 rounded-2xl border border-line bg-ink-900 p-4">
          <SectionHeader title="Seni ne durduruyor?" />
          <Field label="Aklından geçen engelleyici düşünce">
            <TextArea
              value={blocking}
              onChangeText={setBlocking}
              placeholder="Örn: Bu çok karmaşık, nereden başlayacağımı bilmiyorum."
            />
          </Field>
          <Field label="Göreve dönük cevap" hint="işi yapmaya yardımcı">
            <TextArea
              value={rebuttal}
              onChangeText={setRebuttal}
              placeholder="Örn: Tamamını değil, sadece ilk klasörü açmam yeterli."
            />
          </Field>
        </View>
      ) : (
        <Pressable
          onPress={() => {
            tapLight();
            setShowUnblock(true);
          }}
          className="rounded-2xl border border-line bg-ink-900 px-4 py-3"
        >
          <Text className="font-inter-medium text-[13px] text-fog-300">
            + Seni durduran düşünceyi çöz (opsiyonel)
          </Text>
          <Text className="mt-0.5 font-inter text-[11px] text-fog-600">
            Ertelemenin altında bir düşünce varsa önce onu adlandır.
          </Text>
        </Pressable>
      )}

      {/* Adımlar */}
      <View className="gap-3">
        <SectionHeader index="02" title="Küçük adımlar" hint="beklenen zorluk + tatmin" />
        {steps.map((step, i) => (
          <View key={step.id} className="gap-2.5 rounded-2xl border border-line bg-ink-900 p-4">
            <View className="flex-row items-center justify-between">
              <Text className="font-inter text-xs text-fog-600">Adım {i + 1}</Text>
              {steps.length > 1 ? (
                <Pressable
                  onPress={() => setSteps((prev) => prev.filter((s) => s.id !== step.id))}
                  hitSlop={8}
                >
                  <Text className="font-inter text-xs text-fog-600">kaldır</Text>
                </Pressable>
              ) : null}
            </View>
            <TextArea
              value={step.text}
              onChangeText={(text) => updateStep(step.id, { text })}
              placeholder="Olabildiğince küçük. Örn: Masaya oturup klasörü açmak."
            />
            <View>
              <Text className="mb-1 font-inter text-[11px] text-fog-600">
                Beklenen zorluk
              </Text>
              <Slider
                accent="clay"
                value={step.predictedDifficulty}
                onChange={(v) => updateStep(step.id, { predictedDifficulty: v })}
              />
            </View>
            <View>
              <Text className="mb-1 font-inter text-[11px] text-fog-600">
                Beklenen tatmin
              </Text>
              <Slider
                accent="amber"
                value={step.predictedSatisfaction}
                onChange={(v) => updateStep(step.id, { predictedSatisfaction: v })}
              />
            </View>
          </View>
        ))}
        <Button
          variant="subtle"
          label="+ Adım ekle"
          onPress={() => setSteps((prev) => [...prev, emptyStep()])}
        />
      </View>

      <View className="flex-row gap-3">
        <Button variant="ghost" label="Vazgeç" onPress={onCancel} className="flex-1" />
        <Button
          label="Görevi kur"
          disabled={!canSave}
          className="flex-[2]"
          onPress={() =>
            onSave({
              id: uid(),
              createdAt: Date.now(),
              task: task.trim(),
              blockingThought: blocking.trim() || undefined,
              taskOrientedResponse: rebuttal.trim() || undefined,
              steps: validSteps.map((s) => ({ ...s, text: s.text.trim() })),
            })
          }
        />
      </View>
    </Card>
  );
}
