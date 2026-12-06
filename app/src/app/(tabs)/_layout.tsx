import { Redirect, Tabs } from "expo-router";
import type { JSX } from "react";
import { View } from "react-native";

import { useMarathon } from "@/lib/marathon-store";
import { useNewItems } from "@/lib/new-items";
import { color } from "@/theme";

export default function TabsLayout(): JSX.Element {
  const { ready, progress } = useMarathon();
  const { isNew, newList } = useNewItems();
  const backpackNew = newList.filter(isNew).length;

  if (!ready) {
    return <View style={{ flex: 1, backgroundColor: color.bg }} />;
  }
  if (!progress.session || !progress.place) {
    return <Redirect href="/login" />;
  }
  if (!progress.onboarded) {
    return <Redirect href="/onboard" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: color.bg },
        tabBarStyle: { display: "none" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Дом" }} />
      <Tabs.Screen name="path" options={{ href: null }} />
      <Tabs.Screen name="family" options={{ href: null }} />
      <Tabs.Screen
        name="backpack"
        options={{
          href: null,
          tabBarBadge: backpackNew || undefined,
        }}
      />
      <Tabs.Screen name="guide" options={{ href: null }} />
      <Tabs.Screen name="country" options={{ href: null }} />
      <Tabs.Screen name="search" options={{ href: null }} />
    </Tabs>
  );
}
