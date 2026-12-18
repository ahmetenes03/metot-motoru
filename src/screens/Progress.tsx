import { useState } from "react";
import type { Victory } from "../types";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useStore } from "../lib/store";
import { getDistortions } from "../data/distortions";
import { phq9Band } from "../data/phq9";
import { useLang, type Lang } from "../i18n";
import {
  Button,
  Card,
  EmptyState,
  Ring,
  SectionHeader,
  TextArea,
} from "../components/ui";
import { uid, pct } from "../lib/utils";
import { formatDate } from "../lib/utils";
import { notifySuccess } from "../lib/haptics";
import { CheckInModal } from "../components/CheckInModal";
import { CBAModal } from "../components/CBAModal";
import { cx } from "../lib/utils";

const STR = {
  tr: {
    secMeasure: "Ruh hali ölçümü", secMeasureHint: "PHQ-9 · 2 haftalık fotoğraf",
    secThought: "Düşünce çalışması",
    secExp: "Beklenen vs Gerçek",
    secTask: "Erteleme",
    secWins: "Sessiz başarılar",
    secCores: "Çekirdek inançlar",
    coresIntro: "Dikey ok'un vardığı son duraklar. Tekrar edenler, senaryolarını yazan senaristlerdir — masaya yatır.",
    weighBtn: "masaya yatır",
    secTraps: "En sık düştüğün tuzaklar",
    stLogs: "kayıt", stReworked: "yeniden çerçevelenen", stShift: "ort. inanç düşüşü",
    stExps: "deney", stResolved: "sonuçlanan", stGap: "ort. kehanet payı",
    stTasks: "görev", stSteps: "biten adım", stEasier: "beklenenden kolay",
    beliefA: "Bir düşünceyle çalıştığında, ona olan inancın ortalama", pts: "puan", beliefB: "düşüyor.",
    reliefA: "Duyguların da çalışma sonunda ortalama", reliefB: "yatışıyor.",
    tail: "Bu, beynin ilk ürettiği şeyin kesin gerçek olmadığının kanıtı — senin verinle.",
    gapA: "Beynin felaket senaryoları, gerçeğin ortalama", gapBold: "puan üstünde",
    gapB: "çıkıyor. Bir dahaki felaket tahmininde bu sayıyı hatırla.",
    taskA: "Yaptığın adımlar, korktuğundan ortalama",
    taskEasy: "daha kolay", taskSimilar: "benzer zorlukta",
    taskSatJoin: "çıkıyor ve beklediğinden", taskSatJoinSim: "çıkıyor ve beklediğinden", taskSat: "daha tatmin edici",
    taskEnd: '. "Başlayamam" hissi, verinle çürüyor.',
    emptyTitle: "Henüz veri yok.",
    emptyBody: "İlk ölçümünü yap; kayıt ve deneyler biriktikçe örüntülerin burada belirginleşecek.",
    mIntro: "Burns'ün ilk kuralı: ölçmediğini iyileştiremezsin. 9 soru, bir dakikadan kısa — iki haftalık fotoğrafını çek, trendi burada izle.",
    mToday: "bugün ölçüldü", mYesterday: "dün ölçüldü", mDaysAgo: "{n} gün önce ölçüldü",
    mNew: "Yeni ölçüm yap", mFirst: "İlk ölçümü yap",
    mNudge: "Haftalık ritim en sağlıklısı — yeni bir ölçümün zamanı gelmiş.",
    wIntro: "Dünyanın görmediği ama senin için büyük olan anlar: yüzleştiğin senaryolar, bitirdiğin adımlar, bir de kimsenin bilmediği o anlar — onları buraya sen yaz.",
    wPh: "Örn: O telefona cevap verdim.",
    wSave: "Sessiz zaferi kaydet",
    wSelf: "kendin ekledin", wFaced: "yüzleştin", wDid: "yaptın", wResisted: "direndin",
    wMore: "+ {n} zafer daha arşivde",
  },
  en: {
    secMeasure: "Mood check-in", secMeasureHint: "PHQ-9 · two-week snapshot",
    secThought: "Thought work",
    secExp: "Expected vs Real",
    secTask: "Procrastination",
    secWins: "Silent victories",
    secCores: "Core beliefs",
    coresIntro: "The final stops of your downward arrows. The recurring ones are the screenwriters of your scenarios — put them on the table.",
    weighBtn: "weigh it",
    secTraps: "Your most common traps",
    stLogs: "entries", stReworked: "reframed", stShift: "avg belief drop",
    stExps: "experiments", stResolved: "resolved", stGap: "avg prophecy margin",
    stTasks: "tasks", stSteps: "steps done", stEasier: "easier than feared",
    beliefA: "When you work on a thought, your belief in it drops by an average of", pts: "points", beliefB: ".",
    reliefA: "Your feelings also settle by an average of", reliefB: "after the work.",
    tail: "Proof that your brain's first draft isn't the final truth — in your own data.",
    gapA: "Your brain's catastrophe scenarios come out an average of", gapBold: "points above",
    gapB: "reality. Remember that number next time it prophesies doom.",
    taskA: "The steps you actually did came out on average",
    taskEasy: "easier", taskSimilar: "about as hard as expected",
    taskSatJoin: "than feared, and", taskSatJoinSim: "— and", taskSat: "more satisfying than expected",
    taskEnd: '. The "I can\'t start" feeling is decaying — on your own data.',
    emptyTitle: "No data yet.",
    emptyBody: "Do your first check-in; as entries and experiments pile up, your patterns will sharpen here.",
    mIntro: "Burns' first rule: you can't improve what you don't measure. 9 questions, under a minute — take your two-week snapshot and watch the trend here.",
    mToday: "measured today", mYesterday: "measured yesterday", mDaysAgo: "measured {n} days ago",
    mNew: "New check-in", mFirst: "Do the first check-in",
    mNudge: "A weekly rhythm is healthiest — time for a new check-in.",
    wIntro: "Moments the world never sees but that are huge for you: scenarios you faced, steps you finished, and the ones nobody knows about — write those here yourself.",
    wPh: "E.g., I answered that phone call.",
    wSave: "Save the silent victory",
    wSelf: "added by you", wFaced: "you faced it", wDid: "you did it", wResisted: "you resisted",
    wMore: "+ {n} more victories in the archive",
  },
} as const;

