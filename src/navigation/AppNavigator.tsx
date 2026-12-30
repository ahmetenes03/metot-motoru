import { KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";
import { DarkTheme, NavigationContainer, type Theme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
  type BottomTabHeaderProps,
} from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Archive, FlaskConical, ListChecks, PenLine, Repeat, TrendingUp } from "lucide-react-native";
import type { ReactNode } from "react";
import { useLang, type Lang } from "../i18n";
import { useSession } from "../lib/session";
import { StoreProvider } from "../lib/store";
import { colors } from "../theme/tokens";
import { tapLight } from "../lib/haptics";
import { formatDayLong, localeUpper } from "../lib/utils";
import { Onboarding } from "../components/Onboarding";
import { AuthScreen } from "../screens/AuthScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { NewEntry } from "../screens/NewEntry";
import { Experiments } from "../screens/Experiments";
import { Tasks } from "../screens/Tasks";
import { Habits } from "../screens/Habits";
import { History } from "../screens/History";
import { Progress } from "../screens/Progress";

/**
 * Navigation tree (React Navigation 7):
 *
 *   RootStack (native stack)
 *   ├─ Onboarding            — first run only
 *   ├─ Register / Login      — auth flow, chosen by session state
 *   └─ Main (bottom tabs)    — six method screens
 *      + Profile             — pushed on top of the tabs
 *
 * Screens are declared conditionally: when the session changes, React
 * Navigation swaps the stack itself, so a signed-out user can never go
 * "back" into the app.
 */

export type RootStackParamList = {
  Onboarding: undefined;
  Register: undefined;
  Login: undefined;
  Main: undefined;
  Profile: undefined;
};

export type TabParamList = {
  new: undefined;
  experiments: undefined;
  tasks: undefined;
  habits: undefined;
  history: undefined;
  progress: undefined;
};

type TabId = keyof TabParamList;

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TAB_IDS: TabId[] = ["new", "experiments", "tasks", "habits", "history", "progress"];

const ICONS: Record<TabId, typeof PenLine> = {
  new: PenLine,
  experiments: FlaskConical,
  tasks: ListChecks,
  habits: Repeat,
  history: Archive,
  progress: TrendingUp,
};

const COPY: Record<Lang, Record<TabId, { tab: string; title: string; sub: string }>> = {
  tr: {
    new: { tab: "Kayıt", title: "Günlük Kayıt", sub: "olay · duygu · düşünce" },
    experiments: { tab: "Deney", title: "Beklenen vs Gerçek", sub: "beynin kehanetlerini test et" },
    tasks: { tab: "Görev", title: "Erteleme", sub: "böl, tahmin et, çürüt" },
    habits: { tab: "Döngü", title: "Alışkanlık Döngüsü", sub: "her eylem bir oy" },
    history: { tab: "Arşiv", title: "Arşiv", sub: "kanıtların birikiyor" },
    progress: { tab: "İlerleme", title: "İlerleme", sub: "örüntüler ve kanıt" },
  },
  en: {
    new: { tab: "Log", title: "Daily Log", sub: "event · feeling · thought" },
    experiments: { tab: "Test", title: "Expected vs Real", sub: "test your brain's prophecies" },
    tasks: { tab: "Tasks", title: "Procrastination", sub: "split, predict, refute" },
    habits: { tab: "Loops", title: "Habit Loops", sub: "every action is a vote" },
    history: { tab: "Archive", title: "Archive", sub: "your evidence is piling up" },
    progress: { tab: "Progress", title: "Progress", sub: "patterns and proof" },
  },
};

const GREETING = { tr: "Merhaba", en: "Hello" };

const theme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.sage400,
    background: colors.ink950,
    card: colors.ink950,
    text: colors.fog50,
    border: colors.line,
    notification: colors.amber,
  },
};

function initialTab(): TabId {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    const t = new URLSearchParams(window.location.search).get("tab") as TabId | null;
    if (t && TAB_IDS.includes(t)) return t;
  }
  return "new";
}

/* ---------- Header (tabs) ---------- */

function AppHeader({ route, navigation }: BottomTabHeaderProps) {
  const insets = useSafeAreaInsets();
  const lang = useLang();
  const { account } = useSession();
  const copy = COPY[lang][route.name as TabId];
  const initial = localeUpper((account?.displayName || account?.username || "?").charAt(0), lang);
  return (
    <View style={{ paddingTop: Math.max(insets.top, 8) }} className="bg-ink-950">
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(94,156,143,0.10)", "rgba(94,156,143,0)"]}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 180 }}
      />
      <View className="mx-auto w-full max-w-2xl flex-row items-end px-5 pb-4 pt-3">
        <View className="flex-1 pr-3">
          <Text className="font-inter-medium text-[12px] text-fog-600" numberOfLines={1}>
            {formatDayLong(Date.now())}
            {account ? `  ·  ${GREETING[lang]}, ${account.displayName}` : ""}
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            className="mt-1.5 font-display text-[28px] tracking-tight text-fog-50"
          >
            {copy.title}
          </Text>
          <Text className="mt-0.5 font-inter text-[13px] text-fog-500">{copy.sub}</Text>
        </View>
        <Pressable
          onPress={() => {
            tapLight();
            navigation.navigate("Profile");
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={lang === "tr" ? "Profil ve ayarlar" : "Profile and settings"}
          className="mb-1 items-center justify-center bg-sage-500/15"
          style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: "rgba(111,179,162,0.35)" }}
        >
          <Text className="font-display text-[16px] text-sage-300">{initial}</Text>
        </Pressable>
      </View>
    </View>
  );
}

