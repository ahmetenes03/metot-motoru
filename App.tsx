import "./global.css";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  SafeAreaProvider,
  SafeAreaView,
} from "react-native-safe-area-context";
import { MoodLogProvider } from "./src/lib/store";
import { NewEntry } from "./src/screens/NewEntry";
import { History } from "./src/screens/History";
import { Progress } from "./src/screens/Progress";
import { cx } from "./src/lib/utils";

type Tab = "new" | "history" | "progress";

const TABS: { id: Tab; label: string }[] = [
  { id: "new", label: "Kayıt" },
  { id: "history", label: "Geçmiş" },
  { id: "progress", label: "İlerleme" },
];

export default function App() {
  return (
    <SafeAreaProvider>
      <MoodLogProvider>
        <Root />
      </MoodLogProvider>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}

function Root() {
  const [tab, setTab] = useState<Tab>("new");

  return (
    <SafeAreaView className="flex-1 bg-ink-900" edges={["top"]}>
      <View className="mx-auto w-full max-w-2xl flex-1">
        {/* Başlık */}
        <View className="flex-row items-center gap-2.5 px-4 pb-3 pt-2">
          <View className="h-8 w-8 items-center justify-center rounded-lg bg-ink-800">
            <Text className="text-sage-400">▟</Text>
          </View>
          <View>
            <Text className="text-[15px] font-semibold text-fog-100">
              Metot Motoru
            </Text>
            <Text className="text-[11px] text-fog-600">
              cihazında kalır · buluta gitmez
            </Text>
          </View>
        </View>

        {/* Sekmeler */}
        <View className="mx-4 mb-2 flex-row rounded-xl border border-line bg-ink-850 p-1">
          {TABS.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => setTab(t.id)}
              className={cx(
                "flex-1 items-center rounded-lg py-2",
                tab === t.id ? "bg-ink-700" : ""
              )}
            >
              <Text
                className={cx(
                  "text-sm font-medium",
                  tab === t.id ? "text-fog-100" : "text-fog-600"
                )}
              >
                {t.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* İçerik */}
        <View className="flex-1">
          {tab === "new" ? <NewEntry onSaved={() => setTab("history")} /> : null}
          {tab === "history" ? <History /> : null}
          {tab === "progress" ? <Progress /> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
