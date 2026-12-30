import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Eye, EyeOff, Fingerprint, Lock, ShieldCheck, User, type LucideIcon } from "lucide-react-native";
import { BrandMark } from "../components/BrandMark";
import { Button } from "../components/ui";
import { colors } from "../theme/tokens";
import { useLang } from "../i18n";
import { confirmDestructive } from "../lib/confirm";
import { notifySuccess, tapLight } from "../lib/haptics";
import {
  biometricAvailable,
  deleteAccountAndData,
  login,
  loginWithBiometric,
  MIN_PASSWORD,
  register,
  USERNAME_RE,
} from "../lib/auth";
import { useSession } from "../lib/session";

const STR = {
  tr: {
    tagline: "Bilişsel davranışçı terapi çalışma defteri",
    registerTitle: "Hesap oluştur",
    registerSub: "Hesabın yalnızca bu cihazda tutulur. Sunucu yok, e-posta yok.",
    loginTitle: "Tekrar hoş geldin",
    loginSub: "Devam etmek için giriş yap.",
    name: "Adın",
    namePh: "Örn. Ahmet",
    username: "Kullanıcı adı",
    usernamePh: "harf, rakam, . _ -",
    password: "Parola",
    passwordPh: "en az 6 karakter",
    password2: "Parola (tekrar)",
    create: "Hesabı oluştur",
    signIn: "Giriş yap",
    working: "Bekle…",
    bio: "Parmak izi / yüz ile giriş",
    bioPrompt: "Metot Motoru'na giriş",
    cancel: "Vazgeç",
    errUser: "Kullanıcı adı 3–20 karakter olmalı: harf, rakam, nokta, alt çizgi, tire.",
    errPass: `Parola en az ${MIN_PASSWORD} karakter olmalı.`,
    errMatch: "Parolalar eşleşmiyor.",
    errWrong: (n: number) => `Kullanıcı adı ya da parola hatalı. ${n} deneme hakkın kaldı.`,
    errLocked: (s: number) => `Çok fazla hatalı deneme. ${s} saniye sonra tekrar dene.`,
    forgot: "Parolamı unuttum",
    resetTitle: "Hesabı sıfırla",
    resetBody:
      "Parola cihazda geri alınamayacak biçimde saklanır, kurtarılamaz. Sıfırlarsan hesap ve bu cihazdaki tüm kayıtlar silinir. Yedeğin varsa yeni hesapta geri yükleyebilirsin.",
    resetConfirm: "Hepsini sil",
    footer: "Veriler bu cihazda kalır",
  },
  en: {
    tagline: "A cognitive behavioural therapy workbook",
    registerTitle: "Create an account",
    registerSub: "Your account lives only on this device. No server, no email.",
    loginTitle: "Welcome back",
    loginSub: "Sign in to continue.",
    name: "Your name",
    namePh: "e.g. Alex",
    username: "Username",
    usernamePh: "letters, digits, . _ -",
    password: "Password",
    passwordPh: "at least 6 characters",
    password2: "Password (again)",
    create: "Create account",
    signIn: "Sign in",
    working: "Wait…",
    bio: "Sign in with fingerprint / face",
    bioPrompt: "Sign in to Metot Motoru",
    cancel: "Cancel",
    errUser: "Username must be 3–20 characters: letters, digits, dot, underscore, hyphen.",
    errPass: `Password must be at least ${MIN_PASSWORD} characters.`,
    errMatch: "Passwords don't match.",
    errWrong: (n: number) => `Wrong username or password. ${n} attempts left.`,
    errLocked: (s: number) => `Too many wrong attempts. Try again in ${s} seconds.`,
    forgot: "I forgot my password",
    resetTitle: "Reset account",
    resetBody:
      "The password is stored one-way on this device and can't be recovered. Resetting deletes the account and every record on this device. If you have a backup you can restore it into the new account.",
    resetConfirm: "Delete everything",
    footer: "Data stays on this device",
  },
};

