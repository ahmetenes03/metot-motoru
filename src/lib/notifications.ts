import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getCurrentLang } from "../i18n";

/**
 * Nazik hatırlatmalar — az, suçlamasız, kapatılabilir.
 * Local bildirim (Expo Go'da çalışır; web'de sessizce devre dışı).
 * 1) Haftalık ölçüm hatırlatması (Pazar 20:00, kullanıcı açarsa)
 * 2) Deney sonuçlandırma hatırlatması (mühürden 24 saat sonra, tek seferlik)
 */

const SETTINGS_KEY = "metot.reminders.v1";

type ReminderSettings = {
  weeklyId?: string;
  /** experimentId -> notificationId */
  expMap?: Record<string, string>;
};

async function readSettings(): Promise<ReminderSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function writeSettings(s: ReminderSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

async function mod() {
  if (Platform.OS === "web") return null;
  return await import("expo-notifications");
}

export async function initNotifications(): Promise<void> {
  const N = await mod();
  if (!N) return;
  N.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  if (Platform.OS === "android") {
    await N.setNotificationChannelAsync("default", {
      name: "Hatırlatmalar",
      importance: N.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 150],
    });
  }
}

export async function ensurePermission(): Promise<boolean> {
  const N = await mod();
  if (!N) return false;
  const cur = await N.getPermissionsAsync();
  if (cur.granted) return true;
  const req = await N.requestPermissionsAsync();
  return req.granted;
}

/* ---------- Haftalık ölçüm ---------- */

export async function isWeeklyEnabled(): Promise<boolean> {
  return !!(await readSettings()).weeklyId;
}

export async function enableWeekly(): Promise<boolean> {
  const N = await mod();
  if (!N) return false;
  if (!(await ensurePermission())) return false;
  const s = await readSettings();
  if (s.weeklyId) return true;
  const id = await N.scheduleNotificationAsync({
    content:
      getCurrentLang() === "tr"
        ? {
            title: "Haftalık ölçüm zamanı",
            body: "9 soru, bir dakikadan kısa. Trendine bir nokta daha ekle.",
          }
        : {
            title: "Weekly check-in time",
            body: "9 questions, under a minute. Add one more point to your trend.",
          },
    trigger: {
      type: N.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 1, // Pazar
      hour: 20,
      minute: 0,
      channelId: "default",
    } as never,
  });
  await writeSettings({ ...s, weeklyId: id });
  return true;
}

export async function disableWeekly(): Promise<void> {
  const N = await mod();
  const s = await readSettings();
  if (N && s.weeklyId) {
    await N.cancelScheduledNotificationAsync(s.weeklyId).catch(() => {});
  }
  await writeSettings({ ...s, weeklyId: undefined });
}

/* ---------- Deney sonuçlandırma ---------- */

export async function scheduleExperimentReminder(
  expId: string,
  plan: string
): Promise<void> {
  const N = await mod();
  if (!N) return;
  const cur = await N.getPermissionsAsync();
  if (!cur.granted) return; // izin istenmemişse sessiz kal — izin akışı haftalık toggle'da
  const id = await N.scheduleNotificationAsync({
    content:
      getCurrentLang() === "tr"
        ? {
            title: "Mühürlü tahminin bekliyor",
            body: `"${plan.slice(0, 60)}" — olay yaşandıysa gerçeği yazmayı unutma.`,
          }
        : {
            title: "Your sealed prediction is waiting",
            body: `"${plan.slice(0, 60)}" — if it happened, don't forget to write the reality.`,
          },
    trigger: {
      type: N.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 24 * 60 * 60,
      channelId: "default",
    } as never,
  });
  const s = await readSettings();
  await writeSettings({ ...s, expMap: { ...(s.expMap ?? {}), [expId]: id } });
}

export async function cancelExperimentReminder(expId: string): Promise<void> {
  const N = await mod();
  const s = await readSettings();
  const nid = s.expMap?.[expId];
  if (N && nid) {
    await N.cancelScheduledNotificationAsync(nid).catch(() => {});
  }
  if (s.expMap && expId in s.expMap) {
    const next = { ...s.expMap };
    delete next[expId];
    await writeSettings({ ...s, expMap: next });
  }
}
