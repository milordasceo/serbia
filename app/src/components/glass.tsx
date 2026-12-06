import { createContext, useContext, useRef, type ReactNode, type RefObject } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { BlurTargetView, BlurView } from "expo-blur";

const GlassTarget = createContext<RefObject<View | null> | null>(null);

export function GlassRoot({ children }: { children: ReactNode }) {
  const target = useRef<View>(null);
  return (
    <GlassTarget.Provider value={target}>
      <BlurTargetView ref={target} style={{ flex: 1 }}>
        {children}
      </BlurTargetView>
    </GlassTarget.Provider>
  );
}

export function Frost({
  children,
  radius,
  veil = "rgba(255,252,246,0.62)",
  style,
}: {
  children: ReactNode;
  radius: number;
  veil?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const target = useContext(GlassTarget);
  return (
    <View
      style={{
        borderRadius: radius,
        overflow: "hidden",
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: "rgba(255,255,255,0.9)",
      }}
    >
      <BlurView
        pointerEvents="none"
        intensity={52}
        tint="light"
        blurMethod="dimezisBlurView"
        blurReductionFactor={2}
        blurTarget={target ?? undefined}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: veil }]} />
      <View style={style}>{children}</View>
    </View>
  );
}

export function TabBarGlass() {
  const target = useContext(GlassTarget);
  return (
    <BlurView
      intensity={70}
      tint="light"
      blurMethod="dimezisBlurView"
      blurReductionFactor={2}
      blurTarget={target ?? undefined}
      style={StyleSheet.absoluteFill}
    />
  );
}
