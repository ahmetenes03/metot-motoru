import "./global.css";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Pressable, Text, View } from "react-native";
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
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";
import { LinearGradient } from "expo-linear-gradient";
import { initNotifications } from "./src/lib/notifications";
import { LangProvider, loadStoredLang, useLang, type Lang } from "./src/i18n";
import { formatDayLong } from "./src/lib/utils";
import {
  PenLine,
  FlaskConical,
  ListChecks,
  Repeat,
  Archive,
  TrendingUp,
  Settings2,
} from "lucide-react-native";
import { DataModal } from "./src/components/DataModal";
import { Onboarding } from "./src/components/Onboarding";
import { BrandMark } from "./src/components/BrandMark";
import { getOnboarded, setOnboarded } from "./src/lib/storage";
import { loadDemoData } from "./src/lib/demo";
import { Platform } from "react-native";
import { StoreProvider } from "./src/lib/store";
import { NewEntry } from "./src/screens/NewEntry";
import { Experiments } from "./src/screens/Experiments";
import { Tasks } from "./src/screens/Tasks";
import { History } from "./src/screens/History";
import { Progress } from "./src/screens/Progress";
import { Habits } from "./src/screens/Habits";
import { colors } from "./src/theme/tokens";
import { tapLight } from "./src/lib/haptics";
import { cx } from "./src/lib/utils";

type Tab = "new" | "experiments" | "tasks" | "habits" | "history" | "progress";

function tabsFor(lang: Lang): { id: Tab; label: string; Icon: typeof PenLine }[] {
  const l = lang === "tr"
    ? { new: "Kayıt", experiments: "Deney", tasks: "Görev", habits: "Döngü", history: "Arşiv", progress: "İlerleme" }
    : { new: "Log", experiments: "Test", tasks: "Tasks", habits: "Loops", history: "Archive", progress: "Progress" };
  return [
    { id: "new", label: l.new, Icon: PenLine },
    { id: "experiments", label: l.experiments, Icon: FlaskConical },
    { id: "tasks", label: l.tasks, Icon: ListChecks },
    { id: "habits", label: l.habits, Icon: Repeat },
    { id: "history", label: l.history, Icon: Archive },
    { id: "progress", label: l.progress, Icon: TrendingUp },
  ];
}

function titlesFor(lang: Lang): Record<Tab, { title: string; sub: string }> {
  if (lang === "tr")
    return {
      new: { title: "Günlük Kayıt", sub: "olay · duygu · düşünce" },
      experiments: { title: "Beklenen vs Gerçek", sub: "beynin kehanetlerini test et" },
      tasks: { title: "Erteleme", sub: "böl, tahmin et, çürüt" },
      habits: { title: "Alışkanlık Döngüsü", sub: "kur ya da kır — her eylem bir oy" },
      history: { title: "Arşiv", sub: "kanıtların birikiyor" },
      progress: { title: "İlerleme", sub: "örüntüler ve kanıt" },
    };
  return {
    new: { title: "Daily Log", sub: "event · feeling · thought" },
    experiments: { title: "Expected vs Real", sub: "test your brain's prophecies" },
    tasks: { title: "Procrastination", sub: "split, predict, refute" },
    habits: { title: "Habit Loops", sub: "build or break — every action is a vote" },
    history: { title: "Archive", sub: "your evidence is piling up" },
    progress: { title: "Progress", sub: "patterns and proof" },
  };
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
  });
  // null = yükleniyor, false = onboarding göster, true = uygulama
  const [onboarded, setOnboardedState] = useState<boolean | null>(null);
  const [initialLang, setInitialLang] = useState<Lang | null>(null);

  useEffect(() => {
    (async () => {
      const stored = await loadStoredLang();
      // Web-only presentation hook: ?demo=1 skips onboarding and loads demo
      // data, ?tab=<id> opens a tab — used to capture report screenshots.
      if (Platform.OS === "web" && typeof window !== "undefined") {
        const q = new URLSearchParams(window.location.search);
        if (q.get("demo") === "1") {
          await setOnboarded();
          await loadDemoData(stored);
        }
      }
      setInitialLang(stored);
      setOnboardedState(await getOnboarded());
    })().catch(() => {
      setInitialLang("tr");
      setOnboardedState(false);
    });
    initNotifications().catch(() => {});
  }, []);

  const ready = fontsLoaded && onboarded !== null && initialLang !== null;

  if (!ready) {
    return <View style={{ flex: 1, backgroundColor: colors.ink900 }} />;
  }

  return (
    <SafeAreaProvider>
      <LangProvider initial={initialLang as Lang}>
      {onboarded ? (
        <StoreProvider>
          <Root onReplayOnboarding={() => setOnboardedState(false)} />
        </StoreProvider>
      ) : (
        <Onboarding
          onDone={() => {
            setOnboarded().catch(() => {});
            setOnboardedState(true);
          }}
        />
      )}
      </LangProvider>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}

