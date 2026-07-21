import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { getDistortions } from "../data/distortions";
import { useLang } from "../i18n";
import { cx } from "../lib/utils";
import { tapLight } from "../lib/haptics";

// Kuru onay kutusu değil: dokununca örnek gösteren kartlar.
export function DistortionPicker({
  selected,
  onToggle,
}: {
  selected: string[];
  onToggle: (id: string) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const lang = useLang();
  const DISTORTIONS = getDistortions(lang);

  return (
    <View className="gap-2">
      {DISTORTIONS.map((d) => {
        const on = selected.includes(d.id);
        const isOpen = open === d.id;
        return (
          <View
            key={d.id}
            className={cx(
              "rounded-2xl border",
              on ? "border-sage-600 bg-sage-500/10" : "border-line bg-ink-900"
            )}
          >
            <View className="flex-row items-start gap-2 p-3.5">
              <Pressable
                onPress={() => {
                  tapLight();
                  onToggle(d.id);
                }}
                className="flex-1 flex-row items-start gap-3"
              >
                <View
                  className={cx(
                    "mt-0.5 h-5 w-5 items-center justify-center rounded-md border",
                    on ? "border-sage-500 bg-sage-500" : "border-ink-600"
                  )}
                >
                  {on ? (
                    <Text className="text-[11px] font-inter-bold text-ink-950">
                      ✓
                    </Text>
                  ) : null}
                </View>
                <View className="flex-1">
                  <Text
                    className={cx(
                      "font-inter-medium text-sm",
                      on ? "text-fog-100" : "text-fog-300"
                    )}
                  >
                    {d.name}
                  </Text>
                  <Text className="mt-0.5 font-inter text-xs leading-snug text-fog-600">
                    {d.short}
                  </Text>
                </View>
              </Pressable>
              <Pressable
                onPress={() => setOpen(isOpen ? null : d.id)}
                hitSlop={10}
                className={cx(
                  "h-6 w-6 items-center justify-center rounded-full",
                  isOpen ? "bg-ink-700" : "bg-ink-800"
                )}
              >
                <Text className="font-inter-medium text-xs text-fog-500">
                  {isOpen ? "−" : "?"}
                </Text>
              </Pressable>
            </View>
            {isOpen ? (
              <View className="border-t border-line px-4 py-3">
                <Text className="font-inter text-xs italic leading-relaxed text-fog-500">
                  {d.example}
                </Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
