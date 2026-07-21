import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { X, CornerRightDown } from "lucide-react-native";
import { colors } from "../theme/tokens";
import { notifySuccess, tapLight } from "../lib/haptics";
import { Button, SectionHeader, TextArea } from "./ui";
import { useLang } from "../i18n";

/**
 * Dikey ok (Burns): otomatik düşünceden çekirdek inanca inen soru zinciri.
 * Her cevap bir sonraki sorunun öznesi olur. Kullanıcı "çekirdeğe ulaştım"
 * dediğinde zincir kaydedilir; son halka çekirdek inançtır.
 */
export function DeepDiveModal({
  visible,
  thoughtText,
  initialChain,
  onSave,
  onClose,
}: {
  visible: boolean;
  thoughtText: string;
  initialChain?: string[];
  onSave: (chain: string[]) => void;
  onClose: () => void;
}) {
  const [chain, setChain] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const lang = useLang();
  const L = {
    tr: {
      title: "Dikey ok",
      hint: "çekirdeğe in",
      question: "Bu doğru olsaydı, senin için ne anlama gelirdi?",
      sub: "Neden bu kadar üzücü olurdu? İlk aklına geleni yaz — mantıklı olması gerekmiyor.",
      ph: "Örn: İnsanların gözünde değersizleşirdim.",
      deeper: "Bir kat daha in",
      finish: "Çekirdeğe ulaştım — kaydet",
      note: 'Çekirdek inanç genelde "ben ...yım" ya da "insanlar ...meli" kalıbında biter. Oraya vardığını hissettiğinde dur — genelde 2-4 katman yeter.',
    },
    en: {
      title: "Downward arrow",
      hint: "dig to the core",
      question: "If that were true, what would it mean about you?",
      sub: "Why would it be so upsetting? Write the first thing that comes to mind — it doesn't have to be logical.",
      ph: "E.g., People would see me as worthless.",
      deeper: "Go one layer deeper",
      finish: "I've reached the core — save",
      note: "The core belief usually ends in an \"I am ...\" or \"people should ...\" shape. Stop when you feel you have arrived — 2-4 layers is usually enough.",
    },
  }[lang];

  useEffect(() => {
    if (visible) {
      setChain(initialChain ?? []);
      setInput("");
    }
  }, [visible, initialChain]);

  const current = chain.length > 0 ? chain[chain.length - 1] : thoughtText;

  function goDeeper() {
    if (!input.trim()) return;
    tapLight();
    setChain([...chain, input.trim()]);
    setInput("");
  }

  function finish() {
    const finalChain = input.trim() ? [...chain, input.trim()] : chain;
    if (finalChain.length === 0) return;
    notifySuccess();
    onSave(finalChain);
    onClose();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-ink-950/95">
        <View className="mx-auto w-full max-w-md flex-1 px-6 pt-16">
          <View className="mb-6 flex-row items-center justify-between">
            <SectionHeader title={L.title} hint={L.hint} />
            <Pressable
              onPress={onClose}
              hitSlop={10}
              className="-mt-3 h-9 w-9 items-center justify-center rounded-full bg-ink-800"
            >
              <X size={16} color={colors.fog500} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}
            className="flex-1"
            contentContainerClassName="pb-10"
            keyboardShouldPersistTaps="handled"
          >
            {/* Zincir — inilen katmanlar */}
            <View className="mb-5 gap-2">
              <Text className="font-inter text-[13px] leading-relaxed text-fog-500">
                “{thoughtText}”
              </Text>
              {chain.map((step, i) => (
                <View key={i} className="flex-row items-start gap-2 pl-2">
                  <CornerRightDown
                    size={14}
                    color={
                      i === chain.length - 1 ? colors.sage400 : colors.fog600
                    }
                    style={{ marginTop: 3 }}
                  />
                  <Text
                    className={
                      "flex-1 font-inter text-[14px] leading-relaxed " +
                      (i === chain.length - 1 ? "text-fog-100" : "text-fog-500")
                    }
                  >
                    {step}
                  </Text>
                </View>
              ))}
            </View>

            <View className="rounded-3xl border border-line bg-ink-850 p-5">
              <Text className="mb-1 font-inter-semibold text-[15px] leading-relaxed text-fog-100">
                {L.question}
              </Text>
              <Text className="mb-4 font-inter text-[12px] leading-relaxed text-fog-600">
                {L.sub}
              </Text>
              <TextArea
                value={input}
                onChangeText={setInput}
                autoFocus
                placeholder={L.ph}
              />
              <View className="mt-4 gap-2.5">
                <Button
                  variant="subtle"
                  label={L.deeper}
                  disabled={!input.trim()}
                  onPress={goDeeper}
                />
                <Button
                  label={L.finish}
                  disabled={chain.length === 0 && !input.trim()}
                  onPress={finish}
                />
              </View>
            </View>

            <Text className="mt-4 font-inter text-[11px] leading-relaxed text-fog-600">
              {L.note}
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
