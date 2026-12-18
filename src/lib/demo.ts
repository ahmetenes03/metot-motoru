import AsyncStorage from "@react-native-async-storage/async-storage";
import type {
  MoodLog,
  Experiment,
  CheckIn,
  TaskPlan,
  Victory,
  Habit,
  CBA,
  HabitEvent,
} from "../types";
import type { Lang } from "../i18n";
import {
  saveMoodLog,
  saveExperiment,
  saveCheckIn,
  saveTaskPlan,
  saveVictory,
  saveHabit,
  saveCba,
} from "./storage";

/**
 * Demo data — fills every module with a realistic three-week story so the
 * app can be shown (course presentation, screenshots) without typing.
 * All demo ids start with "demo-" so they can be removed without touching
 * the user's own records. Nothing leaves the device.
 */

const DAY = 24 * 60 * 60 * 1000;
const PREFIX = "demo-";

/** Timestamp `days` ago at the given hour (local time). */
function ago(days: number, hour = 21, minute = 0): number {
  const d = new Date(Date.now() - days * DAY);
  d.setHours(hour, minute, 0, 0);
  return d.getTime();
}

const T = {
  tr: {
    logs: [
      {
        d: 19,
        event: "Sunum provasında hocam bir slaytımı eleştirdi.",
        emotions: [["Utanç", 80, 35], ["Kaygı", 70, 40]],
        thought: "Herkesin önünde rezil oldum, bu dersi geçemeyeceğim.",
        dist: ["jump-to-conclusions", "magnify-minimize", "all-or-nothing"],
        rational:
          "Eleştiri tek bir slayt içindi, sunumun geri kalanı için bir şey söylemedi. Geri bildirim almak dersin amacı; bir düzeltme notu dersten kalmak demek değil.",
        b: [85, 30],
        deep: ["Hocam beni yetersiz bulur.", "Notum düşer.", "Yeterince iyi değilim."],
      },
      {
        d: 16,
        event: "Arkadaşım mesajıma iki gündür cevap vermedi.",
        emotions: [["Yalnızlık", 65, 30], ["Kaygı", 55, 25]],
        thought: "Bana kızgın, artık benimle görüşmek istemiyor.",
        dist: ["jump-to-conclusions", "personalization"],
        rational:
          "Sınav haftasında; geçen ay da yoğunken geç yazmıştı. Kızgın olduğuna dair tek bir kanıtım yok. Sormak tahmin etmekten daha ucuz.",
        b: [75, 25],
      },
      {
        d: 13,
        event: "Proje teslimini son güne bıraktım.",
        emotions: [["Suçluluk", 70, 40], ["Çaresizlik", 60, 30]],
        thought: "Ben hep böyleyim, hiçbir işi zamanında bitiremem.",
        dist: ["overgeneralization", "labeling", "should-statements"],
        rational:
          "Geçen dönem iki projeyi erken teslim ettim — 'hep' doğru değil. Erteleme bir davranış, kimliğim değil. İşi küçük adımlara bölünce başlayabiliyorum.",
        b: [80, 35],
      },
      {
        d: 9,
        event: "Staj başvurumdan ret maili geldi.",
        emotions: [["Hayal kırıklığı", 75, 45], ["Umutsuzluk", 50, 20]],
        thought: "Kimse beni işe almayacak.",
        dist: ["overgeneralization", "mental-filter", "discount-positive"],
        rational:
          "Bu tek bir şirketin tek bir kararı. Diğer iki başvurum hâlâ sürüyor ve birinden mülakat daveti aldım.",
        b: [70, 20],
      },
      {
        d: 5,
        event: "Grup toplantısında fikrimi söylemekten çekindim.",
        emotions: [["Kaygı", 60, 30]],
        thought: "Söylersem saçma bulurlar.",
        dist: ["jump-to-conclusions", "emotional-reasoning"],
        rational:
          "Kaygılı hissetmem fikrimin saçma olduğunu kanıtlamaz. Geçen hafta söylediğim öneri kabul edilmişti.",
        b: [65, 30],
      },
      {
        d: 2,
        event: "Yorgun bir gün, sadece kısa not.",
        emotions: [["Boşluk", 45]],
        thought: "Bugün hiçbir şey yapamadım.",
        dist: ["discount-positive"],
        rational: "Derse gittim ve yemeğimi yaptım. Düşük enerjili günde bu kadarı yeterli.",
        b: [60, 35],
        low: true,
      },
    ],
    experiments: [
      {
        d: 18,
        plan: "Derste söz alıp bir soru soracağım.",
        prediction: "Sesim titrer, herkes güler, hoca soruyu aptalca bulur.",
        p: 80,
        outcome: "Sesim biraz titredi ama kimse fark etmedi. Hoca 'güzel soru' dedi.",
        a: 20,
      },
      {
        d: 12,
        plan: "Ertelediğim diş randevusunu telefonla alacağım.",
        prediction: "Telefonda kekelerim, sekreter sinirlenir.",
        p: 65,
        outcome: "İki dakika sürdü, sekreter çok nazikti.",
        a: 10,
      },
      {
        d: 8,
        mode: "pleasure" as const,
        plan: "Arkadaşlarla akşam yürüyüşüne çıkacağım.",
        prediction: "Hiç keyif almayacağım, sadece yorulacağım.",
        p: 20,
        outcome: "Beklediğimden çok güldüm, iyi geldi.",
        a: 70,
      },
      {
        d: 1,
        plan: "Mülakatta zayıf yönümü dürüstçe anlatacağım.",
        prediction: "Bunu duyunca beni hemen elerler.",
        p: 75,
      },
    ],
    tasks: [
      {
        d: 14,
        task: "Mobil uygulama dersi proje raporu",
        tic: "Mükemmel olmayacaksa başlamanın anlamı yok.",
        toc: "Mükemmel değil, teslim edilebilir bir taslak yeterli. Önce başlıkları yazarım.",
        steps: [
          ["Rapor şablonunu aç, başlıkları yaz", 60, 30, 20, 50, 13],
          ["Ekran görüntülerini al", 40, 40, 15, 60, 11],
          ["Sistem mimarisi bölümünü yaz", 75, 50, 50, 70, 6],
          ["Kaynakçayı tamamla", 50, 30],
        ],
      },
      {
        d: 4,
        task: "Odayı toplamak",
        steps: [
          ["Sadece masayı topla (10 dk)", 50, 40, 15, 65, 3],
          ["Kıyafetleri dolaba kaldır", 55, 35],
        ],
      },
    ],
    habits: [
      {
        d: 20,
        type: "build" as const,
        name: "Her sabah 10 sayfa okumak",
        identity: "Ben okuyan biriyim.",
        cue: "Sabah kahvemi koyduktan sonra",
        plan: "Kitabı açıp tek sayfa okumak",
      },
      {
        d: 20,
        type: "break" as const,
        name: "Gece yatakta telefon kaydırmak",
        identity: "Ben uykusuna sahip çıkan biriyim.",
        cue: "Gece yatakta yalnız kalınca",
        plan: "Telefonu şarja masaya koyup kitap almak",
        triggers: ["Gece", "Yorgunluk", "Gece"],
      },
    ],
    cba: {
      subject: "Her şeyi mükemmel yapmalıyım.",
      pros: ["İşlerim özenli oluyor", "Hata yapma ihtimalim azalıyor"],
      cons: [
        "Başlamayı sürekli erteliyorum",
        "Bitirdiğim işten bile memnun olmuyorum",
        "Sürekli gerginim",
        "Yardım istemekten kaçınıyorum",
      ],
      weight: 75,
    },
    victories: [
      { d: 10, text: "Ders sonunda hocaya gidip kendi sorumu sordum." },
      { d: 3, text: "Ret mailinden sonra bir başvuru daha yaptım." },
    ],
  },
  en: {
    logs: [
      {
        d: 19,
        event: "My professor criticised one of my slides during rehearsal.",
        emotions: [["Shame", 80, 35], ["Anxiety", 70, 40]],
        thought: "I embarrassed myself in front of everyone; I'll fail this course.",
        dist: ["jump-to-conclusions", "magnify-minimize", "all-or-nothing"],
        rational:
          "The comment was about one slide; nothing was said about the rest. Getting feedback is the point of the course — one correction is not failing it.",
        b: [85, 30],
        deep: ["My professor will think I'm inadequate.", "My grade will drop.", "I'm not good enough."],
      },
      {
        d: 16,
        event: "My friend hasn't replied to my message for two days.",
        emotions: [["Loneliness", 65, 30], ["Anxiety", 55, 25]],
        thought: "She's angry with me and doesn't want to see me any more.",
        dist: ["jump-to-conclusions", "personalization"],
        rational:
          "It's exam week; she replied late last month too when she was busy. I have no evidence she's angry. Asking is cheaper than guessing.",
        b: [75, 25],
      },
      {
        d: 13,
        event: "I left the project submission to the last day.",
        emotions: [["Guilt", 70, 40], ["Helplessness", 60, 30]],
        thought: "I'm always like this; I never finish anything on time.",
        dist: ["overgeneralization", "labeling", "should-statements"],
        rational:
          "Last term I submitted two projects early — 'always' isn't true. Procrastinating is a behaviour, not my identity. When I split the work into small steps I can start.",
        b: [80, 35],
      },
      {
        d: 9,
        event: "I got a rejection email for my internship application.",
        emotions: [["Disappointment", 75, 45], ["Hopelessness", 50, 20]],
        thought: "Nobody will ever hire me.",
        dist: ["overgeneralization", "mental-filter", "discount-positive"],
        rational:
          "This is one decision by one company. Two other applications are still open and one invited me to an interview.",
        b: [70, 20],
      },
      {
        d: 5,
        event: "I held back from sharing my idea in the group meeting.",
        emotions: [["Anxiety", 60, 30]],
        thought: "If I say it they'll think it's stupid.",
        dist: ["jump-to-conclusions", "emotional-reasoning"],
        rational:
          "Feeling anxious doesn't prove my idea is stupid. The suggestion I made last week was accepted.",
        b: [65, 30],
      },
      {
        d: 2,
        event: "Tired day, short note only.",
        emotions: [["Emptiness", 45]],
        thought: "I got nothing done today.",
        dist: ["discount-positive"],
        rational: "I went to class and cooked dinner. On a low-energy day that is enough.",
        b: [60, 35],
        low: true,
      },
    ],
    experiments: [
      {
        d: 18,
        plan: "I'll raise my hand and ask a question in class.",
        prediction: "My voice will shake, everyone will laugh, the professor will find it dumb.",
        p: 80,
        outcome: "My voice shook a little but nobody noticed. The professor said 'good question'.",
        a: 20,
      },
      {
        d: 12,
        plan: "I'll phone to book the dentist appointment I've been avoiding.",
        prediction: "I'll stammer and the receptionist will get annoyed.",
        p: 65,
        outcome: "It took two minutes and the receptionist was very kind.",
        a: 10,
      },
      {
        d: 8,
        mode: "pleasure" as const,
        plan: "I'll go for an evening walk with friends.",
        prediction: "I won't enjoy it at all, I'll just get tired.",
        p: 20,
        outcome: "I laughed far more than I expected; it did me good.",
        a: 70,
      },
      {
        d: 1,
        plan: "In the interview I'll honestly describe my weakness.",
        prediction: "They'll reject me as soon as they hear it.",
        p: 75,
      },
    ],
    tasks: [
      {
        d: 14,
        task: "Mobile app course project report",
        tic: "If it won't be perfect there's no point starting.",
        toc: "A submittable draft is enough, not a perfect one. I'll write the headings first.",
        steps: [
          ["Open the report template, write the headings", 60, 30, 20, 50, 13],
          ["Take the screenshots", 40, 40, 15, 60, 11],
          ["Write the system architecture section", 75, 50, 50, 70, 6],
          ["Finish the references", 50, 30],
        ],
      },
      {
        d: 4,
        task: "Tidy the room",
        steps: [
          ["Only clear the desk (10 min)", 50, 40, 15, 65, 3],
          ["Put the clothes away", 55, 35],
        ],
      },
    ],
    habits: [
      {
        d: 20,
        type: "build" as const,
        name: "Read 10 pages every morning",
        identity: "I am someone who reads.",
        cue: "After I pour my morning coffee",
        plan: "Open the book and read one page",
      },
      {
        d: 20,
        type: "break" as const,
        name: "Scrolling the phone in bed at night",
        identity: "I am someone who protects their sleep.",
        cue: "When I'm alone in bed at night",
        plan: "Put the phone on the desk charger and pick up a book",
        triggers: ["Late night", "Tiredness", "Late night"],
      },
    ],
    cba: {
      subject: "I must do everything perfectly.",
      pros: ["My work is careful", "I make fewer mistakes"],
      cons: [
        "I keep postponing starting",
        "I'm not satisfied even with finished work",
        "I'm constantly tense",
        "I avoid asking for help",
      ],
      weight: 75,
    },
    victories: [
      { d: 10, text: "After class I went to the professor and asked my own question." },
      { d: 3, text: "After the rejection email I sent one more application." },
    ],
  },
};

