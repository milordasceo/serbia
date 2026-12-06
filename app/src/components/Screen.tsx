import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { useSegments } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { color, space } from "@/theme";

type Props = {
  children: ReactNode;
  scroll?: boolean;
};

function Wash() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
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

export function Screen({ children, scroll = true }: Props) {
  const inTabs = useSegments()[0] === "(tabs)";
  const insets = useSafeAreaInsets();
  const dock = inTabs ? insets.bottom + 64 : 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={["top"]}>
      <Wash />
      <View style={{ flex: 1, paddingBottom: scroll ? 0 : dock }}>
        {scroll ? (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{
                paddingHorizontal: 20,
                paddingBottom: dock + 40,
                paddingTop: 8,
                gap: space.xl,
              }}
              keyboardShouldPersistTaps="handled"
            >
              <View style={{ gap: space.xl }}>{children}</View>
            </ScrollView>
          </KeyboardAvoidingView>
        ) : (
          children
        )}
      </View>
    </SafeAreaView>
  );
}
