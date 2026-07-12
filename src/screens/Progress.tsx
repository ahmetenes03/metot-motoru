import { ScrollView, Text, View } from "react-native";
import { useStore } from "../lib/store";
import { DISTORTIONS } from "../data/distortions";
import { Card, EmptyState, SectionHeader } from "../components/ui";

export function Progress() {
  const { logs, experiments } = useStore();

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

  // Duygu yatışması: yeniden puanlanan duygularda önce→sonra farkı
  const reRatedEmotions = logs
    .flatMap((l) => l.emotions)
    .filter((e) => e.after != null);
  const avgRelief =
    reRatedEmotions.length > 0
      ? Math.round(
          reRatedEmotions.reduce((s, e) => s + (e.before - (e.after ?? 0)), 0) /
            reRatedEmotions.length
        )
      : 0;

  // Çarpıtma frekansı
  const counts = new Map<string, number>();
  for (const t of allThoughts)
    for (const d of t.distortions) counts.set(d, (counts.get(d) ?? 0) + 1);
  const maxCount = Math.max(1, ...counts.values());
  const ranked = DISTORTIONS.map((d) => ({ ...d, n: counts.get(d.id) ?? 0 }))
    .filter((d) => d.n > 0)
    .sort((a, b) => b.n - a.n);

  // Deney istatistikleri: kehanet payı
  const resolved = experiments.filter((e) => e.resolvedAt != null);
  const avgGap =
    resolved.length > 0
      ? Math.round(
          resolved.reduce(
            (s, e) => s + (e.predictedSeverity - (e.actualSeverity ?? 0)),
            0
          ) / resolved.length
        )
      : 0;

  if (logs.length === 0 && experiments.length === 0) {
    return (
      <EmptyState
        title="Henüz veri yok."
        body="Kayıt ve deneyler biriktikçe örüntülerin burada belirginleşecek."
      />
    );
  }

  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-5 px-4 pb-10 pt-2">
      {/* Düşünce çalışması */}
      <View className="gap-3">
        <SectionHeader title="Düşünce çalışması" />
        <View className="flex-row gap-3">
          <Stat value={logs.length} label="kayıt" />
          <Stat value={reworked.length} label="yeniden çerçevelenen" />
          <Stat
            value={avgShift > 0 ? `−${avgShift}` : "0"}
            label="ort. inanç düşüşü"
            accent
          />
        </View>

        {avgShift > 0 || avgRelief > 0 ? (
          <Card>
            <Text className="font-inter text-sm leading-relaxed text-fog-300">
              {avgShift > 0 ? (
                <>
                  Bir düşünceyle çalıştığında, ona olan inancın ortalama{" "}
                  <Text className="font-inter-semibold text-sage-400">
                    {avgShift} puan
                  </Text>{" "}
                  düşüyor.
                </>
              ) : null}
              {avgShift > 0 && avgRelief > 0 ? " " : ""}
              {avgRelief > 0 ? (
                <>
                  Duyguların da çalışma sonunda ortalama{" "}
                  <Text className="font-inter-semibold text-sage-400">
                    {avgRelief} puan
                  </Text>{" "}
                  yatışıyor.
                </>
              ) : null}{" "}
              Bu, beynin ilk ürettiği şeyin kesin gerçek olmadığının kanıtı —
              senin verinle.
            </Text>
          </Card>
        ) : null}
      </View>

      {/* Kehanet payı */}
      {resolved.length > 0 ? (
        <View className="gap-3">
          <SectionHeader title="Beklenen vs Gerçek" />
          <View className="flex-row gap-3">
            <Stat value={experiments.length} label="deney" />
            <Stat value={resolved.length} label="sonuçlanan" />
            <Stat
              value={avgGap > 0 ? `+${avgGap}` : `${avgGap}`}
              label="ort. kehanet payı"
              accent={avgGap > 0}
            />
          </View>
          {avgGap > 0 ? (
            <Card>
              <Text className="font-inter text-sm leading-relaxed text-fog-300">
                Beynin felaket senaryoları, gerçeğin ortalama{" "}
                <Text className="font-inter-semibold text-sage-400">
                  {avgGap} puan üstünde
                </Text>{" "}
                çıkıyor. Bir dahaki felaket tahmininde bu sayıyı hatırla.
              </Text>
            </Card>
          ) : null}
        </View>
      ) : null}

      {/* Çarpıtma frekansı */}
      {ranked.length > 0 ? (
        <View className="gap-3">
          <SectionHeader title="En sık düştüğün tuzaklar" />
          <Card>
            <View className="gap-3.5">
              {ranked.map((d) => (
                <View key={d.id}>
                  <View className="mb-1.5 flex-row items-baseline justify-between">
                    <Text className="font-inter-medium text-sm text-fog-100">
                      {d.name}
                    </Text>
                    <Text
                      className="font-inter text-xs text-fog-600"
                      style={{ fontVariant: ["tabular-nums"] }}
                    >
                      {d.n}×
                    </Text>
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
        </View>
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
    <Card className="flex-1 items-center px-2 py-4">
      <Text
        className={
          "font-inter-bold text-2xl " + (accent ? "text-sage-400" : "text-fog-100")
        }
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {value}
      </Text>
      <Text className="mt-1 text-center font-inter text-[11px] leading-tight text-fog-600">
        {label}
      </Text>
    </Card>
  );
}