/** PHQ-9 answers for three check-ins, two weeks apart (totals 14 → 10 → 7). */
const CHECKINS: { d: number; answers: number[] }[] = [
  { d: 20, answers: [2, 2, 2, 2, 1, 2, 2, 1, 0] },
  { d: 10, answers: [1, 2, 1, 2, 1, 1, 1, 1, 0] },
  { d: 0, answers: [1, 1, 1, 1, 1, 1, 1, 0, 0] },
];

export async function loadDemoData(lang: Lang): Promise<void> {
  await clearDemoData();
  const S = T[lang];

  for (const [i, l] of S.logs.entries()) {
    const log: MoodLog = {
      id: `${PREFIX}log-${i}`,
      createdAt: ago(l.d, 20 + (i % 3), 15 * i),
      event: l.event,
      lowEnergy: !!l.low,
      emotions: l.emotions.map(([name, before, after]) => ({
        name: name as string,
        before: before as number,
        ...(after !== undefined ? { after: after as number } : {}),
      })),
      thoughts: [
        {
          id: `${PREFIX}thought-${i}`,
          text: l.thought,
          beliefBefore: l.b[0],
          beliefAfter: l.b[1],
          distortions: l.dist,
          rationalResponse: l.rational,
          ...(l.deep ? { deepDive: l.deep } : {}),
        },
      ],
    };
    await saveMoodLog(log);
  }

  for (const [i, e] of S.experiments.entries()) {
    const exp: Experiment = {
      id: `${PREFIX}exp-${i}`,
      createdAt: ago(e.d, 10),
      mode: "mode" in e ? e.mode : "severity",
      plan: e.plan,
      prediction: e.prediction,
      predictedSeverity: e.p,
      ...("outcome" in e && e.outcome
        ? { outcome: e.outcome, actualSeverity: e.a, resolvedAt: ago(e.d - 1, 18) }
        : {}),
    };
    await saveExperiment(exp);
  }

  for (const [i, c] of CHECKINS.entries()) {
    const ci: CheckIn = {
      id: `${PREFIX}phq-${i}`,
      createdAt: ago(c.d, 9),
      scale: "phq9",
      answers: c.answers,
      total: c.answers.reduce((a, b) => a + b, 0),
    };
    await saveCheckIn(ci);
  }

  for (const [i, t] of S.tasks.entries()) {
    const plan: TaskPlan = {
      id: `${PREFIX}task-${i}`,
      createdAt: ago(t.d, 11),
      task: t.task,
      ...("tic" in t ? { blockingThought: t.tic, taskOrientedResponse: t.toc } : {}),
      steps: t.steps.map((s, j) => ({
        id: `${PREFIX}step-${i}-${j}`,
        text: s[0] as string,
        predictedDifficulty: s[1] as number,
        predictedSatisfaction: s[2] as number,
        ...(s.length > 3
          ? {
              actualDifficulty: s[3] as number,
              actualSatisfaction: s[4] as number,
              doneAt: ago(s[5] as number, 16),
            }
          : {}),
      })),
    };
    await saveTaskPlan(plan);
  }

  for (const [i, h] of S.habits.entries()) {
    const log: HabitEvent[] = [];
    if (h.type === "build") {
      // Done on most days, skipped some — no streak, only votes.
      for (let d = 19; d >= 0; d--) {
        if (d % 4 !== 2) log.push({ id: `${PREFIX}he-${i}-${d}`, at: ago(d, 8), kind: "done" });
      }
    } else {
      const triggers = "triggers" in h ? h.triggers : [];
      let k = 0;
      for (let d = 18; d >= 0; d -= 2) {
        const lapse = d === 16 || d === 11 || d === 4;
        log.push({
          id: `${PREFIX}he-${i}-${d}`,
          at: ago(d, 23),
          kind: lapse ? "lapse" : "resisted",
          ...(lapse ? { trigger: triggers[k++ % triggers.length] } : {}),
        });
      }
    }
    const habit: Habit = {
      id: `${PREFIX}habit-${i}`,
      createdAt: ago(h.d, 12),
      type: h.type,
      name: h.name,
      identity: h.identity,
      cue: h.cue,
      plan: h.plan,
      log: log.sort((a, b) => b.at - a.at),
    };
    await saveHabit(habit);
  }

  const cba: CBA = {
    id: `${PREFIX}cba-0`,
    createdAt: ago(7, 19),
    subject: S.cba.subject,
    pros: S.cba.pros,
    cons: S.cba.cons,
    weight: S.cba.weight,
  };
  await saveCba(cba);

  for (const [i, v] of S.victories.entries()) {
    const victory: Victory = { id: `${PREFIX}victory-${i}`, createdAt: ago(v.d, 17), text: v.text };
    await saveVictory(victory);
  }
}

const LIST_KEYS = [
  "metot.moodLogs.v1",
  "metot.experiments.v1",
  "metot.checkins.v1",
  "metot.tasks.v1",
  "metot.victories.v1",
  "metot.habits.v1",
  "metot.cbas.v1",
];

/** Removes only demo records (id starts with "demo-"); user data stays. */
export async function clearDemoData(): Promise<void> {
  for (const key of LIST_KEYS) {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) continue;
    try {
      const arr = JSON.parse(raw) as { id?: string }[];
      const kept = arr.filter((x) => !(x?.id ?? "").startsWith(PREFIX));
      if (kept.length !== arr.length) await AsyncStorage.setItem(key, JSON.stringify(kept));
    } catch {
      // corrupt list: leave it alone rather than destroy user data
    }
  }
}

export async function hasDemoData(): Promise<boolean> {
  for (const key of LIST_KEYS) {
    const raw = await AsyncStorage.getItem(key);
    if (raw && raw.includes(`"id":"${PREFIX}`)) return true;
  }
  return false;
}
