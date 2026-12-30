import { Platform } from "react-native";
import { FadeInDown, ZoomIn } from "react-native-reanimated";

/**
 * Hareket dili: kısa, yumuşak, gösterişsiz. Kartlar hafif aşağıdan süzülür
 * (stagger'lı), onay anları yaylı büyür. Web'de kapalı (reanimated giriş
 * animasyonları web'de kararsız; native his zaten telefonda önemli).
 */

export function cardEnter(index = 0) {
  if (Platform.OS === "web") return undefined;
  return FadeInDown.duration(280).delay(Math.min(index, 8) * 45);
}

export function popEnter() {
  if (Platform.OS === "web") return undefined;
  return ZoomIn.springify().damping(14).stiffness(160);
}
