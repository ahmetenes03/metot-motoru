import AsyncStorage from "@react-native-async-storage/async-storage";
import type { MoodLog, Experiment, CheckIn, TaskPlan, Victory, Habit, CBA } from "../types";

// Local-first: her şey cihazda AsyncStorage'da. Bulut yok.
// (İleride şifreleme + expo-sqlite / secure-store ile sertleştirilecek — bkz docs/ARCHITECTURE.md)

const MOOD_KEY = "metot.moodLogs.v1";
const EXP_KEY = "metot.experiments.v1";
const CHECKIN_KEY = "metot.checkins.v1";
const TASK_KEY = "metot.tasks.v1";
const ONBOARDED_KEY = "metot.onboarded.v1";
const VICTORY_KEY = "metot.victories.v1";
const HABIT_KEY = "metot.habits.v1";
const CBA_KEY = "metot.cbas.v1";

async function readList<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

/* ---------- Mood logs ---------- */

export async function getMoodLogs(): Promise<MoodLog[]> {
  const arr = await readList<MoodLog>(MOOD_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveMoodLog(log: MoodLog): Promise<void> {
  const logs = await getMoodLogs();
  const next = [log, ...logs.filter((l) => l.id !== log.id)];
  await AsyncStorage.setItem(MOOD_KEY, JSON.stringify(next));
}

export async function deleteMoodLog(id: string): Promise<void> {
  const logs = await getMoodLogs();
  await AsyncStorage.setItem(
    MOOD_KEY,
    JSON.stringify(logs.filter((l) => l.id !== id))
  );
}

/* ---------- Experiments (Beklenen vs Gerçek) ---------- */

export async function getExperiments(): Promise<Experiment[]> {
  const arr = await readList<Experiment>(EXP_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveExperiment(exp: Experiment): Promise<void> {
  const all = await getExperiments();
  const next = [exp, ...all.filter((e) => e.id !== exp.id)];
  await AsyncStorage.setItem(EXP_KEY, JSON.stringify(next));
}

export async function deleteExperiment(id: string): Promise<void> {
  const all = await getExperiments();
  await AsyncStorage.setItem(
    EXP_KEY,
    JSON.stringify(all.filter((e) => e.id !== id))
  );
}

/* ---------- Check-ins (PHQ-9 ölçümleri) ---------- */

export async function getCheckIns(): Promise<CheckIn[]> {
  const arr = await readList<CheckIn>(CHECKIN_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveCheckIn(c: CheckIn): Promise<void> {
  const all = await getCheckIns();
  const next = [c, ...all.filter((x) => x.id !== c.id)];
  await AsyncStorage.setItem(CHECKIN_KEY, JSON.stringify(next));
}

export async function deleteCheckIn(id: string): Promise<void> {
  const all = await getCheckIns();
  await AsyncStorage.setItem(
    CHECKIN_KEY,
    JSON.stringify(all.filter((c) => c.id !== id))
  );
}

/* ---------- Task plans (Erteleme-karşıtı çizelge) ---------- */

export async function getTaskPlans(): Promise<TaskPlan[]> {
  const arr = await readList<TaskPlan>(TASK_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveTaskPlan(t: TaskPlan): Promise<void> {
  const all = await getTaskPlans();
  const next = [t, ...all.filter((x) => x.id !== t.id)];
  await AsyncStorage.setItem(TASK_KEY, JSON.stringify(next));
}

export async function deleteTaskPlan(id: string): Promise<void> {
  const all = await getTaskPlans();
  await AsyncStorage.setItem(
    TASK_KEY,
    JSON.stringify(all.filter((t) => t.id !== id))
  );
}

/* ---------- Victories (Sessiz Başarılar — elle eklenenler) ---------- */

export async function getVictories(): Promise<Victory[]> {
  const arr = await readList<Victory>(VICTORY_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveVictory(v: Victory): Promise<void> {
  const all = await getVictories();
  await AsyncStorage.setItem(
    VICTORY_KEY,
    JSON.stringify([v, ...all.filter((x) => x.id !== v.id)])
  );
}

export async function deleteVictory(id: string): Promise<void> {
  const all = await getVictories();
  await AsyncStorage.setItem(
    VICTORY_KEY,
    JSON.stringify(all.filter((v) => v.id !== id))
  );
}

/* ---------- Habits (Alışkanlık döngüleri) ---------- */

export async function getHabits(): Promise<Habit[]> {
  const arr = await readList<Habit>(HABIT_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveHabit(h: Habit): Promise<void> {
  const all = await getHabits();
  await AsyncStorage.setItem(
    HABIT_KEY,
    JSON.stringify([h, ...all.filter((x) => x.id !== h.id)])
  );
}

export async function deleteHabit(id: string): Promise<void> {
  const all = await getHabits();
  await AsyncStorage.setItem(
    HABIT_KEY,
    JSON.stringify(all.filter((h) => h.id !== id))
  );
}

/* ---------- CBA (Fayda-Maliyet Analizleri) ---------- */

export async function getCbas(): Promise<CBA[]> {
  const arr = await readList<CBA>(CBA_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveCba(c: CBA): Promise<void> {
  const all = await getCbas();
  await AsyncStorage.setItem(
    CBA_KEY,
    JSON.stringify([c, ...all.filter((x) => x.id !== c.id)])
  );
}

export async function deleteCba(id: string): Promise<void> {
  const all = await getCbas();
  await AsyncStorage.setItem(
    CBA_KEY,
    JSON.stringify(all.filter((c) => c.id !== id))
  );
}

/* ---------- Onboarding bayrağı ---------- */

export async function getOnboarded(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(ONBOARDED_KEY)) === "1";
  } catch {
    return false;
  }
}

export async function setOnboarded(): Promise<void> {
  await AsyncStorage.setItem(ONBOARDED_KEY, "1");
}
