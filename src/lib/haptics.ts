import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

// Dokunuş geri bildirimi — premium hissin görünmez katmanı.
// Web'de sessizce yok sayılır; hata asla yüzeye çıkmaz.

export function tapLight() {
  if (Platform.OS === "web") return;
  Haptics.selectionAsync().catch(() => {});
}

export function tapMedium() {
  if (Platform.OS === "web") return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
}

export function notifySuccess() {
  if (Platform.OS === "web") return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
    () => {}
  );
}
