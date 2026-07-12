import { useRef, type ReactNode } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  PanResponder,
  type TextInputProps,
} from "react-native";
import { cx } from "../lib/utils";

const ACCENTS = {
  sage: "#5e9c8f",
  clay: "#c06f5e",
  amber: "#d9a94e",
} as const;

type Accent = keyof typeof ACCENTS;

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
  className,
}: {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "subtle";
  disabled?: boolean;
  className?: string;
}) {
  const styles =
    variant === "primary"
      ? "bg-sage-500 active:bg-sage-600"
      : "bg-ink-800 border border-line active:bg-ink-700";
  const text = variant === "primary" ? "text-ink-950 font-semibold" : "text-fog-100 font-medium";
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={cx(
        "rounded-xl px-4 py-3.5 items-center justify-center",
        styles,
        disabled && "opacity-40",
        className
      )}
    >
      <Text className={cx("text-[15px]", text)}>{label}</Text>
    </Pressable>
  );
}

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <View className={cx("rounded-2xl border border-line bg-ink-850 p-5", className)}>
      {children}
    </View>
  );
}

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
        <Text className="text-sm font-medium text-fog-300">{label}</Text>
        {hint ? <Text className="text-xs text-fog-600">{hint}</Text> : null}
      </View>
      {children}
    </View>
  );
}

export function TextArea(props: TextInputProps) {
  return (
    <TextInput
      multiline
      textAlignVertical="top"
      placeholderTextColor="#6b7688"
      {...props}
      className={cx(
        "min-h-[64px] rounded-xl border border-line bg-ink-900 px-4 py-3 text-[15px] leading-relaxed text-fog-100",
        props.className
      )}
    />
  );
}

export function Pill({ children }: { children: ReactNode }) {
  return (
    <View className="rounded-full border border-line bg-ink-800 px-2.5 py-0.5">
      <Text className="text-xs text-fog-500">{children}</Text>
    </View>
  );
}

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
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const color = ACCENTS[accent];

  const setFromX = (locationX: number) => {
    const w = widthRef.current;
    if (w <= 0) return;
    const pct = Math.max(0, Math.min(100, Math.round((locationX / w) * 20) * 5));
    onChangeRef.current(pct);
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
        className="h-8 flex-1 justify-center"
        onLayout={(e) => (widthRef.current = e.nativeEvent.layout.width)}
        {...responder.panHandlers}
      >
        <View className="h-1.5 rounded-full bg-ink-700 overflow-hidden">
          <View
            className="h-full rounded-full"
            style={{ width: `${value}%`, backgroundColor: color }}
          />
        </View>
        <View
          className="absolute h-5 w-5 rounded-full border-2 border-ink-900"
          style={{
            left: `${value}%`,
            marginLeft: -10,
            backgroundColor: color,
          }}
        />
      </View>
      <Text
        className="w-11 text-right text-sm font-medium"
        style={{ color }}
      >
        {value}%
      </Text>
    </View>
  );
}
