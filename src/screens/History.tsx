import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { useMoodLogs } from "../lib/store";
import { DISTORTION_MAP } from "../data/distortions";
import { formatDate } from "../lib/utils";
import { Card, Pill } from "../components/ui";

export function History() {
  const { logs, remove } = useMoodLogs();

  function confirmDelete(id: string) {
    Alert.alert("Kaydı sil", "Bu kaydı silmek istediğine emin misin?", [
      { text: "Vazgeç", style: "cancel" },
      { text: "Sil", style: "destructive", onPress: () => remove(id) },
    ]);
  }

  if (logs.length === 0) {
    return (
      <View className="flex-1 items-center justify-center gap-2 px-8">
        <Text className="text-fog-300">Henüz kayıt yok.</Text>
        <Text className="text-center text-sm text-fog-600">
          İlk kaydını tuttuğunda burada birikmeye başlayacak. Zamanla bu bir kanıt
          arşivine dönüşecek.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-4 px-4 py-2 pb-10">
      {logs.map((log) => (
        <Card key={log.id}>
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-xs text-fog-600">{formatDate(log.createdAt)}</Text>
            <View className="flex-row items-center gap-2">
              {log.lowEnergy ? <Pill>düşük enerji</Pill> : null}
              <Pressable onPress={() => confirmDelete(log.id)} hitSlop={8}>
                <Text className="text-xs text-fog-600">sil</Text>
              </Pressable>
            </View>
          </View>

          {log.event ? (
            <Text className="mb-3 text-[15px] leading-relaxed text-fog-100">
              {log.event}
            </Text>
          ) : null}

          {log.emotions.length > 0 ? (
            <View className="mb-3 flex-row flex-wrap gap-2">
              {log.emotions.map((e) => (
                <View
                  key={e.name}
                  className="rounded-full border border-clay/30 bg-clay/10 px-2.5 py-0.5"
                >
                  <Text className="text-xs text-fog-300">
                    {e.name} · {e.before}%
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          {log.thoughts.map((t, idx) => {
            const shift = t.beliefAfter != null ? t.beliefBefore - t.beliefAfter : null;
            return (
              <View
                key={t.id}
                className={
                  idx === 0 ? "" : "mt-3 border-t border-line pt-3"
                }
              >
                <Text className="text-sm text-fog-300">“{t.text}”</Text>
                <View className="mt-2 flex-row flex-wrap items-center gap-2">
                  <Text className="text-xs text-fog-600">
                    inanç {t.beliefBefore}%
                    {t.beliefAfter != null ? (
                      <Text className="text-sage-400"> → {t.beliefAfter}%</Text>
                    ) : null}
                  </Text>
                  {shift != null && shift > 0 ? (
                    <View className="rounded-full bg-sage-500/15 px-2 py-0.5">
                      <Text className="text-xs text-sage-400">−{shift} puan</Text>
                    </View>
                  ) : null}
                  {t.distortions.map((d) => (
                    <Pill key={d}>{DISTORTION_MAP[d]?.name ?? d}</Pill>
                  ))}
                </View>
                {t.rationalResponse ? (
                  <View className="mt-2 rounded-lg bg-ink-900 px-3 py-2">
                    <Text className="text-sm italic leading-relaxed text-fog-500">
                      {t.rationalResponse}
                    </Text>
                  </View>
                ) : null}
              </View>
            );
          })}
        </Card>
      ))}
    </ScrollView>
  );
}
