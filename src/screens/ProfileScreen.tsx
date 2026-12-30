import { useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, Switch, Text, TextInput, View } from "react-native";
import { ChevronRight, Database, Fingerprint, KeyRound, ShieldCheck, Trash2 } from "lucide-react-native";
import { Button, Card } from "../components/ui";
import { DataModal } from "../components/DataModal";
import { colors } from "../theme/tokens";
import { useLang } from "../i18n";
import { useStore } from "../lib/store";
import { useSession } from "../lib/session";
import { confirmDestructive } from "../lib/confirm";
import { notifySuccess, tapLight } from "../lib/haptics";
import {
  biometricAvailable,
  biometricPrompt,
  changePassword,
  deleteAccountAndData,
  MIN_PASSWORD,
  updateProfile,
} from "../lib/auth";
import { formatDate, localeUpper } from "../lib/utils";

const STR = {
  tr: {
    since: "Hesap oluşturma:",
    records: "kayıt",
    experiments: "deney",
    habits: "döngü",
    account: "Hesap",
    name: "Görünen ad",
    save: "Kaydet",
    saved: "Kaydedildi.",
    changePw: "Parolayı değiştir",
    current: "Mevcut parola",
    next: "Yeni parola",
    pwOk: "Parola güncellendi.",
    pwWrong: "Mevcut parola hatalı.",
    pwShort: `Yeni parola en az ${MIN_PASSWORD} karakter olmalı.`,
    bio: "Parmak izi / yüz ile giriş",
    bioSub: "Açılışta parola yerine cihaz kilidini kullan",
    bioPrompt: "Biyometrik girişi onayla",
    cancel: "Vazgeç",
    data: "Veri ve ayarlar",
    dataSub: "Yedekleme, demo verisi, bildirim, dil",
    privacy: "Hesap ve tüm kayıtlar yalnızca bu cihazdaki depolamada durur. Parola düz metin olarak saklanmaz; tuzlanmış SHA-256 özeti tutulur.",
    logout: "Çıkış yap",
    del: "Hesabı ve verileri sil",
    delTitle: "Hesap silinsin mi?",
    delBody: "Hesap ve bu cihazdaki tüm kayıtlar kalıcı olarak silinir. Bu geri alınamaz.",
    delConfirm: "Kalıcı olarak sil",
  },
  en: {
    since: "Account created",
    records: "entries",
    experiments: "tests",
    habits: "loops",
    account: "Account",
    name: "Display name",
    save: "Save",
    saved: "Saved.",
    changePw: "Change password",
    current: "Current password",
    next: "New password",
    pwOk: "Password updated.",
    pwWrong: "Current password is wrong.",
    pwShort: `New password must be at least ${MIN_PASSWORD} characters.`,
    bio: "Sign in with fingerprint / face",
    bioSub: "Use the device lock instead of the password",
    bioPrompt: "Confirm biometric sign-in",
    cancel: "Cancel",
    data: "Data and settings",
    dataSub: "Backup, demo data, reminders, language",
    privacy: "The account and every record live only in this device's storage. The password is never stored in plain text; a salted SHA-256 digest is kept.",
    logout: "Sign out",
    del: "Delete account and data",
    delTitle: "Delete the account?",
    delBody: "The account and every record on this device are permanently deleted. This can't be undone.",
    delConfirm: "Delete permanently",
  },
};

function Row({
  Icon,
  title,
  sub,
  right,
  onPress,
}: {
  Icon: typeof KeyRound;
  title: string;
  sub?: string;
  right?: React.ReactNode;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      className="flex-row items-center gap-3.5 py-3.5"
    >
      <View className="h-9 w-9 items-center justify-center rounded-xl bg-ink-800">
        <Icon size={17} color={colors.sage400} strokeWidth={1.8} />
      </View>
      <View className="flex-1">
        <Text className="font-inter-medium text-[15px] text-fog-100">{title}</Text>
        {sub ? <Text className="mt-0.5 font-inter text-[12px] text-fog-600">{sub}</Text> : null}
      </View>
      {right ?? (onPress ? <ChevronRight size={18} color={colors.fog600} /> : null)}
    </Pressable>
  );
}

function Input(props: React.ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      placeholderTextColor={colors.fog600}
      selectionColor={colors.sage500}
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      className="rounded-2xl border border-line bg-ink-900 px-4 font-inter text-[15px] text-fog-50"
      style={{ height: 50 }}
    />
  );
}