/* ---------- Tab bar ---------- */

function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const lang = useLang();
  return (
    <View
      className="border-t border-line bg-ink-950"
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}
    >
      <View className="mx-auto w-full max-w-2xl flex-row px-2 pt-1.5">
        {state.routes.map((route, index) => {
          const id = route.name as TabId;
          const active = state.index === index;
          const Icon = ICONS[id];
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => {
                const e = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (!active && !e.defaultPrevented) {
                  tapLight();
                  navigation.navigate(route.name);
                }
              }}
              className="flex-1 items-center pb-1 pt-2"
            >
              <View
                style={{
                  position: "absolute",
                  top: -6,
                  width: 20,
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: active ? colors.sage400 : "transparent",
                }}
              />
              <Icon size={21} strokeWidth={active ? 2.1 : 1.7} color={active ? colors.sage400 : colors.fog600} />
              <Text
                className={active ? "mt-1 font-inter-semibold text-[10px] text-fog-50" : "mt-1 font-inter-medium text-[10px] text-fog-600"}
              >
                {COPY[lang][id].tab}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Keeps inputs and the sticky save bar above the keyboard on iOS. */
function Screen({ children }: { children: ReactNode }) {
  return (
    <KeyboardAvoidingView className="flex-1 bg-ink-950" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View className="mx-auto w-full max-w-2xl flex-1">{children}</View>
    </KeyboardAvoidingView>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName={initialTab()}
      tabBar={(p) => <TabBar {...p} />}
      screenOptions={{ header: (p) => <AppHeader {...p} />, sceneStyle: { backgroundColor: colors.ink950 } }}
    >
      <Tab.Screen name="new">
        {({ navigation }) => (
          <Screen>
            <NewEntry onSaved={() => navigation.navigate("history")} />
          </Screen>
        )}
      </Tab.Screen>
      <Tab.Screen name="experiments">{() => <Screen><Experiments /></Screen>}</Tab.Screen>
      <Tab.Screen name="tasks">{() => <Screen><Tasks /></Screen>}</Tab.Screen>
      <Tab.Screen name="habits">{() => <Screen><Habits /></Screen>}</Tab.Screen>
      <Tab.Screen name="history">{() => <Screen><History /></Screen>}</Tab.Screen>
      <Tab.Screen name="progress">{() => <Screen><Progress /></Screen>}</Tab.Screen>
    </Tab.Navigator>
  );
}

export function AppNavigator({
  onboarded,
  onOnboarded,
  onReplayOnboarding,
}: {
  onboarded: boolean;
  onOnboarded: () => void;
  onReplayOnboarding: () => void;
}) {
  const { account, signedIn } = useSession();
  const lang = useLang();
  return (
    <NavigationContainer theme={theme} documentTitle={{ enabled: false }}>
      {/* Remount the store per signed-in account so it reloads from storage */}
      <StoreProvider key={signedIn && account ? account.username : "signed-out"}>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            animation: "fade",
            contentStyle: { backgroundColor: colors.ink950 },
          }}
        >
          {!onboarded ? (
            <Stack.Screen name="Onboarding">{() => <Onboarding onDone={onOnboarded} />}</Stack.Screen>
          ) : !account ? (
            <Stack.Screen name="Register">{() => <AuthScreen mode="register" />}</Stack.Screen>
          ) : !signedIn ? (
            <Stack.Screen name="Login">{() => <AuthScreen mode="login" />}</Stack.Screen>
          ) : (
            <>
              <Stack.Screen name="Main" component={MainTabs} />
              <Stack.Screen
                name="Profile"
                options={{
                  headerShown: true,
                  animation: "slide_from_right",
                  title: lang === "tr" ? "Profil" : "Profile",
                  headerStyle: { backgroundColor: colors.ink950 },
                  headerTintColor: colors.fog100,
                  headerTitleStyle: { fontFamily: "Inter_600SemiBold", fontSize: 16 },
                  headerShadowVisible: false,
                  headerBackButtonDisplayMode: "minimal",
                }}
              >
                {() => <ProfileScreen onReplayOnboarding={onReplayOnboarding} />}
              </Stack.Screen>
            </>
          )}
        </Stack.Navigator>
      </StoreProvider>
    </NavigationContainer>
  );
}
