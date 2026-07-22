import { Platform } from "react-native";
import type { MoodLog, Experiment, CheckIn, TaskPlan, Victory, Habit, CBA } from "../types";
import {
  getMoodLogs,
  getExperiments,
  getCheckIns,
  getTaskPlans,
  getVictories,
  getHabits,
  getCbas,
  saveMoodLog,
  saveExperiment,
  saveCheckIn,
  saveTaskPlan,
  saveVictory,
  saveHabit,
  saveCba,
} from "./storage";

/**
 * Yedekleme: veriler cihazda yaşıyor (local-first) — bu dosya, kullanıcının
 * kendi verisini KENDİ istediği yere taşımasını sağlar. Hiçbir sunucuya
 * otomatik gönderim yok; paylaşım sayfası açılır, hedefi kullanıcı seçer.
 */

const FORMAT_VERSION = 1;

interface BackupFile {
  app: "metot-motoru";
  version: number;
  exportedAt: number;
  moodLogs: MoodLog[];
  experiments: Experiment[];
  /** eski yedeklerde olmayabilir */
  checkIns?: CheckIn[];
  taskPlans?: TaskPlan[];
  victories?: Victory[];
  habits?: Habit[];
  cbas?: CBA[];
}

function fileName(): string {
  const d = new Date();
  const p = (n: number) => n.toString().padStart(2, "0");
  return `metot-yedek-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`;
}

export async function exportBackup(): Promise<{ ok: boolean; message: string }> {
  const [moodLogs, experiments, checkIns, taskPlans, victories, habits, cbas] =
    await Promise.all([
      getMoodLogs(),
      getExperiments(),
      getCheckIns(),
      getTaskPlans(),
      getVictories(),
      getHabits(),
      getCbas(),
    ]);
  const payload: BackupFile = {
    app: "metot-motoru",
    version: FORMAT_VERSION,
    exportedAt: Date.now(),
    moodLogs,
    experiments,
    checkIns,
    taskPlans,
    victories,
    habits,
    cbas,
  };
  const json = JSON.stringify(payload, null, 2);

  if (Platform.OS === "web") {
    // Tarayıcıda düz indirme
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName();
    a.click();
    URL.revokeObjectURL(url);
    return { ok: true, message: "Yedek indirildi." };
  }

  const FileSystem = await import("expo-file-system/legacy");
  const Sharing = await import("expo-sharing");

  const uri = FileSystem.cacheDirectory + fileName();
  await FileSystem.writeAsStringAsync(uri, json);

  if (!(await Sharing.isAvailableAsync())) {
    return { ok: false, message: "Bu cihazda paylaşım kullanılamıyor." };
  }
  await Sharing.shareAsync(uri, {
    mimeType: "application/json",
    dialogTitle: "Yedeği kaydet",
  });
  return {
    ok: true,
    message: `${moodLogs.length} kayıt · ${experiments.length} deney · ${checkIns.length} ölçüm · ${taskPlans.length} görev dışa aktarıldı.`,
  };
}

export async function importBackup(): Promise<{ ok: boolean; message: string }> {
  const DocumentPicker = await import("expo-document-picker");
  const result = await DocumentPicker.getDocumentAsync({
    type: "application/json",
    copyToCacheDirectory: true,
  });
  if (result.canceled || !result.assets?.[0]) {
    return { ok: false, message: "Dosya seçilmedi." };
  }

  let raw: string;
  if (Platform.OS === "web") {
    const resp = await fetch(result.assets[0].uri);
    raw = await resp.text();
  } else {
    const FileSystem = await import("expo-file-system/legacy");
    raw = await FileSystem.readAsStringAsync(result.assets[0].uri);
  }

  let data: BackupFile;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, message: "Dosya okunamadı — geçerli bir JSON değil." };
  }
  if (data.app !== "metot-motoru" || !Array.isArray(data.moodLogs)) {
    return { ok: false, message: "Bu bir Metot Motoru yedeği değil." };
  }

  // Birleştirme: mevcut kayıtlar korunur, yedekten sadece YENİ id'ler eklenir.
  const [existingLogs, existingExps, existingChecks, existingTasks] =
    await Promise.all([
      getMoodLogs(),
      getExperiments(),
      getCheckIns(),
      getTaskPlans(),
    ]);
  const logIds = new Set(existingLogs.map((l) => l.id));
  const expIds = new Set(existingExps.map((e) => e.id));
  const checkIds = new Set(existingChecks.map((c) => c.id));
  const taskIds = new Set(existingTasks.map((t) => t.id));

  let addedLogs = 0;
  for (const log of data.moodLogs) {
    if (log?.id && !logIds.has(log.id)) {
      await saveMoodLog(log);
      addedLogs++;
    }
  }
  let addedExps = 0;
  for (const exp of data.experiments ?? []) {
    if (exp?.id && !expIds.has(exp.id)) {
      await saveExperiment(exp);
      addedExps++;
    }
  }
  let addedChecks = 0;
  for (const c of data.checkIns ?? []) {
    if (c?.id && !checkIds.has(c.id)) {
      await saveCheckIn(c);
      addedChecks++;
    }
  }
  let addedTasks = 0;
  for (const t of data.taskPlans ?? []) {
    if (t?.id && !taskIds.has(t.id)) {
      await saveTaskPlan(t);
      addedTasks++;
    }
  }
  for (const v of data.victories ?? []) {
    if (v?.id) await saveVictory(v);
  }
  const existingHabits = await getHabits();
  const habitIds = new Set(existingHabits.map((h) => h.id));
  for (const h of data.habits ?? []) {
    if (h?.id && !habitIds.has(h.id)) await saveHabit(h);
  }
  const existingCbas = await getCbas();
  const cbaIds = new Set(existingCbas.map((c) => c.id));
  for (const c of data.cbas ?? []) {
    if (c?.id && !cbaIds.has(c.id)) await saveCba(c);
  }

  const added = addedLogs + addedExps + addedChecks + addedTasks;
  return {
    ok: true,
    message:
      added > 0
        ? `${addedLogs} kayıt · ${addedExps} deney · ${addedChecks} ölçüm · ${addedTasks} görev içe aktarıldı.`
        : "Yeni kayıt yok — her şey zaten mevcut.",
  };
}
