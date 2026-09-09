import type { JSX } from "react";
import { useEffect, useRef, useState } from "react";
import { Appearance, AppState, type AppStateStatus } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { BootScreen } from "@/components/BootScreen";
import { pickFact } from "@/content/facts";
import { applyUpdateIfAny, fetchUpdateIfAny } from "@/lib/apply-update";
import { MarathonProvider } from "@/lib/marathon-store";
import { NewItemsProvider } from "@/lib/new-items";
import { color } from "@/theme";

Appearance.setColorScheme("dark");

export default function RootLayout(): JSX.Element {
  const [booting, setBooting] = useState(true);
  const [checking, setChecking] = useState(true);
  const [fact] = useState(() => pickFact());
  const bootingRef = useRef(true);

  useEffect(() => {
    Appearance.setColorScheme("dark");
    let alive = true;
    const failSafe = setTimeout(() => {
      if (alive) setChecking(false);
    }, 12000);
    void (async () => {
      try {
        await fetchUpdateIfAny();
      } catch {
        // сеть не должна оставлять человека без кнопки
      }
      if (alive) setChecking(false);
    })();
    const onChange = (state: AppStateStatus) => {
      if (state === "active" && !bootingRef.current) void applyUpdateIfAny();
    };
    const sub = AppState.addEventListener("change", onChange);
    return () => {
      alive = false;
      clearTimeout(failSafe);
      sub.remove();
    };
  }, []);

  function onContinue() {
    bootingRef.current = false;
    setBooting(false);
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: color.bg }}>
      <NewItemsProvider>
        <MarathonProvider>
          {booting ? (
            <BootScreen fact={fact} checking={checking} onContinue={onContinue} />
          ) : (
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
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
          )}
          <StatusBar style="light" />
        </MarathonProvider>
      </NewItemsProvider>
    </GestureHandlerRootView>
  );
}
