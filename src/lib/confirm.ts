import { Alert, Platform } from "react-native";

/**
 * Destructive-action confirmation that works on every platform.
 * Alert.alert is a no-op on web, so web falls back to window.confirm.
 */
export function confirmDestructive(opts: {
  title: string;
  body: string;
  cancel: string;
  confirm: string;
  onConfirm: () => void;
}): void {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined" && window.confirm(`${opts.title}\n\n${opts.body}`)) {
      opts.onConfirm();
    }
    return;
  }
  Alert.alert(opts.title, opts.body, [
    { text: opts.cancel, style: "cancel" },
    { text: opts.confirm, style: "destructive", onPress: opts.onConfirm },
  ]);
}
