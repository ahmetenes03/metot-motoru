import { useRef, type ReactNode } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  PanResponder,
  type TextInputProps,
} from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { cx } from "../lib/utils";
import { colors } from "../theme/tokens";
import { tapLight } from "../lib/haptics";

const ACCENTS = {
  sage: colors.sage400,
  clay: colors.clay,
  amber: colors.amber,
} as const;

type Accent = keyof typeof ACCENTS;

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
  const box = {
    primary: "bg-sage-500 active:bg-sage-600",
    subtle: "bg-ink-800 border border-line active:bg-ink-700",
    ghost: "active:bg-ink-800",
  }[variant];
  const text = {
    primary: "text-ink-950 font-inter-semibold",
    subtle: "text-fog-100 font-inter-medium",
    ghost: "text-fog-300 font-inter-medium",
  }[variant];
  return (
    <Pressable
      onPress={() => {
        tapLight();
        onPress?.();
      }}
      disabled={disabled}
      className={cx(
        "h-[52px] items-center justify-center rounded-2xl px-5",
        box,
        disabled && "opacity-40",
        className
      )}
    >
      <Text className={cx("text-[15px]", text)}>{label}</Text>
    </Pressable>
  );
}

/* ---------- Card ---------- */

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
        "rounded-3xl border border-line bg-ink-850 p-5",
        className
      )}
    >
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
  return (
    <View className="mb-3 flex-row items-baseline gap-2.5">
      {index ? (
        <Text className="font-inter-semibold text-[11px] tracking-widest text-sage-500">
          {index}
        </Text>
      ) : null}
      <Text className="font-inter-semibold text-[13px] uppercase tracking-widest text-fog-500">
        {title}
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
  const widthRef = useRef(0);
  const lastRef = useRef(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const color = ACCENTS[accent];

  const setFromX = (locationX: number) => {
    const w = widthRef.current;
    if (w <= 0) return;
    const pct = Math.max(0, Math.min(100, Math.round((locationX / w) * 20) * 5));
    if (pct !== lastRef.current) {
      lastRef.current = pct;
      tapLight();
      onChangeRef.current(pct);
    }
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => setFromX(e.nativeEvent.locationX),
      onPanResponderMove: (e) => setFromX(e.nativeEvent.locationX),
    })
  ).current;

  return (
    <View className="flex-row items-center gap-4">
      <View
        className="h-11 flex-1 justify-center"
        onLayout={(e) => (widthRef.current = e.nativeEvent.layout.width)}
        {...responder.panHandlers}
      >
        <View className="h-2 overflow-hidden rounded-full bg-ink-700">
          <View
            className="h-full rounded-full"
            style={{ width: `${value}%`, backgroundColor: color }}
          />
        </View>
        <View
          className="absolute h-6 w-6 rounded-full border-[3px] border-ink-900"
          style={{ left: `${value}%`, marginLeft: -12, backgroundColor: color }}
        />
      </View>
      <Text
        className="w-12 text-right font-inter-semibold text-sm"
        style={{ color, fontVariant: ["tabular-nums"] }}
      >
        {value}%
      </Text>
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
