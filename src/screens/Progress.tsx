import { useState } from "react";
import type { Victory } from "../types";
import { ScrollView, Text, View } from "react-native";
import { useStore } from "../lib/store";
import { DISTORTIONS } from "../data/distortions";
import { phq9Band } from "../data/phq9";
import {
  Button,
  Card,
  EmptyState,
  Ring,
  SectionHeader,
  TextArea,
} from "../components/ui";
import { uid } from "../lib/utils";
import { formatDate } from "../lib/utils";
import { notifySuccess } from "../lib/haptics";
import { CheckInModal } from "../components/CheckInModal";
import { cx } from "../lib/utils";

export function Progress() {
  const { logs, experiments, checkIns, taskPlans, victories, addVictory } = useStore();
  const [victoryText, setVictoryText] = useState("");
  const [measureOpen, setMeasureOpen] = useState(false);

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

  // Görev istatistikleri: adımların zorluk/tatmin tahmin hatası
  const doneSteps = taskPlans
    .flatMap((p) => p.steps)
    .filter((s) => s.doneAt != null);
  const avgDiffGap =
    doneSteps.length > 0
      ? Math.round(
          doneSteps.reduce(
            (s, x) => s + (x.predictedDifficulty - (x.actualDifficulty ?? 0)),
            0
          ) / doneSteps.length
        )
      : 0;
  const avgSatGap =
    doneSteps.length > 0
      ? Math.round(
          doneSteps.reduce(
            (s, x) => s + ((x.actualSatisfaction ?? 0) - x.predictedSatisfaction),
            0
          ) / doneSteps.length
        )
      : 0;

  // Ölçüm verileri
  const latest = checkIns[0];
  const daysSince = latest
    ? Math.floor((Date.now() - latest.createdAt) / 86_400_000)
    : null;
  const trend = [...checkIns].slice(0, 8).reverse(); // eskiden yeniye son 8

  // Sessiz Başarılar: otomatik türetilen + elle eklenen mikro zaferler
  const silentWins: { key: string; date: number; text: string; src: string }[] = [
    ...victories.map((v) => ({
      key: "v" + v.id,
      date: v.createdAt,
      text: v.text,
      src: "kendin ekledin",
    })),
    ...experiments
      .filter((e) => e.resolvedAt != null)
      .map((e) => ({
        key: "e" + e.id,
        date: e.resolvedAt ?? 0,
        text: e.plan === "Bu senaryoyu gerçekle test et" ? e.prediction : e.plan,
        src: "yüzleştin",
      })),
    ...taskPlans.flatMap((p) =>
      p.steps
        .filter((st) => st.doneAt != null)
        .map((st) => ({
          key: "s" + st.id,
          date: st.doneAt ?? 0,
          text: st.text,
          src: "yaptın",
        }))
    ),
  ].sort((a, b) => b.date - a.date);

  async function handleAddVictory() {
    if (!victoryText.trim()) return;
    const v: Victory = { id: uid(), createdAt: Date.now(), text: victoryText.trim() };
    await addVictory(v);
    notifySuccess();
    setVictoryText("");
  }

  if (
    logs.length === 0 &&
    experiments.length === 0 &&
    checkIns.length === 0 &&
    taskPlans.length === 0
  ) {
    return (
      <View className="flex-1">
        <CheckInModal visible={measureOpen} onClose={() => setMeasureOpen(false)} />
        <View className="px-4 pt-2">
          <MeasureCard
            latest={undefined}
            daysSince={null}
            trend={[]}
            onStart={() => setMeasureOpen(true)}
          />
        </View>
        <EmptyState
          title="Henüz veri yok."
          body="İlk ölçümünü yap; kayıt ve deneyler biriktikçe örüntülerin burada belirginleşecek."
        />
      </View>
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} className="flex-1" contentContainerClassName="gap-5 px-4 pb-10 pt-2">
      <CheckInModal visible={measureOpen} onClose={() => setMeasureOpen(false)} />

      {/* Ölçüm — kitabın ilk adımı: ölçmediğini iyileştiremezsin */}
      <View className="gap-3">
        <SectionHeader title="Ruh hali ölçümü" hint="PHQ-9 · 2 haftalık fotoğraf" />
        <MeasureCard
          latest={latest}
          daysSince={daysSince}
          trend={trend}
          onStart={() => setMeasureOpen(true)}
        />
      </View>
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

      {/* Erteleme — adım tahmin hatası */}
      {doneSteps.length > 0 ? (
        <View className="gap-3">
          <SectionHeader title="Erteleme" />
          <View className="flex-row gap-3">
            <Stat value={taskPlans.length} label="görev" />
            <Stat value={doneSteps.length} label="biten adım" />
            <Stat
              value={avgDiffGap > 0 ? `−${avgDiffGap}` : `${avgDiffGap}`}
              label="beklenenden kolay"
              accent={avgDiffGap > 0}
            />
          </View>
          {avgDiffGap > 0 || avgSatGap > 0 ? (
            <Card>
              <Text className="font-inter text-sm leading-relaxed text-fog-300">
                Yaptığın adımlar, korktuğundan ortalama{" "}
                {avgDiffGap > 0 ? (
                  <Text className="font-inter-semibold text-sage-400">
                    %{avgDiffGap} daha kolay
                  </Text>
                ) : (
                  "benzer zorlukta"
                )}
                {avgSatGap > 0 ? (
                  <>
                    {" "}
                    çıkıyor ve beklediğinden{" "}
                    <Text className="font-inter-semibold text-sage-400">
                      %{avgSatGap} daha tatmin edici
                    </Text>
                  </>
                ) : null}
                . "Başlayamam" hissi, verinle çürüyor.
              </Text>
            </Card>
          ) : null}
        </View>
      ) : null}

      {/* Sessiz Başarılar — dünyanın görmediği zaferler */}
      <View className="gap-3">
        <SectionHeader title="Sessiz başarılar" hint={silentWins.length > 0 ? `${silentWins.length}` : undefined} />
        <Card className="gap-3">
          <Text className="font-inter text-[13px] leading-relaxed text-fog-500">
            Dünyanın görmediği ama senin için büyük olan anlar: yüzleştiğin
            senaryolar, bitirdiğin adımlar, bir de kimsenin bilmediği o anlar —
            onları buraya sen yaz.
          </Text>
          <View className="gap-2">
            <TextArea
              value={victoryText}
              onChangeText={setVictoryText}
              placeholder="Örn: O telefona cevap verdim."
              className="min-h-[48px]"
            />
            <Button
              variant="subtle"
              label="Sessiz zaferi kaydet"
              disabled={!victoryText.trim()}
              onPress={handleAddVictory}
            />
          </View>
          {silentWins.length > 0 ? (
            <View className="gap-2 border-t border-line pt-3">
              {silentWins.slice(0, 8).map((w) => (
                <View key={w.key} className="flex-row items-start gap-2.5">
                  <View className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber" />
                  <View className="flex-1">
                    <Text className="font-inter text-[13px] leading-snug text-fog-100">
                      {w.text}
                    </Text>
                    <Text className="mt-0.5 font-inter text-[11px] text-fog-600">
                      {formatDate(w.date)} · {w.src}
                    </Text>
                  </View>
                </View>
              ))}
              {silentWins.length > 8 ? (
                <Text className="font-inter text-[11px] text-fog-600">
                  + {silentWins.length - 8} zafer daha arşivde
                </Text>
              ) : null}
            </View>
          ) : null}
        </Card>
      </View>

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

function MeasureCard({
  latest,
  daysSince,
  trend,
  onStart,
}: {
  latest: import("../types").CheckIn | undefined;
  daysSince: number | null;
  trend: import("../types").CheckIn[];
  onStart: () => void;
}) {
  return (
    <Card className="gap-4">
      {latest ? (
        <View className="flex-row items-center gap-4">
          <Ring value={latest.total} max={27} label="/ 27" />
          <View className="flex-1">
            <Text className="font-inter-semibold text-[15px] text-fog-100">
              {phq9Band(latest.total).label}
            </Text>
            <Text className="mt-0.5 font-inter text-[11px] text-fog-600">
              {daysSince === 0
                ? "bugün ölçüldü"
                : daysSince === 1
                ? "dün ölçüldü"
                : `${daysSince} gün önce ölçüldü`}
            </Text>
          </View>

          {/* Mini trend: son 8 ölçüm */}
          {trend.length > 1 ? (
            <View className="flex-row items-end gap-1.5">
              {trend.map((c) => (
                <View key={c.id} className="items-center gap-1">
                  <View
                    className={cx(
                      "w-3 rounded-t",
                      c.id === latest.id ? "bg-sage-400" : "bg-ink-600"
                    )}
                    style={{ height: 6 + (c.total / 27) * 42 }}
                  />
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : (
        <Text className="font-inter text-sm leading-relaxed text-fog-300">
          Burns'ün ilk kuralı: ölçmediğini iyileştiremezsin. 9 soru, bir
          dakikadan kısa — iki haftalık fotoğrafını çek, trendi burada izle.
        </Text>
      )}
      <Button
        variant={latest && daysSince != null && daysSince < 7 ? "subtle" : "primary"}
        label={latest ? "Yeni ölçüm yap" : "İlk ölçümü yap"}
        onPress={onStart}
      />
      {latest && daysSince != null && daysSince >= 7 ? (
        <Text className="font-inter text-[11px] text-fog-600">
          Haftalık ritim en sağlıklısı — yeni bir ölçümün zamanı gelmiş.
        </Text>
      ) : null}
    </Card>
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
          "font-display text-2xl " + (accent ? "text-sage-400" : "text-fog-100")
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
