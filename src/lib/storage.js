import AsyncStorage from "@react-native-async-storage/async-storage";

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

async function readList(key) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/* ---------- Mood logs ---------- */

export async function getMoodLogs() {
  const arr = await readList(MOOD_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveMoodLog(log) {
  const logs = await getMoodLogs();
  const next = [log, ...logs.filter((l) => l.id !== log.id)];
  await AsyncStorage.setItem(MOOD_KEY, JSON.stringify(next));
}

export async function deleteMoodLog(id) {
  const logs = await getMoodLogs();
  await AsyncStorage.setItem(
    MOOD_KEY,
    JSON.stringify(logs.filter((l) => l.id !== id))
  );
}

/* ---------- Experiments (Beklenen vs Gerçek) ---------- */

export async function getExperiments() {
  const arr = await readList(EXP_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveExperiment(exp) {
  const all = await getExperiments();
  const next = [exp, ...all.filter((e) => e.id !== exp.id)];
  await AsyncStorage.setItem(EXP_KEY, JSON.stringify(next));
}

export async function deleteExperiment(id) {
  const all = await getExperiments();
  await AsyncStorage.setItem(
    EXP_KEY,
    JSON.stringify(all.filter((e) => e.id !== id))
  );
}

/* ---------- Check-ins (PHQ-9 ölçümleri) ---------- */

export async function getCheckIns() {
  const arr = await readList(CHECKIN_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveCheckIn(c) {
  const all = await getCheckIns();
  const next = [c, ...all.filter((x) => x.id !== c.id)];
  await AsyncStorage.setItem(CHECKIN_KEY, JSON.stringify(next));
}

export async function deleteCheckIn(id) {
  const all = await getCheckIns();
  await AsyncStorage.setItem(
    CHECKIN_KEY,
    JSON.stringify(all.filter((c) => c.id !== id))
  );
}

/* ---------- Task plans (Erteleme-karşıtı çizelge) ---------- */

export async function getTaskPlans() {
  const arr = await readList(TASK_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveTaskPlan(t) {
  const all = await getTaskPlans();
  const next = [t, ...all.filter((x) => x.id !== t.id)];
  await AsyncStorage.setItem(TASK_KEY, JSON.stringify(next));
}

export async function deleteTaskPlan(id) {
  const all = await getTaskPlans();
  await AsyncStorage.setItem(
    TASK_KEY,
    JSON.stringify(all.filter((t) => t.id !== id))
  );
}

/* ---------- Victories (Sessiz Başarılar — elle eklenenler) ---------- */

export async function getVictories() {
  const arr = await readList(VICTORY_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveVictory(v) {
  const all = await getVictories();
  await AsyncStorage.setItem(
    VICTORY_KEY,
    JSON.stringify([v, ...all.filter((x) => x.id !== v.id)])
  );
}

export async function deleteVictory(id) {
  const all = await getVictories();
  await AsyncStorage.setItem(
    VICTORY_KEY,
    JSON.stringify(all.filter((v) => v.id !== id))
  );
}

/* ---------- Habits (Alışkanlık döngüleri) ---------- */

export async function getHabits() {
  const arr = await readList(HABIT_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveHabit(h) {
  const all = await getHabits();
  await AsyncStorage.setItem(
    HABIT_KEY,
    JSON.stringify([h, ...all.filter((x) => x.id !== h.id)])
  );
}

export async function deleteHabit(id) {
  const all = await getHabits();
  await AsyncStorage.setItem(
    HABIT_KEY,
    JSON.stringify(all.filter((h) => h.id !== id))
  );
}

/* ---------- CBA (Fayda-Maliyet Analizleri) ---------- */

export async function getCbas() {
  const arr = await readList(CBA_KEY);
  return arr.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveCba(c) {
  const all = await getCbas();
  await AsyncStorage.setItem(
    CBA_KEY,
    JSON.stringify([c, ...all.filter((x) => x.id !== c.id)])
  );
}

export async function deleteCba(id) {
  const all = await getCbas();
  await AsyncStorage.setItem(
    CBA_KEY,
    JSON.stringify(all.filter((c) => c.id !== id))
  );
}

/* ---------- Onboarding bayrağı ---------- */

export async function getOnboarded() {
  try {
    return (await AsyncStorage.getItem(ONBOARDED_KEY)) === "1";
  } catch {
    return false;
  }
}

export async function setOnboarded() {
  await AsyncStorage.setItem(ONBOARDED_KEY, "1");
}
