import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { X, Scale, Plus } from "lucide-react-native";
import type { CBA } from "../types";
import { uid, cx, formatDate } from "../lib/utils";
import { useStore } from "../lib/store";
import { confirmDestructive } from "../lib/confirm";
import { useLang } from "../i18n";
import { colors } from "../theme/tokens";
import { notifySuccess, tapLight } from "../lib/haptics";
import {
  Button,
  Field,
  Pill,
  PressableScale,
  SectionHeader,
  Slider,
  TextArea,
} from "./ui";

/**
 * Fayda-Maliyet Analizi (Burns): inanç/kural/alışkanlığı masaya yatır —
 * avantajlar ve bedeller yan yana, sonunda terazi. -meli kuralları,
 * mükemmeliyetçilik ve bağımlılık motivasyonu için çekirdek araç.
 */

const STR = {
  tr: {
    title: "Fayda-Maliyet",
    listIntro:
      "Bir inancı, kuralı ya da alışkanlığı masaya yatır: sana ne veriyor, neye mal oluyor? Terazi konuşsun.",
    newBtn: "+ Yeni analiz",
    empty: "Henüz analiz yok.",
    subject: "Masaya yatırdığın şey",
    subjectHint: "inanç, kural ya da alışkanlık",
    subjectPh: "Örn: Her şeyi mükemmel yapmalıyım.",
    pros: "AVANTAJLAR",
    prosHint: "bu sana ne veriyor? (dürüst ol — bir şey veriyor ki sürüyor)",
    prosPh: "Örn: Kimse işimde hata bulamıyor",
    cons: "BEDELLER",
    consHint: "sana neye mal oluyor?",
    consPh: "Örn: Hiçbir işi bitiremiyorum, sürekli yorgunum",
    add: "ekle",
    weigh: "Terazi: hangisi ağır basıyor?",
    weighLeft: "avantajlar",
    weighRight: "bedeller",
    verdictPro:
      "Avantajlar ağır basıyor — bu kural şimdilik işini görüyor. Ara sıra tekrar tart.",
    verdictBalanced: "Terazi dengede — biraz daha kanıt topla.",
    verdictCon:
      "Bedeller ağır basıyor. Bu kural/alışkanlık sana verdiğinden fazlasını alıyor — verinin söylediği bu.",
    save: "Analizi kaydet",
    cancel: "Vazgeç",
    del: "sil",
    delTitle: "Analiz silinsin mi?",
    delBody: "Bu fayda-maliyet analizi kalıcı olarak silinecek.",
    delConfirm: "Sil",
    edit: "aç",
  },
  en: {
    title: "Cost-Benefit",
    listIntro:
      "Put a belief, rule or habit on the table: what does it give you, what does it cost you? Let the scale speak.",
    newBtn: "+ New analysis",
    empty: "No analyses yet.",
    subject: "What you're weighing",
    subjectHint: "a belief, rule or habit",
    subjectPh: "E.g., I must do everything perfectly.",
    pros: "ADVANTAGES",
    prosHint: "what does it give you? (be honest — it gives something, or it wouldn't persist)",
    prosPh: "E.g., Nobody finds mistakes in my work",
    cons: "COSTS",
    consHint: "what does it cost you?",
    consPh: "E.g., I never finish anything, I'm always exhausted",
    add: "add",
    weigh: "The scale: which side is heavier?",
    weighLeft: "advantages",
    weighRight: "costs",
    verdictPro:
      "Advantages outweigh — this rule earns its keep for now. Re-weigh it from time to time.",
    verdictBalanced: "The scale is balanced — gather more evidence.",
    verdictCon:
      "Costs outweigh. This rule/habit takes more than it gives — that's what your data says.",
    save: "Save analysis",
    cancel: "Cancel",
    del: "delete",
    delTitle: "Delete this analysis?",
    delBody: "This cost-benefit analysis will be permanently deleted.",
    delConfirm: "Delete",
    edit: "open",
  },
} as const;