export function Progress() {
  const { logs, experiments, checkIns, taskPlans, victories, habits, cbas, addVictory } =
    useStore();
  const lang = useLang();
  const L = STR[lang];
  const DISTORTIONS = getDistortions(lang);
  const [victoryText, setVictoryText] = useState("");
  const [measureOpen, setMeasureOpen] = useState(false);
  const [cbaSubject, setCbaSubject] = useState<string | null>(null);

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

  // Deney istatistikleri: kehanet payı (keyif modu hariç — ayrı anlam taşır)
  const resolved = experiments.filter(
    (e) => e.resolvedAt != null && e.mode !== "pleasure"
  );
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
  // Calendar days, not 24h blocks: 23:50 yesterday is "yesterday" at 00:10.
  const dayStartOf = (ts: number) => {
    const d = new Date(ts);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };
  const daysSince = latest
    ? Math.round((dayStartOf(Date.now()) - dayStartOf(latest.createdAt)) / 86_400_000)
    : null;
  const trend = [...checkIns].slice(0, 8).reverse(); // eskiden yeniye son 8

  // Sessiz Başarılar: otomatik türetilen + elle eklenen mikro zaferler
  const silentWins: { key: string; date: number; text: string; src: string }[] = [
    ...victories.map((v) => ({
      key: "v" + v.id,
      date: v.createdAt,
      text: v.text,
      src: L.wSelf,
    })),
    ...experiments
      .filter((e) => e.resolvedAt != null)
      .map((e) => ({
        key: "e" + e.id,
        date: e.resolvedAt ?? 0,
        text:
          e.plan === "Bu senaryoyu gerçekle test et" ||
          e.plan === "Test this scenario against reality"
            ? e.prediction
            : e.plan,
        src: L.wFaced,
      })),
    ...taskPlans.flatMap((p) =>
      p.steps
        .filter((st) => st.doneAt != null)
        .map((st) => ({
          key: "s" + st.id,
          date: st.doneAt ?? 0,
          text: st.text,
          src: L.wDid,
        }))
    ),
    ...habits.flatMap((h) =>
      h.log
        .filter((e) => e.kind === "resisted")
        .map((e) => ({
          key: "h" + e.id,
          date: e.at,
          text: h.name,
          src: L.wResisted,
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
    taskPlans.length === 0 &&
    habits.length === 0
  ) {
    return (
      <View className="flex-1">
        <CheckInModal visible={measureOpen} onClose={() => setMeasureOpen(false)} />
        <View className="px-4 pt-2">
          <MeasureCard
            L={L}
            lang={lang}
            latest={undefined}
            daysSince={null}
            trend={[]}
            onStart={() => setMeasureOpen(true)}
          />
        </View>
        <EmptyState
          title={L.emptyTitle}
          body={L.emptyBody}
        />
      </View>
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} className="flex-1" contentContainerClassName="gap-5 px-4 pb-10 pt-2">
      <CheckInModal visible={measureOpen} onClose={() => setMeasureOpen(false)} />

      {/* Ölçüm — kitabın ilk adımı: ölçmediğini iyileştiremezsin */}
      <View className="gap-3">
        <SectionHeader title={L.secMeasure} hint={L.secMeasureHint} />
        <MeasureCard
          L={L}
          lang={lang}
          latest={latest}
          daysSince={daysSince}
          trend={trend}
          onStart={() => setMeasureOpen(true)}
        />
      </View>
      {/* Düşünce çalışması */}
      <View className="gap-3">
        <SectionHeader title={L.secThought} />
        <View className="flex-row gap-3">
          <Stat value={logs.length} label={L.stLogs} />
          <Stat value={reworked.length} label={L.stReworked} />
          <Stat
            value={avgShift > 0 ? `−${avgShift}` : "0"}
            label={L.stShift}
            accent
          />
        </View>

        {avgShift > 0 || avgRelief > 0 ? (
          <Card>
            <Text className="font-inter text-sm leading-relaxed text-fog-300">
              {avgShift > 0 ? (
                <>
                  {L.beliefA}{" "}
                  <Text className="font-inter-semibold text-sage-400">
                    {avgShift} {L.pts}
                  </Text>{" "}
                  {L.beliefB}
                </>
              ) : null}
              {avgShift > 0 && avgRelief > 0 ? " " : ""}
              {avgRelief > 0 ? (
                <>
                  {L.reliefA}{" "}
                  <Text className="font-inter-semibold text-sage-400">
                    {avgRelief} {L.pts}
                  </Text>{" "}
                  {L.reliefB}
                </>
              ) : null}{" "}
              {L.tail}
            </Text>
          </Card>
        ) : null}
      </View>

      {/* Kehanet payı */}
      {resolved.length > 0 ? (
        <View className="gap-3">
          <SectionHeader title={L.secExp} />
          <View className="flex-row gap-3">
            <Stat value={experiments.length} label={L.stExps} />
            <Stat value={resolved.length} label={L.stResolved} />
            <Stat
              value={avgGap > 0 ? `+${avgGap}` : `${avgGap}`}
              label={L.stGap}
              accent={avgGap > 0}
            />
          </View>
          {avgGap > 0 ? (
            <Card>
              <Text className="font-inter text-sm leading-relaxed text-fog-300">
                {L.gapA}{" "}
                <Text className="font-inter-semibold text-sage-400">
                  {avgGap} {L.gapBold}
                </Text>{" "}
                {L.gapB}
              </Text>
            </Card>
          ) : null}
        </View>
      ) : null}

      {/* Erteleme — adım tahmin hatası */}
      {doneSteps.length > 0 ? (
        <View className="gap-3">
          <SectionHeader title={L.secTask} />
          <View className="flex-row gap-3">
            <Stat value={taskPlans.length} label={L.stTasks} />
            <Stat value={doneSteps.length} label={L.stSteps} />
            <Stat
              value={avgDiffGap > 0 ? `−${avgDiffGap}` : `${avgDiffGap}`}
              label={L.stEasier}
              accent={avgDiffGap > 0}
            />
          </View>
          {avgDiffGap > 0 || avgSatGap > 0 ? (
            <Card>
              <Text className="font-inter text-sm leading-relaxed text-fog-300">
                {L.taskA}{" "}
                {avgDiffGap > 0 ? (
                  <Text className="font-inter-semibold text-sage-400">
                    {pct(avgDiffGap, lang)} {L.taskEasy}
                  </Text>
                ) : (
                  L.taskSimilar
                )}
                {avgSatGap > 0 ? (
                  <>
                    {" "}
                    {avgDiffGap > 0 ? L.taskSatJoin : L.taskSatJoinSim}{" "}
                    <Text className="font-inter-semibold text-sage-400">
                      {pct(avgSatGap, lang)} {L.taskSat}
                    </Text>
                  </>
                ) : null}
                {L.taskEnd}
              </Text>
            </Card>
          ) : null}
        </View>
      ) : null}

      {/* Çekirdek inanç panosu */}
      {(() => {
        const coreMap = new Map<string, number>();
        for (const t of allThoughts) {
          const core = t.deepDive?.[t.deepDive.length - 1];
          if (core) coreMap.set(core, (coreMap.get(core) ?? 0) + 1);
        }
        const cores = [...coreMap.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5);
        if (cores.length === 0) return null;
        return (
          <View className="gap-3">
            <SectionHeader title={L.secCores} />
            <Card className="gap-3">
              <Text className="font-inter text-[13px] leading-relaxed text-fog-500">
                {L.coresIntro}
              </Text>
              {cores.map(([text, n]) => {
                const existing = cbas.find((c) => c.subject === text);
                return (
                  <View
                    key={text}
                    className="flex-row items-center gap-3 rounded-2xl bg-ink-900 px-4 py-3"
                  >
                    <View className="flex-1">
                      <Text className="font-inter-medium text-[13px] leading-snug text-fog-100">
                        “{text}”
                      </Text>
                      <Text
                        className="mt-0.5 font-inter text-[11px] text-fog-600"
                        style={{ fontVariant: ["tabular-nums"] }}
                      >
                        {n}×
                        {existing ? `  ·  ${100 - existing.weight}/${existing.weight}` : ""}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setCbaSubject(text)}
                      className="rounded-full border border-line bg-ink-850 px-3 py-1.5"
                    >
                      <Text className="font-inter-medium text-[11px] text-fog-300">
                        {L.weighBtn}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </Card>
          </View>
        );
      })()}

      <CBAModal
        visible={cbaSubject != null}
        initialSubject={cbaSubject ?? undefined}
        onClose={() => setCbaSubject(null)}
      />

      {/* Sessiz Başarılar — dünyanın görmediği zaferler */}
      <View className="gap-3">
        <SectionHeader title={L.secWins} hint={silentWins.length > 0 ? `${silentWins.length}` : undefined} />
        <Card className="gap-3">
          <Text className="font-inter text-[13px] leading-relaxed text-fog-500">
            {L.wIntro}
          </Text>
          <View className="gap-2">
            <TextArea
              value={victoryText}
              onChangeText={setVictoryText}
              placeholder={L.wPh}
              className="min-h-[48px]"
            />
            <Button
              variant="subtle"
              label={L.wSave}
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
                  {L.wMore.replace("{n}", String(silentWins.length - 8))}
                </Text>
              ) : null}
            </View>
          ) : null}
        </Card>
      </View>

      {/* Çarpıtma frekansı */}
      {ranked.length > 0 ? (
        <View className="gap-3">
          <SectionHeader title={L.secTraps} />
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
  L,
  lang,
  latest,
  daysSince,
  trend,
  onStart,
}: {
  L: (typeof STR)["tr"] | (typeof STR)["en"];
  lang: Lang;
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
              {phq9Band(latest.total, lang).label}
            </Text>
            <Text className="mt-0.5 font-inter text-[11px] text-fog-600">
              {daysSince === 0
                ? L.mToday
                : daysSince === 1
                ? L.mYesterday
                : L.mDaysAgo.replace("{n}", String(daysSince))}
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
          {L.mIntro}
        </Text>
      )}
      <Button
        variant={latest && daysSince != null && daysSince < 7 ? "subtle" : "primary"}
        label={latest ? L.mNew : L.mFirst}
        onPress={onStart}
      />
      {latest && daysSince != null && daysSince >= 7 ? (
        <Text className="font-inter text-[11px] text-fog-600">
          {L.mNudge}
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
