import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { X } from "lucide-react-native";
import { useStore } from "../lib/store";
import { exportBackup, importBackup } from "../lib/backup";
import { loadDemoData, clearDemoData, hasDemoData } from "../lib/demo";
import {
  isWeeklyEnabled,
  enableWeekly,
  disableWeekly,
} from "../lib/notifications";
import { Platform } from "react-native";
import { colors } from "../theme/tokens";
import { Button, SectionHeader } from "./ui";
import { cx } from "../lib/utils";
import { useLang, useSetLang } from "../i18n";

export function DataModal({
  visible,
  onClose,
  onReplayOnboarding,
}: {
  visible: boolean;
  onClose: () => void;
  onReplayOnboarding: () => void;
}) {
  const { logs, experiments, checkIns, taskPlans, habits, cbas, victories, refresh } = useStore();
  const empty =
    logs.length +
      experiments.length +
      checkIns.length +
      taskPlans.length +
      habits.length +
      cbas.length +
      victories.length ===
    0;
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(
    null
  );
  const [weeklyOn, setWeeklyOn] = useState(false);
  const lang = useLang();
  const setLang = useSetLang();
  const L = {
    tr: {
      title: "Verin",
      countsA: "Her şey bu cihazda:",
      logs: "kayıt", exps: "deney", checks: "ölçüm", tasks: "görev",
      countsB: ". Hiçbir veri buluta gitmez — yedeği sen alır, nereye koyacağına sen karar verirsin.",
      exportBtn: "Yedeği dışa aktar (.json)",
      importBtn: "Yedekten geri yükle",
      tip: "İpucu: yedeği arada bir alıp güvendiğin bir yere (kendi Drive'ın, e-postan, bilgisayarın) koy. Geri yükleme mevcut kayıtları silmez — sadece eksik olanları ekler.",
      weekly: "Haftalık ölçüm hatırlatması",
      weeklySub: "Pazar 20:00 · tek bildirim, suçlama yok",
      weeklyOnMsg: "Her Pazar 20:00'de nazikçe hatırlatacağım.",
      weeklyOffMsg: "Haftalık hatırlatma kapatıldı.",
      weeklyDenied: "Bildirim izni verilmedi — ayarlardan açabilirsin.",
      langLabel: "Dil",
      replay: "Tanıtımı tekrar gör",
      exportFail: "Dışa aktarma başarısız oldu.",
      importFail: "İçe aktarma başarısız oldu.",
      demoTitle: "Demo verisi",
      demoSub: "Tüm modüllere üç haftalık örnek kayıt ekler. Kendi kayıtlarına dokunmaz.",
      demoLoad: "Demo verisini yükle",
      demoClear: "Demo verisini kaldır",
      demoLoaded: "Demo verisi yüklendi — sekmeleri gez.",
      demoCleared: "Demo verisi kaldırıldı; kendi kayıtların duruyor.",
    },
    en: {
      title: "Your data",
      countsA: "Everything lives on this device:",
      logs: "entries", exps: "experiments", checks: "check-ins", tasks: "tasks",
      countsB: ". Nothing goes to any cloud — you take the backup, you decide where it lives.",
      exportBtn: "Export backup (.json)",
      importBtn: "Restore from backup",
      tip: "Tip: export a backup now and then and keep it somewhere you trust (your own Drive, email, computer). Restoring never deletes existing entries — it only adds missing ones.",
      weekly: "Weekly check-in reminder",
      weeklySub: "Sunday 20:00 · one notification, no guilt",
      weeklyOnMsg: "I'll gently remind you every Sunday at 20:00.",
      weeklyOffMsg: "Weekly reminder turned off.",
      weeklyDenied: "Notification permission denied — you can enable it in settings.",
      langLabel: "Language",
      replay: "See the intro again",
      exportFail: "Export failed.",
      importFail: "Import failed.",
      demoTitle: "Demo data",
      demoSub: "Adds three weeks of sample records to every module. Your own records are untouched.",
      demoLoad: "Load demo data",
      demoClear: "Remove demo data",
      demoLoaded: "Demo data loaded — explore the tabs.",
      demoCleared: "Demo data removed; your own records remain.",
    },
  }[lang];

  const [demoOn, setDemoOn] = useState(false);

  useEffect(() => {
    if (visible) {
      isWeeklyEnabled().then(setWeeklyOn);
      hasDemoData().then(setDemoOn);
    }
  }, [visible]);

  async function toggleDemo() {
    setBusy(true);
    setStatus(null);
    try {
      if (demoOn) {
        await clearDemoData();
        setDemoOn(false);
        setStatus({ ok: true, message: L.demoCleared });
      } else {
        await loadDemoData(lang);
        setDemoOn(true);
        setStatus({ ok: true, message: L.demoLoaded });
      }
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function toggleWeekly() {
    // Guard: a second tap while the permission prompt is open used to schedule two reminders.
    if (busy) return;
    setBusy(true);
    try {
      if (weeklyOn) {
        await disableWeekly();
        setWeeklyOn(false);
        setStatus({ ok: true, message: L.weeklyOffMsg });
      } else {
        const ok = await enableWeekly();
        setWeeklyOn(ok);
        setStatus(
          ok
            ? { ok: true, message: L.weeklyOnMsg }
            : { ok: false, message: L.weeklyDenied }
        );
      }
    } catch {
      setStatus({ ok: false, message: L.weeklyDenied });
    } finally {
      setBusy(false);
    }
  }

  async function handleExport() {
    setBusy(true);
    setStatus(null);
    try {
      setStatus(await exportBackup());
    } catch (e) {
      setStatus({ ok: false, message: L.exportFail });
    } finally {
      setBusy(false);
    }
  }

  async function handleImport() {
    setBusy(true);
    setStatus(null);
    try {
      const res = await importBackup();
      setStatus(res);
      if (res.ok) await refresh();
    } catch (e) {
      setStatus({ ok: false, message: L.importFail });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-black/70 px-6">
        <View
          className="w-full max-w-md rounded-3xl border border-line bg-ink-850"
          style={{ maxHeight: "88%" }}
        >
          <ScrollView
            contentContainerStyle={{ padding: 24 }}
            showsVerticalScrollIndicator={false}
          >
          <View className="mb-1 flex-row items-center justify-between">
            <SectionHeader title={L.title} />
            <Pressable onPress={onClose} hitSlop={10} className="-mt-3">
              <X size={18} color={colors.fog500} />
            </Pressable>
          </View>

          <Text className="mb-5 font-inter text-[13px] leading-relaxed text-fog-500">
            {L.countsA}{" "}
            <Text className="font-inter-semibold text-fog-300">
              {logs.length} {L.logs}
            </Text>
            {" · "}
            <Text className="font-inter-semibold text-fog-300">
              {experiments.length} {L.exps}
            </Text>
            {" · "}
            <Text className="font-inter-semibold text-fog-300">
              {checkIns.length} {L.checks}
            </Text>
            {" · "}
            <Text className="font-inter-semibold text-fog-300">
              {taskPlans.length} {L.tasks}
            </Text>
            {L.countsB}
          </Text>

          <View className="gap-3">
            <Button
              label={L.exportBtn}
              onPress={handleExport}
              disabled={busy || empty}
            />
            <Button
              variant="subtle"
              label={L.importBtn}
              onPress={handleImport}
              disabled={busy}
            />
          </View>

          {status ? (
            <View
              className={cx(
                "mt-4 rounded-2xl border px-4 py-3",
                status.ok
                  ? "border-sage-600/40 bg-sage-500/10"
                  : "border-clay/40 bg-clay/10"
              )}
            >
              <Text
                className={cx(
                  "font-inter-medium text-[13px]",
                  status.ok ? "text-sage-400" : "text-fog-300"
                )}
              >
                {status.message}
              </Text>
            </View>
          ) : null}

          <Text className="mt-5 font-inter text-[11px] leading-relaxed text-fog-600">
            {L.tip}
          </Text>

          <View className="mt-5 border-t border-line pt-4">
            <Text className="font-inter-medium text-[13px] text-fog-100">
              {L.demoTitle}
            </Text>
            <Text className="mb-3 mt-0.5 font-inter text-[11px] leading-relaxed text-fog-600">
              {L.demoSub}
            </Text>
            <Button
              variant="subtle"
              label={demoOn ? L.demoClear : L.demoLoad}
              onPress={toggleDemo}
              disabled={busy}
            />
          </View>

          {Platform.OS !== "web" ? (
            <View className="mt-5 border-t border-line pt-4">
              <Pressable
                onPress={toggleWeekly}
                className="flex-row items-center justify-between"
              >
                <View className="flex-1 pr-3">
                  <Text className="font-inter-medium text-[13px] text-fog-100">
                    {L.weekly}
                  </Text>
                  <Text className="mt-0.5 font-inter text-[11px] text-fog-600">
                    {L.weeklySub}
                  </Text>
                </View>
                <View
                  className={cx(
                    "h-6 w-11 justify-center rounded-full px-0.5",
                    weeklyOn ? "bg-sage-500" : "bg-ink-700"
                  )}
                >
                  <View
                    className={cx(
                      "h-5 w-5 rounded-full bg-ink-950",
                      weeklyOn ? "self-end" : "self-start"
                    )}
                  />
                </View>
              </Pressable>
            </View>
          ) : null}

          <View className="mt-5 flex-row items-center justify-between border-t border-line pt-4">
            <Text className="font-inter-medium text-[13px] text-fog-100">
              {L.langLabel}
            </Text>
            <View className="flex-row overflow-hidden rounded-full border border-line">
              {(["tr", "en"] as const).map((l) => (
                <Pressable
                  key={l}
                  onPress={() => setLang(l)}
                  className={cx("px-3 py-1.5", lang === l && "bg-ink-700")}
                >
                  <Text
                    className={cx(
                      "font-inter-semibold text-[11px]",
                      lang === l ? "text-fog-100" : "text-fog-600"
                    )}
                  >
                    {l.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View className="mt-5 border-t border-line pt-4">
            <Pressable onPress={onReplayOnboarding} hitSlop={6}>
              <Text className="font-inter-medium text-[13px] text-fog-500">
                {L.replay}
              </Text>
            </Pressable>
          </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