function AuthInput({
  label,
  Icon,
  secure,
  ...props
}: TextInputProps & { label: string; Icon: LucideIcon; secure?: boolean }) {
  const [hidden, setHidden] = useState(!!secure);
  const [focus, setFocus] = useState(false);
  return (
    <View>
      <Text className="mb-2 font-inter-medium text-[13px] text-fog-300">{label}</Text>
      <View
        className="flex-row items-center rounded-2xl border bg-ink-900 px-4"
        style={{ height: 52, borderColor: focus ? colors.sage600 : colors.line }}
      >
        <Icon size={17} color={focus ? colors.sage400 : colors.fog600} strokeWidth={1.8} />
        <TextInput
          {...props}
          secureTextEntry={hidden}
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={colors.fog600}
          selectionColor={colors.sage500}
          onFocus={(e) => {
            setFocus(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocus(false);
            props.onBlur?.(e);
          }}
          className="ml-3 flex-1 font-inter text-[15px] text-fog-50"
          style={{ height: 50, outlineStyle: "none" } as object}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10}>
            {hidden ? (
              <Eye size={17} color={colors.fog600} />
            ) : (
              <EyeOff size={17} color={colors.fog500} />
            )}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function AuthScreen({ mode }: { mode: "register" | "login" }) {
  const lang = useLang();
  const s = STR[lang];
  const { account, signIn, setAccount } = useSession();
  const [name, setName] = useState("");
  const [username, setUsername] = useState(mode === "login" ? account?.username ?? "" : "");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [bio, setBio] = useState(false);
  const triedBio = useRef(false);

  useEffect(() => {
    if (mode !== "login" || !account?.biometric) return;
    biometricAvailable().then((ok) => {
      setBio(ok);
      if (ok && !triedBio.current) {
        triedBio.current = true;
        void tryBiometric();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, account?.biometric]);

  async function tryBiometric() {
    const a = await loginWithBiometric(s.bioPrompt, s.cancel);
    if (a) {
      notifySuccess();
      signIn(a);
    }
  }

  async function submit() {
    if (busy) return;
    setError(null);
    if (mode === "register") {
      if (!USERNAME_RE.test(username.trim())) return setError(s.errUser);
      if (password.length < MIN_PASSWORD) return setError(s.errPass);
      if (password !== password2) return setError(s.errMatch);
    }
    setBusy(true);
    try {
      if (mode === "register") {
        const a = await register({ username, displayName: name, password });
        notifySuccess();
        signIn(a);
      } else {
        const r = await login(username, password);
        if (r.ok) {
          notifySuccess();
          signIn(r.account);
        } else if (r.reason === "locked") {
          setError(s.errLocked(Math.ceil((r.retryInMs ?? 0) / 1000)));
        } else {
          setError(s.errWrong(r.left ?? 0));
          setPassword("");
        }
      }
    } finally {
      setBusy(false);
    }
  }

  function forgot() {
    confirmDestructive({
      title: s.resetTitle,
      body: s.resetBody,
      cancel: s.cancel,
      confirm: s.resetConfirm,
      onConfirm: async () => {
        await deleteAccountAndData();
        setAccount(null);
      },
    });
  }

  const isRegister = mode === "register";

  return (
    <SafeAreaView className="flex-1 bg-ink-950" edges={["top", "bottom"]}>
      <LinearGradient
        colors={["rgba(94,156,143,0.16)", "rgba(94,156,143,0)"]}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 360 }}
      />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mx-auto w-full max-w-md px-6 py-10">
            {/* Brand */}
            <View className="items-center">
              <View
                className="items-center justify-center border border-line bg-ink-850"
                style={{ width: 76, height: 76, borderRadius: 24 }}
              >
                <BrandMark size={50} />
              </View>
              <Text className="mt-5 font-display text-[28px] tracking-tight text-fog-50">
                Metot Motoru
              </Text>
              <Text className="mt-1 font-inter text-[13px] text-fog-500">{s.tagline}</Text>
            </View>

            {/* Form */}
            <View className="mt-10">
              <Text className="font-display text-[22px] tracking-tight text-fog-50">
                {isRegister ? s.registerTitle : s.loginTitle}
              </Text>
              <Text className="mt-1.5 font-inter text-[14px] leading-relaxed text-fog-500">
                {isRegister
                  ? s.registerSub
                  : account?.displayName
                    ? `${account.displayName} · ${s.loginSub}`
                    : s.loginSub}
              </Text>

              <View className="mt-6 gap-4">
                {isRegister ? (
                  <AuthInput
                    label={s.name}
                    Icon={User}
                    value={name}
                    onChangeText={setName}
                    placeholder={s.namePh}
                    autoCapitalize="words"
                  />
                ) : null}
                <AuthInput
                  label={s.username}
                  Icon={User}
                  value={username}
                  onChangeText={setUsername}
                  placeholder={s.usernamePh}
                />
                <AuthInput
                  label={s.password}
                  Icon={Lock}
                  secure
                  value={password}
                  onChangeText={setPassword}
                  placeholder={s.passwordPh}
                  onSubmitEditing={isRegister ? undefined : submit}
                />
                {isRegister ? (
                  <AuthInput
                    label={s.password2}
                    Icon={Lock}
                    secure
                    value={password2}
                    onChangeText={setPassword2}
                    onSubmitEditing={submit}
                  />
                ) : null}
              </View>

              {error ? (
                <View className="mt-4 rounded-2xl border border-clay/30 bg-clay/10 px-4 py-3">
                  <Text className="font-inter text-[13px] leading-relaxed text-fog-100">{error}</Text>
                </View>
              ) : null}

              <View className="mt-6 gap-3">
                <Button
                  label={busy ? s.working : isRegister ? s.create : s.signIn}
                  onPress={submit}
                  disabled={busy || !username || !password}
                />
                {!isRegister && bio ? (
                  <Pressable
                    onPress={() => {
                      tapLight();
                      void tryBiometric();
                    }}
                    className="flex-row items-center justify-center gap-2 rounded-2xl border border-line bg-ink-850"
                    style={{ height: 52 }}
                  >
                    <Fingerprint size={18} color={colors.sage400} />
                    <Text className="font-inter-medium text-[15px] text-fog-100">{s.bio}</Text>
                  </Pressable>
                ) : null}
                {!isRegister ? (
                  <Pressable onPress={forgot} hitSlop={8} className="mt-1 items-center py-2">
                    <Text className="font-inter text-[13px] text-fog-600">{s.forgot}</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            <View className="mt-10 flex-row items-center justify-center gap-1.5">
              <ShieldCheck size={13} color={colors.sage500} />
              <Text className="font-inter text-[12px] text-fog-600">{s.footer}</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
