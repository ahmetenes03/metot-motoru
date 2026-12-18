import { useRef, useState, type ReactNode } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  PanResponder,
  type TextInputProps,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Path } from "react-native-svg";
import { HelpCircle } from "lucide-react-native";
import { cx, localeUpper, pct } from "../lib/utils";
import { useLang } from "../i18n";
import { colors } from "../theme/tokens";
import { tapLight } from "../lib/haptics";

const ACCENTS = {
  sage: colors.sage400,
  clay: colors.clay,
  amber: colors.amber,
} as const;

// Kaydırıcı/dolgu gradyanları — koyudan açığa, soldan sağa
const GRADS: Record<Accent, readonly [string, string]> = {
  sage: ["#4a7d72", "#6fb3a2"],
  clay: ["#9f5546", "#cb7b69"],
  amber: ["#b3873a", "#e2b45e"],
};

type Accent = keyof typeof ACCENTS;

const PRESS_SPRING = { damping: 22, stiffness: 380, mass: 0.7 } as const;

/* ---------- PressableScale: basınca yaylanan dokunuş ---------- */

export function PressableScale({
  children,
  onPress,
  disabled,
  className,
  hitSlop,
  haptic = true,
}: {
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  className?: string;
  hitSlop?: number;
  haptic?: boolean;
}) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  return (
    <Pressable
      onPress={() => {
        if (haptic) tapLight();
        onPress?.();
      }}
      onPressIn={() => {
        scale.value = withSpring(0.965, PRESS_SPRING);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, PRESS_SPRING);
      }}
      disabled={disabled}
      hitSlop={hitSlop}
      className={className}
    >
      <Animated.View style={aStyle}>{children}</Animated.View>
    </Pressable>
  );
}

/* ---------- Button ---------- */

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
  className,
}: {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "subtle" | "ghost";
  disabled?: boolean;
  className?: string;
}) {
  // Disabled primary is drawn as a solid neutral surface, not a 40%-opacity
  // gradient: translucency let the content behind sticky bars bleed through.
  const inner =
    variant === "primary" && disabled ? (
      <View
        className="items-center justify-center rounded-2xl border border-line bg-ink-800 px-5"
        style={{ height: 52 }}
      >
        <Text className="font-inter-semibold text-[15px] text-fog-600">{label}</Text>
      </View>
    ) : variant === "primary" ? (
      <LinearGradient
        colors={["#6fb3a2", "#4f8578"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{
          height: 52,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 20,
        }}
      >
        <Text className="font-inter-semibold text-[15px] text-ink-950">
          {label}
        </Text>
      </LinearGradient>
    ) : (
      <View
        className={cx(
          "h-[52px] items-center justify-center rounded-2xl px-5",
          variant === "subtle" && "border border-line bg-ink-800"
        )}
      >
        <Text
          className={cx(
            "text-[15px]",
            variant === "subtle"
              ? "font-inter-medium text-fog-100"
              : "font-inter-medium text-fog-300"
          )}
        >
          {label}
        </Text>
      </View>
    );

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      className={cx(disabled && variant !== "primary" && "opacity-40", className)}
    >
      {inner}
    </PressableScale>
  );
}

/* ---------- Card: ışık kenarı (üstten vuran ışık) ---------- */

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <View
      className={cx(
        "relative overflow-hidden rounded-3xl border border-line bg-ink-850 p-5",
        className
      )}
    >
      <View
        pointerEvents="none"
        className="absolute left-4 right-4 top-0 h-px bg-fog-100/10"
      />
      {children}
    </View>
  );
}

/* ---------- Editoryal bölüm başlığı: "01 — OLAY" ---------- */

