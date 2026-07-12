import { ScrollView, Text, View } from "react-native";
import { useMoodLogs } from "../lib/store";
import { DISTORTIONS } from "../data/distortions";
import { Card } from "../components/ui";

export function Progress() {
  const { logs } = useMoodLogs();

  const allThoughts = logs.flatMap((l) => l.thoughts);
  const reworked = allThoughts.filter((t) => t.beliefAfter != null);
  const avgShift =
    reworked.length > 0
      ? Math.round(
          reworked.reduce(
            (s, t) => s + (t.beliefBefore - (t.beliefAfter ?? 0)),
            0
          ) / reworked.length
        )
      : 0;

  const counts = new Map<string, number>();
  for (const t of allThoughts)
    for (const d of t.distortions) counts.set(d, (counts.get(d) ?? 0) + 1);
  const maxCount = Math.max(1, ...counts.values());
  const ranked = DISTORTIONS.map((d) => ({ ...d, n: counts.get(d.id) ?? 0 }))
    .filter((d) => d.n > 0)
    .sort((a, b) => b.n - a.n);

  if (logs.length === 0) {
    return (
      <View className="flex-1 items-center justify-center px-8">
        <Text className="text-center text-sm text-fog-600">
          Veri biriktikçe örüntülerin burada belirginleşecek.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-5 px-4 py-2 pb-10">
      <View className="flex-row gap-3">
        <Stat value={logs.length} label="kayıt" />
        <Stat value={reworked.length} label="yeniden çerçevelenen" />
        <Stat value={avgShift > 0 ? `−${avgShift}` : "0"} label="ort. inanç düşüşü" accent />
      </View>

      {avgShift > 0 ? (
        <Card>
          <Text className="text-sm leading-relaxed text-fog-300">
            Bir düşünceyle çalıştığında, ona olan inancın ortalama{" "}
            <Text className="font-semibold text-sage-400">{avgShift} puan</Text>{" "}
            düşüyor. Bu, beynin ilk ürettiği şeyin kesin gerçek olmadığının kanıtı
            — senin verinle.
          </Text>
        </Card>
      ) : null}

      {ranked.length > 0 ? (
        <Card>
          <Text className="mb-4 text-sm font-medium text-fog-300">
            En sık düştüğün tuzaklar
          </Text>
          <View className="gap-3">
            {ranked.map((d) => (
              <View key={d.id}>
                <View className="mb-1 flex-row items-baseline justify-between">
                  <Text className="text-sm text-fog-100">{d.name}</Text>
                  <Text className="text-xs text-fog-600">{d.n}×</Text>
                </View>
                <View className="h-2 overflow-hidden rounded-full bg-ink-800">
                  <View
                    className="h-full rounded-full bg-sage-500"
                    style={{ width: `${(d.n / maxCount) * 100}%` }}
                  />
                </View>
              </View>
            ))}
          </View>
        </Card>
      ) : null}
    </ScrollView>
  );
}

function Stat({
  value,
  label,
  accent,
}: {
  value: number | string;
  label: string;
  accent?: boolean;
}) {
  return (
    <Card className="flex-1 items-center p-4">
      <Text
        className={
          "text-2xl font-semibold " + (accent ? "text-sage-400" : "text-fog-100")
        }
      >
        {value}
      </Text>
      <Text className="mt-1 text-center text-[11px] leading-tight text-fog-600">
        {label}
      </Text>
    </Card>
  );
}
