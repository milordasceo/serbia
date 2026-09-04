import type { JSX } from "react";
import { useEffect } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { HeroUINativeProvider } from "heroui-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Uniwind } from "uniwind";

import { applyUpdateIfAny } from "@/lib/apply-update";
import { NewItemsProvider } from "@/lib/new-items";

import "../global.css";

export default function RootLayout(): JSX.Element {
  useEffect(() => {
    Uniwind.setTheme("dark");
    void applyUpdateIfAny();
    const onChange = (state: AppStateStatus) => {
      if (state === "active") void applyUpdateIfAny();
    };
    const sub = AppState.addEventListener("change", onChange);
    return () => sub.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <HeroUINativeProvider>
        <NewItemsProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="article/[id]" />
          </Stack>
          <StatusBar style="light" />
        </NewItemsProvider>
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  );
}
