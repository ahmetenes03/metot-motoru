import { Platform } from "react-native";
import type { MoodLog, Experiment } from "../types";
import { getMoodLogs, getExperiments, saveMoodLog, saveExperiment } from "./storage";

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
}

function fileName(): string {
  const d = new Date();
  const p = (n: number) => n.toString().padStart(2, "0");
  return `metot-yedek-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`;
}

export async function exportBackup(): Promise<{ ok: boolean; message: string }> {
  const [moodLogs, experiments] = await Promise.all([getMoodLogs(), getExperiments()]);
  const payload: BackupFile = {
    app: "metot-motoru",
    version: FORMAT_VERSION,
    exportedAt: Date.now(),
    moodLogs,
    experiments,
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
    message: `${moodLogs.length} kayıt + ${experiments.length} deney dışa aktarıldı.`,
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
  const [existingLogs, existingExps] = await Promise.all([
    getMoodLogs(),
    getExperiments(),
  ]);
  const logIds = new Set(existingLogs.map((l) => l.id));
  const expIds = new Set(existingExps.map((e) => e.id));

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

  return {
    ok: true,
    message:
      addedLogs + addedExps > 0
        ? `${addedLogs} kayıt + ${addedExps} deney içe aktarıldı.`
        : "Yeni kayıt yok — her şey zaten mevcut.",
  };
}
