import "./global.css";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  SafeAreaProvider,
  SafeAreaView,
} from "react-native-safe-area-context";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import {
  PenLine,
  FlaskConical,
  ListChecks,
  Archive,
  TrendingUp,
  Settings2,
} from "lucide-react-native";
import { DataModal } from "./src/components/DataModal";
import { Onboarding } from "./src/components/Onboarding";
import { BrandMark } from "./src/components/BrandMark";
import { getOnboarded, setOnboarded } from "./src/lib/storage";
import { StoreProvider } from "./src/lib/store";
import { NewEntry } from "./src/screens/NewEntry";
import { Experiments } from "./src/screens/Experiments";
import { Tasks } from "./src/screens/Tasks";
import { History } from "./src/screens/History";
import { Progress } from "./src/screens/Progress";
import { colors } from "./src/theme/tokens";
import { tapLight } from "./src/lib/haptics";
import { cx } from "./src/lib/utils";

type Tab = "new" | "experiments" | "tasks" | "history" | "progress";

const TABS: { id: Tab; label: string; Icon: typeof PenLine }[] = [
  { id: "new", label: "Kayıt", Icon: PenLine },
  { id: "experiments", label: "Deney", Icon: FlaskConical },
  { id: "tasks", label: "Görev", Icon: ListChecks },
  { id: "history", label: "Arşiv", Icon: Archive },
  { id: "progress", label: "İlerleme", Icon: TrendingUp },
];

const TITLES: Record<Tab, { title: string; sub: string }> = {
  new: { title: "Günlük Kayıt", sub: "olay · duygu · düşünce" },
  experiments: { title: "Beklenen vs Gerçek", sub: "beynin kehanetlerini test et" },
  tasks: { title: "Erteleme", sub: "böl, tahmin et, çürüt" },
  history: { title: "Arşiv", sub: "kanıtların birikiyor" },
  progress: { title: "İlerleme", sub: "örüntüler ve kanıt" },
};

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  // null = yükleniyor, false = onboarding göster, true = uygulama
  const [onboarded, setOnboardedState] = useState<boolean | null>(null);

  useEffect(() => {
    getOnboarded().then(setOnboardedState);
  }, []);

  const ready = fontsLoaded && onboarded !== null;

  if (!ready) {
    return <View style={{ flex: 1, backgroundColor: colors.ink900 }} />;
  }

  return (
    <SafeAreaProvider>
      {onboarded ? (
        <StoreProvider>
          <Root onReplayOnboarding={() => setOnboardedState(false)} />
        </StoreProvider>
      ) : (
        <Onboarding
          onDone={() => {
            setOnboarded();
            setOnboardedState(true);
          }}
        />
      )}
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}

function Root({ onReplayOnboarding }: { onReplayOnboarding: () => void }) {
  const [tab, setTab] = useState<Tab>("new");
  const [dataOpen, setDataOpen] = useState(false);
  const { title, sub } = TITLES[tab];

  return (
    <SafeAreaView className="flex-1 bg-ink-900" edges={["top", "bottom"]}>
      <View className="mx-auto w-full max-w-2xl flex-1">
        {/* Başlık */}
        <View className="px-5 pb-4 pt-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2.5">
              <BrandMark size={20} />
              <Text className="font-inter-bold text-[22px] tracking-tight text-fog-50">
                {title}
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              <View className="flex-row items-center gap-1.5 rounded-full border border-line bg-ink-850 px-3 py-1.5">
                <View className="h-1.5 w-1.5 rounded-full bg-sage-500" />
                <Text className="font-inter text-[10px] text-fog-600">
                  cihazında kalır
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  tapLight();
                  setDataOpen(true);
                }}
                hitSlop={8}
                className="h-8 w-8 items-center justify-center rounded-full border border-line bg-ink-850"
              >
                <Settings2 size={15} color={colors.fog500} />
              </Pressable>
            </View>
          </View>
          <Text className="mt-0.5 font-inter text-[13px] text-fog-600">{sub}</Text>
        </View>

        <DataModal
          visible={dataOpen}
          onClose={() => setDataOpen(false)}
          onReplayOnboarding={() => {
            setDataOpen(false);
            onReplayOnboarding();
          }}
        />

        {/* İçerik */}
        <View className="flex-1">
          {tab === "new" ? <NewEntry onSaved={() => setTab("history")} /> : null}
          {tab === "experiments" ? <Experiments /> : null}
          {tab === "tasks" ? <Tasks /> : null}
          {tab === "history" ? <History /> : null}
          {tab === "progress" ? <Progress /> : null}
        </View>

        {/* Yüzen hap sekme çubuğu */}
        <View className="px-3 pb-2 pt-1.5">
          <View
            className="flex-row border border-line bg-ink-850 p-1.5"
            style={{ borderRadius: 26 }}
          >
            {TABS.map(({ id, label, Icon }) => {
              const active = tab === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => {
                    tapLight();
                    setTab(id);
                  }}
                  className="flex-1"
                >
                  <View
                    className={cx("items-center gap-1 py-2", active && "bg-ink-700")}
                    style={{ borderRadius: 20 }}
                  >
                    <Icon
                      size={20}
                      strokeWidth={active ? 2.2 : 1.8}
                      color={active ? colors.sage400 : colors.fog600}
                    />
                    <Text
                      className={cx(
                        "text-[10px]",
                        active
                          ? "font-inter-semibold text-sage-400"
                          : "font-inter-medium text-fog-600"
                      )}
                    >
                      {label}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
