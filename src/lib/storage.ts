import AsyncStorage from "@react-native-async-storage/async-storage";
import type { MoodLog } from "../types";

// Local-first: her şey cihazda AsyncStorage'da. Bulut yok.
// (İleride şifreleme + expo-sqlite / secure-store ile sertleştirilecek.)
const KEY = "metot.moodLogs.v1";

export async function getMoodLogs(): Promise<MoodLog[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as MoodLog[];
    return arr.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export async function saveMoodLog(log: MoodLog): Promise<void> {
  const logs = await getMoodLogs();
  const next = [log, ...logs.filter((l) => l.id !== log.id)];
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
}

export async function deleteMoodLog(id: string): Promise<void> {
  const logs = await getMoodLogs();
  await AsyncStorage.setItem(KEY, JSON.stringify(logs.filter((l) => l.id !== id)));
}
