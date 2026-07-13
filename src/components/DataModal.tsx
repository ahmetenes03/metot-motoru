import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { X } from "lucide-react-native";
import { useStore } from "../lib/store";
import { exportBackup, importBackup } from "../lib/backup";
import { colors } from "../theme/tokens";
import { Button, SectionHeader } from "./ui";
import { cx } from "../lib/utils";

export function DataModal({
  visible,
  onClose,
  onReplayOnboarding,
}: {
  visible: boolean;
  onClose: () => void;
  onReplayOnboarding: () => void;
}) {
  const { logs, experiments, checkIns, taskPlans, refresh } = useStore();
  const empty =
    logs.length === 0 &&
    experiments.length === 0 &&
    checkIns.length === 0 &&
    taskPlans.length === 0;
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(
    null
  );

  async function handleExport() {
    setBusy(true);
    setStatus(null);
    try {
      setStatus(await exportBackup());
    } catch (e) {
      setStatus({ ok: false, message: "Dışa aktarma başarısız oldu." });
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
      setStatus({ ok: false, message: "İçe aktarma başarısız oldu." });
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
        <View className="w-full max-w-md rounded-3xl border border-line bg-ink-850 p-6">
          <View className="mb-1 flex-row items-center justify-between">
            <SectionHeader title="Verin" />
            <Pressable onPress={onClose} hitSlop={10} className="-mt-3">
              <X size={18} color={colors.fog500} />
            </Pressable>
          </View>

          <Text className="mb-5 font-inter text-[13px] leading-relaxed text-fog-500">
            Her şey bu cihazda:{" "}
            <Text className="font-inter-semibold text-fog-300">
              {logs.length} kayıt
            </Text>
            ,{" "}
            <Text className="font-inter-semibold text-fog-300">
              {experiments.length} deney
            </Text>
            ,{" "}
            <Text className="font-inter-semibold text-fog-300">
              {checkIns.length} ölçüm
            </Text>{" "}
            ve{" "}
            <Text className="font-inter-semibold text-fog-300">
              {taskPlans.length} görev
            </Text>
            . Hiçbir veri buluta gitmez — yedeği sen alır, nereye
            koyacağına sen karar verirsin.
          </Text>

          <View className="gap-3">
            <Button
              label="Yedeği dışa aktar (.json)"
              onPress={handleExport}
              disabled={busy || empty}
            />
            <Button
              variant="subtle"
              label="Yedekten geri yükle"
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
            İpucu: yedeği arada bir alıp güvendiğin bir yere (kendi Drive'ın,
            e-postan, bilgisayarın) koy. Geri yükleme mevcut kayıtları silmez —
            sadece eksik olanları ekler.
          </Text>

          <View className="mt-5 border-t border-line pt-4">
            <Pressable onPress={onReplayOnboarding} hitSlop={6}>
              <Text className="font-inter-medium text-[13px] text-fog-500">
                Tanıtımı tekrar gör
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
