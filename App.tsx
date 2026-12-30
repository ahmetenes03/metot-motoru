import "./global.css";
import { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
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
import { initNotifications } from "./src/lib/notifications";
import { LangProvider, loadStoredLang, type Lang } from "./src/i18n";
import { getOnboarded, setOnboarded } from "./src/lib/storage";
import { loadDemoData } from "./src/lib/demo";
import { getAccount, hasSession, register, type Account } from "./src/lib/auth";
import { SessionProvider } from "./src/lib/session";
import { AppNavigator } from "./src/navigation/AppNavigator";
import { colors } from "./src/theme/tokens";

type Boot = {
  lang: Lang;
  onboarded: boolean;
  account: Account | null;
  signedIn: boolean;
};

async function boot(): Promise<Boot> {
  const lang = await loadStoredLang();
  // Web-only presentation hook: ?demo=1 skips onboarding, signs in a demo
  // account and loads demo data; ?tab=<id> opens a tab. Used for the
  // report screenshots (scripts/screenshots.mjs).
  if (Platform.OS === "web" && typeof window !== "undefined") {
    const q = new URLSearchParams(window.location.search);
    if (q.get("demo") === "1") {
      await setOnboarded();
      if (!(await getAccount())) {
        await register({ username: "demo", displayName: lang === "tr" ? "Ahmet" : "Alex", password: "demo1234" });
      }
      await loadDemoData(lang);
    }
  }
  const account = await getAccount();
  return {
    lang,
    onboarded: await getOnboarded(),
    account,
    signedIn: !!account && (await hasSession()),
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
  const [state, setState] = useState<Boot | null>(null);
  const [onboarded, setOnboardedState] = useState(false);

  useEffect(() => {
    boot()
      .then((b) => {
        setOnboardedState(b.onboarded);
        setState(b);
      })
      .catch(() => setState({ lang: "tr", onboarded: false, account: null, signedIn: false }));
    initNotifications().catch(() => {});
  }, []);

  if (!fontsLoaded || !state) {
    return <View style={{ flex: 1, backgroundColor: colors.ink950 }} />;
  }

  return (
    <SafeAreaProvider style={{ backgroundColor: colors.ink950 }}>
      <LangProvider initial={state.lang}>
        <SessionProvider initialAccount={state.account} initialSignedIn={state.signedIn}>
          <AppNavigator
            onboarded={onboarded}
            onOnboarded={() => {
              setOnboarded().catch(() => {});
              setOnboardedState(true);
            }}
            onReplayOnboarding={() => setOnboardedState(false)}
          />
        </SessionProvider>
      </LangProvider>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