export function SectionHeader({
  index,
  title,
  hint,
}: {
  index?: string;
  title: string;
  hint?: string;
}) {
  const lang = useLang();
  return (
    <View className="mb-3 flex-row items-baseline gap-2.5">
      {index ? (
        <Text className="font-inter-semibold text-[11px] tracking-widest text-sage-500">
          {index}
        </Text>
      ) : null}
      <Text className="font-inter-semibold text-[13px] tracking-widest text-fog-500">
        {localeUpper(title, lang)}
      </Text>
      {hint ? (
        <Text className="ml-auto font-inter text-[11px] text-fog-600">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

/* ---------- Field ---------- */

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <View>
      <View className="mb-2 flex-row items-baseline justify-between">
        <Text className="font-inter-medium text-sm text-fog-300">{label}</Text>
        {hint ? (
          <Text className="font-inter text-xs text-fog-600">{hint}</Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/* ---------- TextArea ---------- */

export function TextArea(props: TextInputProps) {
  return (
    <TextInput
      multiline
      textAlignVertical="top"
      placeholderTextColor={colors.fog600}
      selectionColor={colors.sage500}
      {...props}
      className={cx(
        "min-h-[68px] rounded-2xl border border-line bg-ink-900 px-4 py-3.5 font-inter text-[15px] leading-relaxed text-fog-100",
        props.className
      )}
    />
  );
}

/* ---------- Pill ---------- */

export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "sage" | "clay" | "amber";
}) {
  const box = {
    neutral: "border-line bg-ink-800",
    sage: "border-sage-600/40 bg-sage-500/10",
    clay: "border-clay/30 bg-clay/10",
    amber: "border-amber/30 bg-amber/10",
  }[tone];
  const text = {
    neutral: "text-fog-500",
    sage: "text-sage-400",
    clay: "text-fog-300",
    amber: "text-amber",
  }[tone];
  return (
    <View className={cx("rounded-full border px-2.5 py-1", box)}>
      <Text className={cx("font-inter-medium text-[11px]", text)}>
        {children}
      </Text>
    </View>
  );
}

/* ---------- Slider ---------- */

export function Slider({
  value,
  onChange,
  accent = "sage",
}: {
  value: number;
  onChange: (v: number) => void;
  accent?: Accent;
}) {
  const lang = useLang();
  const widthRef = useRef(0);
  const lastRef = useRef(value);
  // Keep in sync with external changes (form reset, prefill).
  lastRef.current = value;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const color = ACCENTS[accent];

  // force: a touch always commits the value, even when it equals the
  // displayed default — otherwise "unchanged" ratings were never saved.
  const setFromX = (locationX: number, force = false) => {
    const w = widthRef.current;
    if (w <= 0) return;
    const pct = Math.max(0, Math.min(100, Math.round((locationX / w) * 20) * 5));
    if (force || pct !== lastRef.current) {
      if (pct !== lastRef.current) tapLight();
      lastRef.current = pct;
      onChangeRef.current(pct);
    }
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => setFromX(e.nativeEvent.locationX, true),
      onPanResponderMove: (e) => setFromX(e.nativeEvent.locationX),
      // Don't let the parent ScrollView steal a horizontal drag.
      onPanResponderTerminationRequest: () => false,
    })
  ).current;

  return (
    <View className="flex-row items-center gap-4">
      <View
        className="h-11 flex-1 justify-center"
        onLayout={(e) => (widthRef.current = e.nativeEvent.layout.width)}
        {...responder.panHandlers}
      >
        <View pointerEvents="none" className="h-2 overflow-hidden rounded-full bg-ink-700">
          <LinearGradient
            colors={GRADS[accent]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={{ width: `${value}%`, height: "100%", borderRadius: 999 }}
          />
        </View>
        <View
          pointerEvents="none"
          className="absolute h-6 w-6 items-center justify-center rounded-full border-ink-900"
          style={{ left: `${value}%`, marginLeft: -12, backgroundColor: color, borderWidth: 3 }}
        >
          <View className="h-1.5 w-1.5 rounded-full bg-ink-950/60" />
        </View>
      </View>
      <Text
        className="w-12 text-right font-inter-semibold text-sm"
        style={{ color, fontVariant: ["tabular-nums"] }}
      >
        {pct(value, lang)}
      </Text>
    </View>
  );
}

/* ---------- Dairesel gösterge ---------- */

export function Ring({
  value,
  max,
  size = 84,
  accent = "sage",
  label,
}: {
  value: number;
  max: number;
  size?: number;
  accent?: Accent;
  label?: string;
}) {
  const strokeW = 7;
  const r = (size - strokeW) / 2 - 2;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Svg
        width={size}
        height={size}
        style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}
      >
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.ink700}
          strokeWidth={strokeW}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={ACCENTS[accent]}
          strokeWidth={strokeW}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c}`}
          strokeDashoffset={c * (1 - frac)}
        />
      </Svg>
      <Text
        className="font-display text-[22px] text-fog-50"
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {value}
      </Text>
      {label ? (
        <Text className="font-inter text-[9px] text-fog-600">{label}</Text>
      ) : null}
    </View>
  );
}

/* ---------- Nasıl çalışır? (katlanır rehber) ---------- */

export function HintCard({ steps }: { steps: string[] }) {
  const [open, setOpen] = useState(false);
  const lang = useLang();
  const L = {
    tr: { title: "Nasıl çalışır?", show: "göster", hide: "kapat" },
    en: { title: "How does this work?", show: "show", hide: "hide" },
  }[lang];
  return (
    <View className="overflow-hidden rounded-2xl border border-line bg-ink-850/60">
      <Pressable
        onPress={() => {
          tapLight();
          setOpen((v) => !v);
        }}
        className="flex-row items-center justify-between px-4 py-3"
      >
        <View className="flex-row items-center gap-2">
          <HelpCircle size={14} color={colors.fog600} />
          <Text className="font-inter-medium text-[12px] text-fog-500">
            {L.title}
          </Text>
        </View>
        <Text className="font-inter text-[12px] text-fog-600">
          {open ? L.hide : L.show}
        </Text>
      </Pressable>
      {open ? (
        <View className="gap-2 border-t border-line px-4 py-3.5">
          {steps.map((s, i) => (
            <View key={i} className="flex-row gap-2.5">
              <Text
                className="font-inter-semibold text-[12px] text-sage-500"
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {i + 1}
              </Text>
              <Text className="flex-1 font-inter text-[12px] leading-relaxed text-fog-300">
                {s}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/* ---------- Boş durum ---------- */

export function EmptyState({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <View className="flex-1 items-center justify-center gap-2 px-10">
      {/* Sakin geometri: kesikli çember içinde yükselen çizgi + kanıt noktası */}
      <Svg width={104} height={104} viewBox="0 0 104 104" style={{ marginBottom: 10 }}>
        <Circle
          cx={52}
          cy={52}
          r={44}
          fill="none"
          stroke={colors.ink600}
          strokeWidth={1.5}
          strokeDasharray="3 7"
          strokeLinecap="round"
        />
        <Path
          d="M 30 66 L 46 52 L 58 58 L 72 40"
          fill="none"
          stroke={colors.sage600}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx={72} cy={40} r={5} fill={colors.amber} />
      </Svg>
      <Text className="font-inter-medium text-[15px] text-fog-300">
        {title}
      </Text>
      <Text className="text-center font-inter text-[13px] leading-relaxed text-fog-600">
        {body}
      </Text>
    </View>
  );
}
