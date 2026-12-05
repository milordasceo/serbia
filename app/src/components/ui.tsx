import { Children, forwardRef, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text as RNText,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextProps as RNTextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { color, radius, space, type } from "@/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Tone = "default" | "muted" | "faint" | "danger" | "inverse";
type Variant = "display" | "title" | "heading" | "body" | "caption";

const toneColor: Record<Tone, string> = {
  default: color.text,
  muted: color.muted,
  faint: color.faint,
  danger: color.danger,
  inverse: color.primaryFg,
};

export function Text({
  children,
  variant = "body",
  tone = "default",
  style,
  ...rest
}: RNTextProps & { variant?: Variant; tone?: Tone }) {
  return (
    <RNText
      {...rest}
      style={[type[variant], { color: toneColor[tone] }, style]}
    >
      {children}
    </RNText>
  );
}

type BtnVariant = "primary" | "secondary" | "ghost" | "danger";

export const Button = forwardRef<View, {
  label: string;
  variant?: BtnVariant;
  size?: "md" | "sm";
  disabled?: boolean;
  onPress?: PressableProps["onPress"];
  style?: StyleProp<ViewStyle>;
} & Omit<PressableProps, "children" | "style" | "onPress">>(function Button(
  { label, variant = "primary", size = "md", disabled, onPress, style, ...rest },
  ref,
) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const padV = size === "sm" ? 8 : 14;
  const padH = size === "sm" ? 12 : 16;
  const bg =
    variant === "primary" ? color.primary :
    variant === "danger" ? "#7F1D1D" :
    variant === "secondary" ? color.card :
    "transparent";
  const borderColor = variant === "secondary" || variant === "ghost" ? color.border : "transparent";
  const labelTone: Tone = variant === "primary" ? "inverse" : variant === "danger" ? "danger" : "default";

  return (
    <AnimatedPressable
      ref={ref}
      {...rest}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.98, { damping: 18, stiffness: 280 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 18, stiffness: 280 });
      }}
      style={[
        anim,
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: variant === "ghost" || variant === "secondary" ? 1 : 0,
          borderRadius: radius.md,
          paddingVertical: padV,
          paddingHorizontal: padH,
          alignItems: "center",
          justifyContent: "center",
          opacity: disabled ? 0.4 : 1,
        },
        style,
      ]}
    >
      <Text variant={size === "sm" ? "caption" : "heading"} tone={labelTone}>
        {label}
      </Text>
    </AnimatedPressable>
  );
});

export function StageRail({
  stages,
  current,
}: {
  stages: { id: string; label: string }[];
  current: string;
}) {
  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      {stages.map((stage) => {
        const on = stage.id === current;
        return (
          <View key={stage.id} style={{ flex: 1, gap: 4 }}>
            <View
              style={{
                height: 4,
                borderRadius: radius.full,
                backgroundColor: on ? color.primary : color.border,
              }}
            />
            <Text variant="caption" tone={on ? "default" : "faint"}>
              {stage.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function Card({
  children,
  muted,
  style,
}: {
  children: ReactNode;
  muted?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        {
          backgroundColor: muted ? color.cardMuted : color.card,
          borderColor: color.border,
          borderWidth: 1,
          borderRadius: radius.lg,
          padding: space.lg,
          gap: space.sm,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={color.faint}
      {...props}
      style={[
        type.body,
        {
          color: color.text,
          backgroundColor: color.card,
          borderColor: color.border,
          borderWidth: 1,
          borderRadius: radius.md,
          paddingHorizontal: space.lg,
          paddingVertical: 14,
        },
        props.style as StyleProp<TextStyle>,
      ]}
    />
  );
}

export function Group({ title, children }: { title?: string; children: ReactNode }) {
  const items = Children.toArray(children).filter((child) => child != null && child !== false);
  if (!items.length) return null;
  return (
    <View style={{ gap: space.sm }}>
      {title ? (
        <Text variant="caption" tone="faint" style={{ paddingHorizontal: 4 }}>
          {title}
        </Text>
      ) : null}
      <View
        style={{
          backgroundColor: color.card,
          borderRadius: radius.lg,
          overflow: "hidden",
        }}
      >
        {items.map((child, index) => (
          <View key={index}>
            {index > 0 ? (
              <View
                style={{
                  height: StyleSheet.hairlineWidth,
                  backgroundColor: color.border,
                  marginLeft: 16,
                }}
              />
            ) : null}
            <View style={{ paddingHorizontal: 16, paddingVertical: 14 }}>{child}</View>
          </View>
        ))}
      </View>
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
  disabled,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: radius.full,
        borderWidth: 1,
        borderColor: active ? color.primary : color.border,
        backgroundColor: active ? color.primary : "transparent",
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <Text variant="caption" tone={active ? "inverse" : "muted"}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Segmented({
  items,
  value,
  onChange,
}: {
  items: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: color.card,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: color.border,
        padding: 4,
        gap: 4,
      }}
    >
      {items.map((item) => {
        const on = item.id === value;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            onPress={() => onChange(item.id)}
            style={{
              flex: 1,
              paddingVertical: 8,
              borderRadius: radius.sm,
              backgroundColor: on ? color.primary : "transparent",
              alignItems: "center",
            }}
          >
            <Text variant="caption" tone={on ? "inverse" : "muted"}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
