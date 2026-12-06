import { createContext, useContext, useRef, type ReactNode, type RefObject } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { BlurTargetView, BlurView } from "expo-blur";

import { color } from "@/theme";

const GlassTarget = createContext<RefObject<View | null> | null>(null);

function Wash() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: color.bg }]} />
      <View
        style={{
          position: "absolute",
          top: -80,
          right: -70,
          width: 280,
          height: 280,
          borderRadius: 140,
          backgroundColor: "rgba(31,77,58,0.20)",
        }}
      />
      <View
        style={{
          position: "absolute",
          bottom: 40,
          left: -90,
          width: 320,
          height: 320,
          borderRadius: 160,
          backgroundColor: "rgba(196,154,108,0.28)",
        }}
      />
    </View>
  );
}

export function GlassRoot({ children }: { children: ReactNode }) {
  const target = useRef<View>(null);
  return (
    <GlassTarget.Provider value={target}>
      <View style={{ flex: 1 }}>
        <BlurTargetView ref={target} pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Wash />
        </BlurTargetView>
        <View style={{ flex: 1 }}>{children}</View>
      </View>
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
        intensity={48}
        tint="light"
        blurMethod="dimezisBlurView"
        blurReductionFactor={4}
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
      intensity={48}
      tint="light"
      blurMethod="dimezisBlurView"
      blurReductionFactor={4}
      blurTarget={target ?? undefined}
      style={StyleSheet.absoluteFill}
    />
  );
}
