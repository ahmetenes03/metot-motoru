import { Platform } from "react-native";
import { getCurrentLang } from "../i18n";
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

const MSG = {
  tr: {
    downloaded: "Yedek indirildi.",
    noShare: "Bu cihazda paylaşım kullanılamıyor.",
    shareTitle: "Yedeği kaydet",
    noFile: "Dosya seçilmedi.",
    badJson: "Dosya okunamadı — geçerli bir JSON değil.",
    notOurs: "Bu bir Metot Motoru yedeği değil.",
    nothingNew: "Yeni kayıt yok — her şey zaten mevcut.",
    exported: (n: number) => `${n} öğe dışa aktarıldı.`,
    imported: (n: number, skipped: number) =>
      `${n} öğe içe aktarıldı.` + (skipped > 0 ? ` ${skipped} bozuk öğe atlandı.` : ""),
  },
  en: {
    downloaded: "Backup downloaded.",
    noShare: "Sharing isn't available on this device.",
    shareTitle: "Save backup",
    noFile: "No file selected.",
    badJson: "Couldn't read the file — not valid JSON.",
    notOurs: "This isn't a Metot Motoru backup.",
    nothingNew: "Nothing new — everything is already here.",
    exported: (n: number) => `${n} items exported.`,
    imported: (n: number, skipped: number) =>
      `${n} items imported.` + (skipped > 0 ? ` ${skipped} malformed items skipped.` : ""),
  },
};

const msg = () => MSG[getCurrentLang()];

/* Shape checks: a malformed record must never reach storage, where it would crash every screen on launch. */
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;
const hasId = (x: unknown) => isObj(x) && typeof x.id === "string" && typeof x.createdAt === "number";
const VALID: Record<string, (x: unknown) => boolean> = {
  moodLogs: (x) =>
    hasId(x) &&
    isObj(x) &&
    typeof x.event === "string" &&
    Array.isArray(x.emotions) &&
    Array.isArray(x.thoughts) &&
    (x.thoughts as unknown[]).every(
      (t) =>
        isObj(t) &&
        typeof t.text === "string" &&
        typeof t.rationalResponse === "string" &&
        Array.isArray(t.distortions)
    ),
  experiments: (x) => hasId(x) && isObj(x) && typeof x.prediction === "string" && typeof x.predictedSeverity === "number",
  checkIns: (x) => hasId(x) && isObj(x) && Array.isArray(x.answers) && typeof x.total === "number",
  taskPlans: (x) => hasId(x) && isObj(x) && typeof x.task === "string" && Array.isArray(x.steps),
  victories: (x) => hasId(x) && isObj(x) && typeof x.text === "string",
  habits: (x) => hasId(x) && isObj(x) && typeof x.name === "string" && Array.isArray(x.log),
  cbas: (x) => hasId(x) && isObj(x) && typeof x.subject === "string" && Array.isArray(x.pros) && Array.isArray(x.cons),
};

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
    // Revoke after the click has been handled, or some browsers cancel the download.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { ok: true, message: msg().downloaded };
  }

  const FileSystem = await import("expo-file-system/legacy");
  const Sharing = await import("expo-sharing");

  const uri = FileSystem.cacheDirectory + fileName();
  await FileSystem.writeAsStringAsync(uri, json);

  if (!(await Sharing.isAvailableAsync())) {
    return { ok: false, message: msg().noShare };
  }
  await Sharing.shareAsync(uri, {
    mimeType: "application/json",
    dialogTitle: msg().shareTitle,
  });
  return {
    ok: true,
    message: msg().exported(
      moodLogs.length + experiments.length + checkIns.length + taskPlans.length +
        victories.length + habits.length + cbas.length
    ),
  };
}

export async function importBackup(): Promise<{ ok: boolean; message: string }> {
  const DocumentPicker = await import("expo-document-picker");
  const result = await DocumentPicker.getDocumentAsync({
    type: "application/json",
    copyToCacheDirectory: true,
  });
  if (result.canceled || !result.assets?.[0]) {
    return { ok: false, message: msg().noFile };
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
    return { ok: false, message: msg().badJson };
  }
  if (!isObj(data) || data.app !== "metot-motoru" || !Array.isArray(data.moodLogs)) {
    return { ok: false, message: msg().notOurs };
  }

  // Merge: existing records are kept; only new ids are added.
  const sections: {
    key: keyof typeof VALID;
    get: () => Promise<{ id: string }[]>;
    save: (x: never) => Promise<void>;
  }[] = [
    { key: "moodLogs", get: getMoodLogs, save: saveMoodLog },
    { key: "experiments", get: getExperiments, save: saveExperiment },
    { key: "checkIns", get: getCheckIns, save: saveCheckIn },
    { key: "taskPlans", get: getTaskPlans, save: saveTaskPlan },
    { key: "victories", get: getVictories, save: saveVictory },
    { key: "habits", get: getHabits, save: saveHabit },
    { key: "cbas", get: getCbas, save: saveCba },
  ];

  let added = 0;
  let skipped = 0;
  for (const sec of sections) {
    const incoming = (data as unknown as Record<string, unknown>)[sec.key];
    if (!Array.isArray(incoming)) continue;
    const ids = new Set((await sec.get()).map((x) => x.id));
    for (const item of incoming) {
      if (!VALID[sec.key](item)) {
        skipped++;
        continue;
      }
      const id = (item as { id: string }).id;
      if (ids.has(id)) continue;
      await sec.save(item as never);
      ids.add(id);
      added++;
    }
  }

  return {
    ok: true,
    message: added > 0 || skipped > 0 ? msg().imported(added, skipped) : msg().nothingNew,
  };
}