const TAB_IDS: Tab[] = ["new", "experiments", "tasks", "habits", "history", "progress"];

function initialTab(): Tab {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    const t = new URLSearchParams(window.location.search).get("tab") as Tab | null;
    if (t && TAB_IDS.includes(t)) return t;
  }
  return "new";
}

function Root({ onReplayOnboarding }: { onReplayOnboarding: () => void }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [dataOpen, setDataOpen] = useState(false);
  const lang = useLang();
  const TABS = tabsFor(lang);
  const { title, sub } = titlesFor(lang)[tab];

  return (
    <SafeAreaView className="flex-1 bg-ink-950" edges={["top", "bottom"]}>
      {/* Derin zemin: dikey gradyan + silik marka filigranı */}
      <LinearGradient
        colors={["#111823", "#0b0f14", "#07090d"]}
        locations={[0, 0.45, 1]}
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      />
      <View
        pointerEvents="none"
        style={{ position: "absolute", top: -110, right: -120, opacity: 0.035 }}
      >
        <BrandMark size={300} />
      </View>
      <View className="mx-auto w-full max-w-2xl flex-1">
        {/* Başlık: üst satır meta (tarih · mahremiyet · ayarlar), altında tam genişlik başlık */}
        <View className="px-5 pb-4 pt-2">
          <View className="mb-2 flex-row items-center justify-between">
            <Text className="font-inter-medium text-[11px] tracking-widest text-fog-600">
              {formatDayLong(Date.now())}
            </Text>
            <View className="flex-row items-center gap-2">
              <View className="flex-row items-center gap-1.5 rounded-full border border-line bg-ink-850 px-3 py-1.5">
                <View className="h-1.5 w-1.5 rounded-full bg-sage-500" />
                <Text className="font-inter text-[10px] text-fog-600">
                  {lang === "tr" ? "cihazında kalır" : "stays on device"}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  tapLight();
                  setDataOpen(true);
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={lang === "tr" ? "Ayarlar ve veri" : "Settings and data"}
                className="h-8 w-8 items-center justify-center rounded-full border border-line bg-ink-850"
              >
                <Settings2 size={15} color={colors.fog500} />
              </Pressable>
            </View>
          </View>
          <View className="flex-row items-center gap-2.5">
            <BrandMark size={22} />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              className="flex-1 font-display text-[26px] tracking-tight text-fog-50"
            >
              {title}
            </Text>
          </View>
          <Text className="mt-1 font-inter text-[13px] text-fog-500">{sub}</Text>
        </View>

        <DataModal
          visible={dataOpen}
          onClose={() => setDataOpen(false)}
          onReplayOnboarding={() => {
            setDataOpen(false);
            onReplayOnboarding();
          }}
        />

        {/* İçerik — klavye açıldığında (iOS) alan küçülür, alttaki giriş/buton görünür kalır */}
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {tab === "new" ? <NewEntry onSaved={() => setTab("history")} /> : null}
          {tab === "experiments" ? <Experiments /> : null}
          {tab === "tasks" ? <Tasks /> : null}
          {tab === "habits" ? <Habits /> : null}
          {tab === "history" ? <History /> : null}
          {tab === "progress" ? <Progress /> : null}
        </KeyboardAvoidingView>

        {/* Yüzen hap sekme çubuğu */}
        <View className="px-3 pb-2 pt-1.5">
          <View
            className="flex-row border border-line bg-ink-850/90 p-1.5"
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
                    className={cx(
                      "items-center gap-1 py-2",
                      active && "bg-sage-500/15"
                    )}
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
                          ? "font-inter-semibold text-sage-300"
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