export function CBAModal({
  visible,
  onClose,
  initialSubject,
}: {
  visible: boolean;
  onClose: () => void;
  /** Çekirdek inanç panosundan gelirse konu önden dolu gelir */
  initialSubject?: string;
}) {
  const { cbas, upsertCba, removeCba } = useStore();
  const lang = useLang();
  const L = STR[lang];

  const [editing, setEditing] = useState<CBA | null>(null);
  const [subject, setSubject] = useState("");
  const [pros, setPros] = useState<string[]>([]);
  const [cons, setCons] = useState<string[]>([]);
  const [proInput, setProInput] = useState("");
  const [conInput, setConInput] = useState("");
  const [weight, setWeight] = useState(50);
  const [mode, setMode] = useState<"list" | "form">("list");

  useEffect(() => {
    if (visible) {
      if (initialSubject) {
        // Reopen an existing analysis of the same subject instead of duplicating it.
        const existing = cbas.find((c) => c.subject === initialSubject) ?? null;
        openForm(existing, initialSubject);
      } else {
        setMode("list");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, initialSubject]);

  function openForm(cba: CBA | null, subjectPrefill?: string) {
    setEditing(cba);
    setSubject(cba?.subject ?? subjectPrefill ?? "");
    setPros(cba?.pros ?? []);
    setCons(cba?.cons ?? []);
    setWeight(cba?.weight ?? 50);
    setProInput("");
    setConInput("");
    setMode("form");
  }

  async function save() {
    const cba: CBA = {
      id: editing?.id ?? uid(),
      createdAt: editing?.createdAt ?? Date.now(),
      subject: subject.trim(),
      pros: proInput.trim() ? [...pros, proInput.trim()] : pros,
      cons: conInput.trim() ? [...cons, conInput.trim()] : cons,
      weight,
    };
    await upsertCba(cba);
    notifySuccess();
    setMode("list");
  }

  const verdict =
    weight >= 60 ? L.verdictCon : weight <= 40 ? L.verdictPro : L.verdictBalanced;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-ink-950/95">
        <View className="mx-auto w-full max-w-md flex-1 px-6 pt-16">
          <View className="mb-4 flex-row items-center justify-between">
            <SectionHeader title={L.title} />
            <Pressable
              onPress={onClose}
              hitSlop={10}
              className="-mt-3 h-9 w-9 items-center justify-center rounded-full bg-ink-800"
            >
              <X size={16} color={colors.fog500} />
            </Pressable>
          </View>

          {mode === "list" ? (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="gap-3 pb-10">
              <View className="mb-1 flex-row items-center gap-3">
                <Scale size={18} color={colors.sage400} strokeWidth={1.8} />
                <Text className="flex-1 font-inter text-[13px] leading-relaxed text-fog-500">
                  {L.listIntro}
                </Text>
              </View>

              <Button label={L.newBtn} onPress={() => openForm(null)} />

              {cbas.length === 0 ? (
                <Text className="py-6 text-center font-inter text-[13px] text-fog-600">
                  {L.empty}
                </Text>
              ) : (
                cbas.map((c) => (
                  <PressableScale key={c.id} onPress={() => openForm(c)}>
                    <View className="rounded-2xl border border-line bg-ink-850 px-4 py-3.5">
                      <View className="flex-row items-center justify-between gap-3">
                        <Text className="flex-1 font-inter-medium text-[14px] leading-snug text-fog-100">
                          “{c.subject}”
                        </Text>
                        <Pill tone={c.weight >= 60 ? "clay" : c.weight <= 40 ? "sage" : "neutral"}>
                          {100 - c.weight} / {c.weight}
                        </Pill>
                      </View>
                      <View className="mt-2 flex-row items-center justify-between">
                        <Text className="font-inter text-[11px] text-fog-600">
                          {formatDate(c.createdAt)}
                        </Text>
                        <Pressable
                          onPress={() =>
                            confirmDestructive({
                              title: L.delTitle,
                              body: L.delBody,
                              cancel: L.cancel,
                              confirm: L.delConfirm,
                              onConfirm: () => removeCba(c.id),
                            })
                          }
                          hitSlop={8}
                        >
                          <Text className="font-inter text-[11px] text-fog-600">
                            {L.del}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  </PressableScale>
                ))
              )}
            </ScrollView>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerClassName="gap-4 pb-10"
              keyboardShouldPersistTaps="handled"
            >
              <Field label={L.subject} hint={L.subjectHint}>
                <TextArea
                  value={subject}
                  onChangeText={setSubject}
                  className="min-h-[48px]"
                  placeholder={L.subjectPh}
                />
              </Field>

              {/* Avantajlar */}
              <View className="rounded-2xl border border-sage-600/40 bg-sage-500/5 p-4">
                <Text className="font-inter-semibold text-[11px] tracking-widest text-sage-400">
                  {L.pros}
                </Text>
                <Text className="mb-3 mt-0.5 font-inter text-[11px] text-fog-600">
                  {L.prosHint}
                </Text>
                {pros.map((p, i) => (
                  <View key={i} className="mb-2 flex-row items-center gap-2">
                    <Text className="flex-1 font-inter text-[13px] text-fog-100">
                      · {p}
                    </Text>
                    <Pressable
                      onPress={() => setPros(pros.filter((_, j) => j !== i))}
                      hitSlop={8}
                    >
                      <X size={13} color={colors.fog600} />
                    </Pressable>
                  </View>
                ))}
                <View className="flex-row items-end gap-2">
                  <View className="flex-1">
                    <TextArea
                      value={proInput}
                      onChangeText={setProInput}
                      className="min-h-[44px]"
                      placeholder={L.prosPh}
                    />
                  </View>
                  <Pressable
                    onPress={() => {
                      if (!proInput.trim()) return;
                      tapLight();
                      setPros([...pros, proInput.trim()]);
                      setProInput("");
                    }}
                    className="h-11 w-11 items-center justify-center rounded-xl border border-sage-600/50 bg-sage-500/10"
                  >
                    <Plus size={18} color={colors.sage400} />
                  </Pressable>
                </View>
              </View>

              {/* Bedeller */}
              <View className="rounded-2xl border border-clay/40 bg-clay/5 p-4">
                <Text className="font-inter-semibold text-[11px] tracking-widest text-clay">
                  {L.cons}
                </Text>
                <Text className="mb-3 mt-0.5 font-inter text-[11px] text-fog-600">
                  {L.consHint}
                </Text>
                {cons.map((c, i) => (
                  <View key={i} className="mb-2 flex-row items-center gap-2">
                    <Text className="flex-1 font-inter text-[13px] text-fog-100">
                      · {c}
                    </Text>
                    <Pressable
                      onPress={() => setCons(cons.filter((_, j) => j !== i))}
                      hitSlop={8}
                    >
                      <X size={13} color={colors.fog600} />
                    </Pressable>
                  </View>
                ))}
                <View className="flex-row items-end gap-2">
                  <View className="flex-1">
                    <TextArea
                      value={conInput}
                      onChangeText={setConInput}
                      className="min-h-[44px]"
                      placeholder={L.consPh}
                    />
                  </View>
                  <Pressable
                    onPress={() => {
                      if (!conInput.trim()) return;
                      tapLight();
                      setCons([...cons, conInput.trim()]);
                      setConInput("");
                    }}
                    className="h-11 w-11 items-center justify-center rounded-xl border border-clay/50 bg-clay/10"
                  >
                    <Plus size={18} color={colors.clay} />
                  </Pressable>
                </View>
              </View>

              {/* Terazi */}
              <Field label={L.weigh}>
                <Slider accent="amber" value={weight} onChange={setWeight} />
                <View className="mt-1 flex-row justify-between">
                  <Text className="font-inter text-[11px] text-sage-400">
                    ← {L.weighLeft}
                  </Text>
                  <Text className="font-inter text-[11px] text-clay">
                    {L.weighRight} →
                  </Text>
                </View>
              </Field>

              <View
                className={cx(
                  "rounded-2xl border px-4 py-3",
                  weight >= 60
                    ? "border-clay/40 bg-clay/10"
                    : weight <= 40
                    ? "border-sage-600/40 bg-sage-500/10"
                    : "border-line bg-ink-850"
                )}
              >
                <Text className="font-inter text-[13px] leading-relaxed text-fog-300">
                  {verdict}
                </Text>
              </View>

              <View className="flex-row gap-3">
                <Button
                  variant="ghost"
                  label={L.cancel}
                  onPress={() => setMode("list")}
                  className="flex-1"
                />
                <Button
                  label={L.save}
                  disabled={!subject.trim()}
                  className="flex-[2]"
                  onPress={save}
                />
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}
