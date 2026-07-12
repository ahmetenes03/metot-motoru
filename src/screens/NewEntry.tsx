import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { AutomaticThought, Emotion, MoodLog } from "../types";
import { uid, cx } from "../lib/utils";
import { useMoodLogs } from "../lib/store";
import { Button, Card, Field, Slider, TextArea } from "../components/ui";
import { DistortionPicker } from "../components/DistortionPicker";

const EMOTION_PRESETS = [
  "Kaygı",
  "Üzüntü",
  "Öfke",
  "Utanç",
  "Suçluluk",
  "Korku",
  "Yalnızlık",
  "Çaresizlik",
  "Hayal kırıklığı",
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
  const { add } = useMoodLogs();
  const [lowEnergy, setLowEnergy] = useState(false);
  const [event, setEvent] = useState("");
  const [emotions, setEmotions] = useState<Emotion[]>([]);
  const [thoughts, setThoughts] = useState<AutomaticThought[]>([newThought()]);
  const [saved, setSaved] = useState(false);

  function toggleEmotion(name: string) {
    setEmotions((prev) =>
      prev.some((e) => e.name === name)
        ? prev.filter((e) => e.name !== name)
        : [...prev, { name, before: 60 }]
    );
  }

  function setEmotionValue(name: string, before: number) {
    setEmotions((prev) => prev.map((e) => (e.name === name ? { ...e, before } : e)));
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

  async function handleSave() {
    const log: MoodLog = {
      id: uid(),
      createdAt: Date.now(),
      event: event.trim(),
      emotions,
      thoughts: thoughts.filter((t) => t.text.trim().length > 0),
      lowEnergy,
    };
    await add(log);
    setSaved(true);
    setTimeout(() => {
      resetForm();
      onSaved();
    }, 900);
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
      <View className="flex-1 items-center justify-center gap-3 px-8">
        <View className="h-14 w-14 items-center justify-center rounded-full bg-sage-500/20">
          <Text className="text-2xl text-sage-400">✓</Text>
        </View>
        <Text className="text-lg font-medium text-fog-100">Kaydedildi.</Text>
        <Text className="text-center text-sm text-fog-500">
          {lowEnergy
            ? "Yarım da olsa kayıt kayıttır. Bugün bu yeterli."
            : "Bir düşünceyi kağıda döktün — beynin artık onunla yüzleşebilir."}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-5 px-4 pb-32 pt-2"
        keyboardShouldPersistTaps="handled"
      >
        {/* Düşük enerji modu */}
        <Pressable
          onPress={() => setLowEnergy((v) => !v)}
          className={cx(
            "flex-row items-center gap-3 rounded-2xl border p-3.5",
            lowEnergy ? "border-amber/40 bg-amber/10" : "border-line bg-ink-850"
          )}
        >
          <View
            className={cx(
              "h-9 w-9 items-center justify-center rounded-full",
              lowEnergy ? "bg-amber/20" : "bg-ink-800"
            )}
          >
            <Text className="text-lg">{lowEnergy ? "🌙" : "⚡"}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-sm font-medium text-fog-100">
              {lowEnergy ? "Düşük enerji günü — açık" : "Bugün enerjim düşük"}
            </Text>
            <Text className="text-xs text-fog-600">
              {lowEnergy
                ? "Sadece olay ve tek bir düşünce yeter. Gerisi opsiyonel."
                : "Formu %10'a indir. Suçluluk yok."}
            </Text>
          </View>
          <View
            className={cx(
              "h-6 w-11 justify-center rounded-full px-0.5",
              lowEnergy ? "bg-amber" : "bg-ink-700"
            )}
          >
            <View
              className={cx(
                "h-5 w-5 rounded-full bg-ink-950",
                lowEnergy ? "self-end" : "self-start"
              )}
            />
          </View>
        </Pressable>

        {/* 1 — Olay */}
        <Card>
          <Field label="Ne oldu?" hint="tetikleyen durum">
            <TextArea
              value={event}
              onChangeText={setEvent}
              placeholder="Kısaca, olduğu gibi. Örn: Mesajıma cevap gelmedi."
            />
          </Field>
        </Card>

        {/* 2 — Duygular */}
        <Card>
          <Text className="mb-3 text-sm font-medium text-fog-300">Ne hissettin?</Text>
          <View className="flex-row flex-wrap gap-2">
            {EMOTION_PRESETS.map((name) => {
              const on = emotions.some((e) => e.name === name);
              return (
                <Pressable
                  key={name}
                  onPress={() => toggleEmotion(name)}
                  className={cx(
                    "rounded-full border px-3.5 py-1.5",
                    on
                      ? "border-clay/50 bg-clay/15"
                      : "border-line bg-ink-900"
                  )}
                >
                  <Text className={cx("text-sm", on ? "text-fog-100" : "text-fog-500")}>
                    {name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {emotions.length > 0 ? (
            <View className="mt-4 gap-3 border-t border-line pt-4">
              {emotions.map((e) => (
                <View key={e.name}>
                  <Text className="mb-1.5 text-xs text-fog-500">{e.name}</Text>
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

        {/* 3 — Otomatik düşünceler */}
        <View className="gap-4">
          <View className="flex-row items-center justify-between px-1">
            <Text className="text-sm font-medium text-fog-300">
              Aklından ne geçti?
            </Text>
            <Text className="text-xs text-fog-600">otomatik düşünceler</Text>
          </View>

          {thoughts.map((t, i) => (
            <Card key={t.id} className="gap-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-xs text-fog-600">Düşünce {i + 1}</Text>
                {thoughts.length > 1 ? (
                  <Pressable
                    onPress={() =>
                      setThoughts((prev) => prev.filter((x) => x.id !== t.id))
                    }
                  >
                    <Text className="text-xs text-fog-600">kaldır</Text>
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

              {!lowEnergy ? (
                <>
                  <View>
                    <Text className="mb-2 text-sm font-medium text-fog-300">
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
      </ScrollView>

      {/* Sabit kaydet çubuğu */}
      <View className="absolute inset-x-0 bottom-0 border-t border-line bg-ink-900 px-4 pb-8 pt-3">
        <Button label="Kaydet" disabled={!canSave} onPress={handleSave} />
      </View>
    </View>
  );
}
