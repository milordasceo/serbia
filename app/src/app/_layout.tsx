import type { JSX } from "react";
import { useEffect } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { fetchUpdateIfAny } from "@/lib/apply-update";
import { MarathonProvider } from "@/lib/marathon-store";
import { NewItemsProvider } from "@/lib/new-items";
import { GlassRoot } from "@/components/glass";
import { color } from "@/theme";

export default function RootLayout(): JSX.Element {
  useEffect(() => {
    void fetchUpdateIfAny().catch(() => undefined);
    const onChange = (state: AppStateStatus) => {
      if (state === "active") void fetchUpdateIfAny().catch(() => undefined);
    };
    const sub = AppState.addEventListener("change", onChange);
    return () => sub.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: color.bg }}>
      <GlassRoot>
        <NewItemsProvider>
          <MarathonProvider>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }}>
              <Stack.Screen name="login" />
              <Stack.Screen name="onboard" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="article/[id]" />
              <Stack.Screen name="step/[id]" />
              <Stack.Screen name="more/[id]" />
              <Stack.Screen name="member/[id]" />
              <Stack.Screen name="vnzh" />
              <Stack.Screen name="profile" />
            </Stack>
            <StatusBar style="dark" />
          </MarathonProvider>
        </NewItemsProvider>
      </GlassRoot>
    </GestureHandlerRootView>
  );
}
