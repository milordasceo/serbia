import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSegments } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { space } from "@/theme";

type Props = {
  children: ReactNode;
  scroll?: boolean;
};

export function Screen({ children, scroll = true }: Props) {
  const inTabs = useSegments()[0] === "(tabs)";
  const insets = useSafeAreaInsets();
  const dock = inTabs ? insets.bottom + 64 : 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "transparent" }} edges={["top"]}>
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
