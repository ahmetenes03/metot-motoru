import { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { Check } from "lucide-react-native";
import { cardEnter } from "../lib/motion";
import type { TaskPlan, TaskStep } from "../types";
import { uid, formatDate, cx, pct } from "../lib/utils";
import { useLang } from "../i18n";
import { useStore } from "../lib/store";
import { confirmDestructive } from "../lib/confirm";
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

const STR = {
  tr: {
    hint1: "Ertelediğin işi yaz; seni durduran düşünce varsa onu da adlandır.",
    hint2: "İşi utanç verecek kadar KÜÇÜK adımlara böl — 'klasörü aç' kadar küçük. Her adımın zorluk ve tatmin tahminini işaretle.",
    hint3: "Adımı yapınca kutucuğa dokun, gerçeği gir. Beklenen ile gerçek arasındaki fark, 'başlayamam' hissinin kanıtlı cevabıdır.",
    newBtn: "+ Neyi erteliyorsun?",
    delTitle: "Görevi sil",
    delBody: "Bu görevi silmek istediğine emin misin?",
    cancel: "Vazgeç",
    del: "Sil",
    delSmall: "sil",
    emptyTitle: "Henüz görev yok.",
    emptyBody: "Ertelediğin bir işi buraya al. Onu küçük adımlara böl, her adımın ne kadar zor olacağını tahmin et — sonra gerçeğiyle karşılaştır. Genelde beynin abartıyordur.",
    tic: "SENİ DURDURAN DÜŞÜNCE",
    toc: "GÖREVE DÖNÜK CEVAP",
    expected: "beklenen",
    actual: "gerçek",
    difficulty: "zorluk",
    satisfaction: "tatmin",
    easier: "%{n} daha kolaydı",
    allDone: 'Bitti. Adımları yapmadan önce ne kadar zor görünüyordu — şimdi geriye bak. Bu, "başlayamam" hissinin ne kadar güvenilmez olduğunun kaydı.',
    rDiff: "Gerçekte ne kadar zordu?",
    rSat: "Yapınca ne kadar tatmin oldun?",
    stepDone: "Adımı bitir",
    fTask: "Görev",
    fTaskHint: "ertelediğin iş",
    fTaskPh: "Örn: Vergi evraklarını hazırlamak.",
    unblockTitle: "Seni ne durduruyor?",
    unblockOpen: "+ Seni durduran düşünceyi çöz (opsiyonel)",
    unblockSub: "Ertelemenin altında bir düşünce varsa önce onu adlandır.",
    blocking: "Aklından geçen engelleyici düşünce",
    blockingPh: "Örn: Bu çok karmaşık, nereden başlayacağımı bilmiyorum.",
    rebuttal: "Göreve dönük cevap",
    rebuttalHint: "işi yapmaya yardımcı",
    rebuttalPh: "Örn: Tamamını değil, sadece ilk klasörü açmam yeterli.",
    steps: "Küçük adımlar",
    stepsHint: "beklenen zorluk + tatmin",
    step: "Adım",
    remove: "kaldır",
    stepPh: "Olabildiğince küçük. Örn: Masaya oturup klasörü açmak.",
    expDiff: "Beklenen zorluk",
    expSat: "Beklenen tatmin",
    addStep: "+ Adım ekle",
    create: "Görevi kur",
  },
  en: {
    hint1: "Write the task you're putting off; if a thought is stopping you, name it too.",
    hint2: "Break it into embarrassingly SMALL steps — as small as 'open the folder'. Mark each step's predicted difficulty and satisfaction.",
    hint3: "When you do a step, tap the box and enter reality. The gap between expected and actual is the documented answer to 'I can't start'.",
    newBtn: "+ What are you putting off?",
    delTitle: "Delete task",
    delBody: "Are you sure you want to delete this task?",
    cancel: "Cancel",
    del: "Delete",
    delSmall: "delete",
    emptyTitle: "No tasks yet.",
    emptyBody: "Bring a task you've been avoiding here. Break it into small steps, predict how hard each will be — then compare with reality. Your brain is usually exaggerating.",
    tic: "THE THOUGHT STOPPING YOU",
    toc: "TASK-ORIENTED RESPONSE",
    expected: "expected",
    actual: "actual",
    difficulty: "difficulty",
    satisfaction: "satisfaction",
    easier: "{n}% easier than feared",
    allDone: 'Done. Look back at how hard the steps seemed before you did them. This is a record of how unreliable the "I can\'t start" feeling is.',
    rDiff: "How hard was it really?",
    rSat: "How satisfying was doing it?",
    stepDone: "Finish step",
    fTask: "Task",
    fTaskHint: "the thing you're avoiding",
    fTaskPh: "E.g., Prepare the tax paperwork.",
    unblockTitle: "What's stopping you?",
    unblockOpen: "+ Untangle the blocking thought (optional)",
    unblockSub: "If a thought sits under the procrastination, name it first.",
    blocking: "The blocking thought in your head",
    blockingPh: "E.g., This is too complicated, I don't know where to start.",
    rebuttal: "Task-oriented response",
    rebuttalHint: "helps you do the work",
    rebuttalPh: "E.g., Not the whole thing — just opening the first folder is enough.",
    steps: "Small steps",
    stepsHint: "predicted difficulty + satisfaction",
    step: "Step",
    remove: "remove",
    stepPh: "As small as possible. E.g., Sit down and open the folder.",
    expDiff: "Predicted difficulty",
    expSat: "Predicted satisfaction",
    addStep: "+ Add step",
    create: "Set up the task",
  },
} as const;

/**
 * Erteleme-karşıtı çizelge. İki mekanizma:
 *  1) TIC-TOC: seni durduran düşünce ↔ göreve dönük cevap.
 *  2) Adım-bazlı beklenen/gerçek: her adımın beklenen zorluğu+tatmini önceden
 *     yazılır, adım yapılınca gerçeği girilir. Beynin "çok zor / anlamsız"
 *     kehaneti kanıtla çürütülür.
 */
export function Tasks() {
  const { taskPlans, upsertTaskPlan, removeTaskPlan } = useStore();
  const lang = useLang();
  const L = STR[lang];
  const [creating, setCreating] = useState(false);

  function confirmDelete(id: string) {
    confirmDestructive({
      title: L.delTitle,
      body: L.delBody,
      cancel: L.cancel,
      confirm: L.del,
      onConfirm: () => removeTaskPlan(id),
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
        <NewTaskForm
          L={L}
          onCancel={() => setCreating(false)}
          onSave={async (plan) => {
            await upsertTaskPlan(plan);
            notifySuccess();
            setCreating(false);
          }}
        />
      ) : (
        <Button label={L.newBtn} onPress={() => setCreating(true)} />
      )}

      {taskPlans.length === 0 && !creating ? (
        <EmptyState
          title={L.emptyTitle}
          body={L.emptyBody}
        />
      ) : null}

      {taskPlans.map((plan, i) => (
        <Animated.View key={plan.id} entering={cardEnter(i)}>
          <TaskCard
            L={L}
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

type L10n = (typeof STR)["tr"] | (typeof STR)["en"];

function TaskCard({
  L,
  plan,
  onChange,
  onDelete,
}: {
  L: L10n;
  plan: TaskPlan;
  onChange: (p: TaskPlan) => void;
  onDelete: () => void;
}) {
  const lang = useLang();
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
            <Text className="font-inter text-xs text-fog-600">{L.delSmall}</Text>
          </Pressable>
        </View>
      </View>

      {/* TIC-TOC */}
      {plan.blockingThought || plan.taskOrientedResponse ? (
        <View className="gap-2">
          {plan.blockingThought ? (
            <View className="rounded-2xl bg-ink-900 px-4 py-3">
              <Text className="mb-1 font-inter-semibold text-[10px] tracking-widest text-clay">
                {L.tic}
              </Text>
              <Text className="font-inter text-[13px] italic leading-relaxed text-fog-300">
                “{plan.blockingThought}”
              </Text>
            </View>
          ) : null}
          {plan.taskOrientedResponse ? (
            <View className="rounded-2xl bg-ink-900 px-4 py-3">
              <Text className="mb-1 font-inter-semibold text-[10px] tracking-widest text-sage-400">
                {L.toc}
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
                      {L.expected}: {L.difficulty} {pct(step.predictedDifficulty, lang)} · {L.satisfaction} {pct(step.predictedSatisfaction, lang)}
                    </Text>
                  </View>

                  {/* Gerçek (tamamlandıysa) */}
                  {done ? (
                    <View className="mt-1 flex-row flex-wrap items-center gap-2">
                      <Text
                        className="font-inter text-[11px] text-sage-400"
                        style={{ fontVariant: ["tabular-nums"] }}
                      >
                        {L.actual}: {L.difficulty} {pct(step.actualDifficulty, lang)} · {L.satisfaction} {pct(step.actualSatisfaction, lang)}
                      </Text>
                      {diffGap != null && diffGap > 0 ? (
                        <Pill tone="sage">{L.easier.replace("{n}", String(diffGap))}</Pill>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              </View>

              {/* Sonuçlandırma formu */}
              {resolvingStep === step.id && !done ? (
                <StepResolve
                  L={L}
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
            {L.allDone}
          </Text>
        </View>
      ) : null}
    </Card>
  );
}

function StepResolve({
  L,
  step,
  onSave,
  onCancel,
}: {
  L: L10n;
  step: TaskStep;
  onSave: (patch: Partial<TaskStep>) => void;
  onCancel: () => void;
}) {
  // Start at the prediction: an untouched slider means "as expected", never invented improvement.
  const [difficulty, setDifficulty] = useState(step.predictedDifficulty);
  const [satisfaction, setSatisfaction] = useState(step.predictedSatisfaction);

  return (
    <View className="mt-3 gap-3 border-t border-line pt-3">
      <Field label={L.rDiff}>
        <Slider accent="sage" value={difficulty} onChange={setDifficulty} />
      </Field>
      <Field label={L.rSat}>
        <Slider accent="sage" value={satisfaction} onChange={setSatisfaction} />
      </Field>
      <View className="flex-row gap-3">
        <Button variant="ghost" label={L.cancel} onPress={onCancel} className="flex-1" />
        <Button
          label={L.stepDone}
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
  L,
  onSave,
  onCancel,
}: {
  L: L10n;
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
      <SectionHeader index="01" title={L.fTask} hint={L.fTaskHint} />
      <TextArea
        value={task}
        onChangeText={setTask}
        autoFocus
        placeholder={L.fTaskPh}
      />

      {/* TIC-TOC (opsiyonel) */}
      {showUnblock ? (
        <View className="gap-3 rounded-2xl border border-line bg-ink-900 p-4">
          <SectionHeader title={L.unblockTitle} />
          <Field label={L.blocking}>
            <TextArea
              value={blocking}
              onChangeText={setBlocking}
              placeholder={L.blockingPh}
            />
          </Field>
          <Field label={L.rebuttal} hint={L.rebuttalHint}>
            <TextArea
              value={rebuttal}
              onChangeText={setRebuttal}
              placeholder={L.rebuttalPh}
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
            {L.unblockOpen}
          </Text>
          <Text className="mt-0.5 font-inter text-[11px] text-fog-600">
            {L.unblockSub}
          </Text>
        </Pressable>
      )}

      {/* Adımlar */}
      <View className="gap-3">
        <SectionHeader index="02" title={L.steps} hint={L.stepsHint} />
        {steps.map((step, i) => (
          <View key={step.id} className="gap-2.5 rounded-2xl border border-line bg-ink-900 p-4">
            <View className="flex-row items-center justify-between">
              <Text className="font-inter text-xs text-fog-600">{L.step} {i + 1}</Text>
              {steps.length > 1 ? (
                <Pressable
                  onPress={() => setSteps((prev) => prev.filter((s) => s.id !== step.id))}
                  hitSlop={8}
                >
                  <Text className="font-inter text-xs text-fog-600">{L.remove}</Text>
                </Pressable>
              ) : null}
            </View>
            <TextArea
              value={step.text}
              onChangeText={(text) => updateStep(step.id, { text })}
              placeholder={L.stepPh}
            />
            <View>
              <Text className="mb-1 font-inter text-[11px] text-fog-600">
                {L.expDiff}
              </Text>
              <Slider
                accent="clay"
                value={step.predictedDifficulty}
                onChange={(v) => updateStep(step.id, { predictedDifficulty: v })}
              />
            </View>
            <View>
              <Text className="mb-1 font-inter text-[11px] text-fog-600">
                {L.expSat}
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
          label={L.addStep}
          onPress={() => setSteps((prev) => [...prev, emptyStep()])}
        />
      </View>

      <View className="flex-row gap-3">
        <Button variant="ghost" label={L.cancel} onPress={onCancel} className="flex-1" />
        <Button
          label={L.create}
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
