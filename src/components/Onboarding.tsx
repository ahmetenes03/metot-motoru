import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import {
  SafeAreaView,
} from "react-native-safe-area-context";
import { cardEnter } from "../lib/motion";
import { ShieldCheck, NotebookPen, BatteryLow, Info } from "lucide-react-native";
import { colors } from "../theme/tokens";
import { tapLight, tapMedium } from "../lib/haptics";
import { Button } from "./ui";
import { BrandMark } from "./BrandMark";
import { cx } from "../lib/utils";

type Slide = {
  Icon: typeof ShieldCheck;
  title: string;
  body: string;
};

const SLIDES: Slide[] = [
  {
    Icon: NotebookPen,
    title: "Bu bir “iyi hisset” uygulaması değil.",
    body: "Motivasyon sözü, konfeti, sahte neşe yok. Bilimsel temelli (BDT) çalışma araçları var — üzerinde yazman, kayıt tutman, yüzleşmen için. Seni izlemeye değil, çalışmaya davet eder.",
  },
  {
    Icon: ShieldCheck,
    title: "Verin senin. Sadece senin.",
    body: "Her şey bu cihazda kalır. Hesap yok, sunucu yok, takip yok. En mahrem kaydın bile telefonundan çıkmaz. Yedeği ne zaman, nereye alacağına yalnızca sen karar verirsin.",
  },
  {
    Icon: BatteryLow,
    title: "Kötü günlerde de buradayım.",
    body: "Enerjin sıfırsa formu %10’a indir. “Yarım yaptım” bir başarıdır, suçluluk değil. Bu araç sana neşe pompalamaz — kanıt biriktirir; beynin ürettiği illüzyonların ne kadar güvenilmez olduğunu senin verinle gösterir.",
  },
  {
    Icon: Info,
    title: "Bir şeyi netleştirelim.",
    body: "Bu araç bir terapistin ya da tıbbi tedavinin yerine geçmez. Zor bir dönemdeysen bir uzmana başvurmanı öneririm. Acil bir durumda 112’yi ara. Burada tuttuğun her şey, o desteğin yanında bir çalışma defteridir.",
  },
];

export function Onboarding({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const slide = SLIDES[i];
  const last = i === SLIDES.length - 1;

  function next() {
    if (last) {
      tapMedium();
      onDone();
    } else {
      tapLight();
      setI(i + 1);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-ink-900" edges={["top", "bottom"]}>
      <View className="mx-auto w-full max-w-md flex-1 justify-between px-7 pb-8 pt-6">
        {/* Üst: marka + atla */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <BrandMark size={18} />
            <Text className="font-inter-semibold text-[13px] text-fog-300">
              Metot Motoru
            </Text>
          </View>
          {!last ? (
            <Pressable onPress={onDone} hitSlop={10}>
              <Text className="font-inter text-[13px] text-fog-600">geç</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Orta: içerik (slayt değişince yumuşak giriş) */}
        <Animated.View key={i} entering={cardEnter(0)} style={{ flex: 1 }}>
          <View className="flex-1 justify-center gap-6 py-8">
          <View className="h-14 w-14 items-center justify-center rounded-2xl border border-line bg-ink-850">
            <slide.Icon size={26} color={colors.sage400} strokeWidth={1.8} />
          </View>
          <Text className="font-inter-bold text-[26px] leading-tight tracking-tight text-fog-50">
            {slide.title}
          </Text>
          <Text className="font-inter text-[15px] leading-relaxed text-fog-300">
            {slide.body}
          </Text>
          </View>
        </Animated.View>

        {/* Alt: göstergeler + buton */}
        <View className="gap-6">
          <View className="flex-row justify-center gap-2">
            {SLIDES.map((_, idx) => (
              <View
                key={idx}
                className={cx(
                  "h-1.5 rounded-full",
                  idx === i ? "w-7 bg-sage-500" : "w-1.5 bg-ink-700"
                )}
              />
            ))}
          </View>
          <Button label={last ? "Anladım — başla" : "İleri"} onPress={next} />
        </View>
      </View>
    </SafeAreaView>
  );
}
