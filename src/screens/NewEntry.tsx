import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { popEnter } from "../lib/motion";
import type { AutomaticThought, Emotion, MoodLog } from "../types";
import { uid, cx } from "../lib/utils";
import { useStore } from "../lib/store";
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

const EMOTION_PRESETS = [
  "Kaygı",
  "Üzüntü",
  "Öfke",
  "Utanç",
  "Suçluluk",
  "Korku",
  "Panik",
  "Yalnızlık",
  "Çaresizlik",
  "Umutsuzluk",
  "Hayal kırıklığı",
  "Boşluk",
];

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
  const { addLog, logs } = useStore();
  const [lowEnergy, setLowEnergy] = useState(false);
  const [event, setEvent] = useState("");
  const [emotions, setEmotions] = useState<Emotion[]>([]);
  const [thoughts, setThoughts] = useState<AutomaticThought[]>([newThought()]);
  const [saved, setSaved] = useState(false);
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
    const log: MoodLog = {
      id: uid(),
      createdAt: Date.now(),
      event: event.trim(),
      emotions,
      thoughts: thoughts.filter((t) => t.text.trim().length > 0),
      lowEnergy,
    };
    await addLog(log);
    notifySuccess();
    setSaved(true);
    setTimeout(() => {
      resetForm();
      onSaved();
    }, 1100);
  }

  function resetForm() {
    setSaved(false);
    setLowEnergy(false);
    setEvent("");
    setEmotions([]);
    setThoughts([newThought()]);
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
          Kaydedildi.
        </Text>
        <Text className="text-center font-inter text-sm leading-relaxed text-fog-500">
          {lowEnergy
            ? "Yarım da olsa kayıt kayıttır. Bugün bu yeterli."
            : "Bir düşünceyi kağıda döktün — beynin artık onunla yüzleşebilir."}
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
        <HintCard
          steps={[
            "Seni sarsan olayı kısaca yaz, hissettiğin duyguları seç ve şiddetini işaretle.",
            "Aklından geçen düşünceyi OLDUĞU GİBİ yaz; hangi düşünce tuzağına benzediğini seç (kartlardaki ? işaretinde örnekler var).",
            "'Bir arkadaşın söyleseydi ne derdin?' — rasyonel cevabını yaz ve inancını yeniden puanla. Düşüş, senin toplanmış kanıtındır.",
            "Kafan çok karışıksa hiçbirini yapma: üstteki 🧶 kapıdan her şeyi dök, ayırmayı uygulama yapar.",
          ]}
        />

        {/* Sıfır kararlı kriz kapısı: Düğüm Çözücü */}
        <Pressable
          onPress={() => {
            tapMedium();
            setKnotOpen(true);
          }}
          className="flex-row items-center gap-3.5 rounded-3xl border border-sage-600/40 bg-sage-500/10 p-4"
        >
          <View className="h-10 w-10 items-center justify-center rounded-full bg-sage-500/20">
            <Text className="text-lg">🧶</Text>
          </View>
          <View className="flex-1">
            <Text className="font-inter-medium text-sm text-fog-100">
              Kafan mı karıştı?
            </Text>
            <Text className="mt-0.5 font-inter text-xs text-fog-600">
              Her şeyi dök — ayırmayı ben yaparım. Hiçbir şey seçmene gerek yok.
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
              işlenmemiş düşünce bekliyor
            </Text>
            <Text className="font-inter text-[12px] text-fog-600">çalış →</Text>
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
            <Text className="text-lg">{lowEnergy ? "🌙" : "⚡"}</Text>
          </View>
          <View className="flex-1">
            <Text className="font-inter-medium text-sm text-fog-100">
              {lowEnergy ? "Düşük enerji günü — açık" : "Bugün enerjim düşük"}
            </Text>
            <Text className="mt-0.5 font-inter text-xs text-fog-600">
              {lowEnergy
                ? "Sadece olay ve tek bir düşünce yeter. Gerisi opsiyonel."
                : "Formu %10'a indir. Suçluluk yok."}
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
          <SectionHeader index="01" title="Olay" hint="tetikleyen durum" />
          <TextArea
            value={event}
            onChangeText={setEvent}
            placeholder="Kısaca, olduğu gibi. Örn: Mesajıma cevap gelmedi."
          />
        </Card>

        {/* 02 — Duygular */}
        <Card>
          <SectionHeader index="02" title="Duygu" hint="ne hissettin" />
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
                  title={thoughts.length > 1 ? `Düşünce ${i + 1}` : "Düşünce"}
                  hint="aklından ne geçti"
                />
                {thoughts.length > 1 ? (
                  <Pressable
                    onPress={() =>
                      setThoughts((prev) => prev.filter((x) => x.id !== t.id))
                    }
                    hitSlop={8}
                    className="-mt-3"
                  >
                    <Text className="font-inter text-xs text-fog-600">kaldır</Text>
                  </Pressable>
                ) : null}
              </View>

              <TextArea
                value={t.text}
                onChangeText={(text) => updateThought(t.id, { text })}
                placeholder="Kafandan tam olarak ne geçtiyse. Örn: Kimse beni ciddiye almıyor."
              />

              <Field label="Bu düşünceye ne kadar inanıyorsun?">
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
                          çekirdek inanç · {t.deepDive.length} katman
                        </Text>
                        <Text className="mt-0.5 font-inter-medium text-[13px] text-sage-400">
                          “{t.deepDive[t.deepDive.length - 1]}”
                        </Text>
                      </>
                    ) : (
                      <>
                        <Text className="font-inter-medium text-[13px] text-fog-300">
                          Derine in
                        </Text>
                        <Text className="mt-0.5 font-inter text-[11px] text-fog-600">
                          Bu düşüncenin altında ne var? (dikey ok)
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
                      Bu düşünce hangisine benziyor?
                    </Text>
                    <DistortionPicker
                      selected={t.distortions}
                      onToggle={(dId) => toggleDistortion(t.id, dId)}
                    />
                  </View>

                  <Field label="Rasyonel cevap" hint="daha dengeli, kanıta dayalı">
                    <TextArea
                      value={t.rationalResponse}
                      onChangeText={(text) =>
                        updateThought(t.id, { rationalResponse: text })
                      }
                      placeholder="Bir arkadaşın bunu söyleseydi ne derdin?"
                    />
                  </Field>

                  {t.rationalResponse.trim() ? (
                    <Field label="Şimdi o düşünceye ne kadar inanıyorsun?">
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
              label="+ Bir düşünce daha"
              onPress={() => setThoughts((prev) => [...prev, newThought()])}
            />
          ) : null}
        </View>

        {/* 04 — Duyguları yeniden puanla (Burns'ün kapanış adımı) */}
        {showReRate ? (
          <Card>
            <SectionHeader index="04" title="Yeniden puanla" hint="çalışmadan sonra" />
            <Text className="mb-4 font-inter text-[13px] leading-relaxed text-fog-500">
              Rasyonel cevabını yazdın. Şimdi aynı duygulara tekrar bak — şu an
              ne şiddette?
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
                      önce %{e.before}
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
      <View className="absolute inset-x-0 bottom-0 border-t border-line bg-ink-900/95 px-4 pb-3 pt-3">
        <Button label="Kaydet" disabled={!canSave} onPress={handleSave} />
      </View>

      {/* Bekleyen düşünceler */}
      <PendingThoughtsModal
        visible={pendingOpen}
        onClose={() => setPendingOpen(false)}
        onPick={(thoughtText) => {
          setEvent("Zihin dökümü");
          setThoughts([{ ...newThought(), text: thoughtText }]);
        }}
      />

      {/* Düğüm Çözücü */}
      <KnotModal
        visible={knotOpen}
        onClose={() => setKnotOpen(false)}
        onWorkThought={(thoughtText) => {
          // Döküm sonrası "şimdi çalış": form o düşünceyle önden doldurulur
          setEvent("Zihin dökümü");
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