export function ProfileScreen({ onReplayOnboarding }: { onReplayOnboarding: () => void }) {
  const lang = useLang();
  const s = STR[lang];
  const { account, signOut, setAccount } = useSession();
  const { logs, experiments, habits } = useStore();
  const [name, setName] = useState(account?.displayName ?? "");
  const [pwOpen, setPwOpen] = useState(false);
  const [cur, setCur] = useState("");
  const [nxt, setNxt] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [bioAvail, setBioAvail] = useState(false);
  const [dataOpen, setDataOpen] = useState(false);

  useEffect(() => {
    biometricAvailable().then(setBioAvail);
  }, []);

  if (!account) return null;
  const initial = localeUpper((account.displayName || account.username).charAt(0), lang);

  async function saveName() {
    const a = await updateProfile({ displayName: name.trim() || account!.username });
    if (a) {
      setAccount(a);
      notifySuccess();
      setMsg({ ok: true, text: s.saved });
    }
  }

  async function savePw() {
    if (nxt.length < MIN_PASSWORD) return setMsg({ ok: false, text: s.pwShort });
    const ok = await changePassword(cur, nxt);
    if (ok) {
      notifySuccess();
      setCur("");
      setNxt("");
      setPwOpen(false);
    }
    setMsg({ ok, text: ok ? s.pwOk : s.pwWrong });
  }

  async function toggleBio(v: boolean) {
    if (v && !(await biometricPrompt(s.bioPrompt, s.cancel))) return;
    const a = await updateProfile({ biometric: v });
    if (a) setAccount(a);
  }

  return (
    <ScrollView
      className="flex-1 bg-ink-950"
      contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
      keyboardShouldPersistTaps="handled"
    >
      <View className="mx-auto w-full max-w-2xl gap-5">
        {/* Identity */}
        <View className="items-center pt-2">
          <View
            className="items-center justify-center bg-sage-500/15"
            style={{ width: 80, height: 80, borderRadius: 40, borderWidth: 1, borderColor: "rgba(111,179,162,0.35)" }}
          >
            <Text className="font-display text-[32px] text-sage-300">{initial}</Text>
          </View>
          <Text className="mt-4 font-display text-[24px] tracking-tight text-fog-50">
            {account.displayName}
          </Text>
          <Text className="mt-0.5 font-inter text-[13px] text-fog-500">@{account.username}</Text>
          <Text className="mt-3 font-inter text-[12px] text-fog-600">
            {s.since} {formatDate(account.createdAt)}
          </Text>
        </View>

        <View className="flex-row gap-3">
          {[
            [logs.length, s.records],
            [experiments.length, s.experiments],
            [habits.length, s.habits],
          ].map(([n, label]) => (
            <View key={String(label)} className="flex-1 items-center rounded-2xl border border-line bg-ink-850 py-4">
              <Text className="font-display text-[22px] text-fog-50" style={{ fontVariant: ["tabular-nums"] }}>
                {n}
              </Text>
              <Text className="mt-0.5 font-inter text-[12px] text-fog-600">{label}</Text>
            </View>
          ))}
        </View>

        <Card>
          <Text className="mb-3 font-inter-semibold text-[12px] tracking-widest text-fog-600">
            {lang === "tr" ? "HESAP" : "ACCOUNT"}
          </Text>
          <Text className="mb-2 font-inter-medium text-[13px] text-fog-300">{s.name}</Text>
          <View className="flex-row items-center gap-2">
            <View className="flex-1">
              <Input value={name} onChangeText={setName} autoCapitalize="words" />
            </View>
            <Pressable
              onPress={saveName}
              disabled={!name.trim() || name.trim() === account.displayName}
              className="h-[50px] items-center justify-center rounded-2xl border border-line bg-ink-800 px-4"
              style={{ opacity: !name.trim() || name.trim() === account.displayName ? 0.4 : 1 }}
            >
              <Text className="font-inter-semibold text-[14px] text-fog-100">{s.save}</Text>
            </Pressable>
          </View>

          <View className="mt-3 border-t border-line">
            <Row Icon={KeyRound} title={s.changePw} onPress={() => { tapLight(); setPwOpen((o) => !o); }} />
            {pwOpen ? (
              <View className="gap-3 pb-3">
                <Input value={cur} onChangeText={setCur} placeholder={s.current} secureTextEntry />
                <Input value={nxt} onChangeText={setNxt} placeholder={s.next} secureTextEntry />
                <Button label={s.save} onPress={savePw} disabled={!cur || !nxt} />
              </View>
            ) : null}
            {Platform.OS !== "web" && bioAvail ? (
              <View className="border-t border-line">
                <Row
                  Icon={Fingerprint}
                  title={s.bio}
                  sub={s.bioSub}
                  right={
                    <Switch
                      value={account.biometric}
                      onValueChange={toggleBio}
                      trackColor={{ true: colors.sage500, false: colors.ink700 }}
                      thumbColor={colors.fog50}
                    />
                  }
                />
              </View>
            ) : null}
          </View>

          {msg ? (
            <Text className={msg.ok ? "mt-2 font-inter text-[13px] text-sage-400" : "mt-2 font-inter text-[13px] text-clay"}>
              {msg.text}
            </Text>
          ) : null}
        </Card>

        <Card className="py-1">
          <Row Icon={Database} title={s.data} sub={s.dataSub} onPress={() => { tapLight(); setDataOpen(true); }} />
        </Card>

        <View className="flex-row gap-3 rounded-2xl border border-line px-4 py-3.5">
          <ShieldCheck size={16} color={colors.sage500} />
          <Text className="flex-1 font-inter text-[12px] leading-relaxed text-fog-500">{s.privacy}</Text>
        </View>

        <Button variant="subtle" label={s.logout} onPress={() => void signOut()} />

        <Pressable
          onPress={() =>
            confirmDestructive({
              title: s.delTitle,
              body: s.delBody,
              cancel: s.cancel,
              confirm: s.delConfirm,
              onConfirm: async () => {
                await deleteAccountAndData();
                setAccount(null);
              },
            })
          }
          className="flex-row items-center justify-center gap-2 py-3"
        >
          <Trash2 size={15} color={colors.clay} />
          <Text className="font-inter-medium text-[13px] text-clay">{s.del}</Text>
        </Pressable>
      </View>

      <DataModal
        visible={dataOpen}
        onClose={() => setDataOpen(false)}
        onReplayOnboarding={() => {
          setDataOpen(false);
          onReplayOnboarding();
        }}
      />
    </ScrollView>
  );
}
