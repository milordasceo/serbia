import { Ionicons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import type { ComponentProps, JSX } from "react";
import { StyleSheet, View, type ColorValue } from "react-native";

import { TabBarGlass } from "@/components/glass";
import { useMarathon } from "@/lib/marathon-store";
import { useNewItems } from "@/lib/new-items";
import { color } from "@/theme";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

function TabIcon({ name, color: tint }: { name: IoniconName; color: ColorValue }): JSX.Element {
  return <Ionicons name={name} size={22} color={tint} />;
}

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
        tabBarActiveTintColor: color.text,
        tabBarInactiveTintColor: color.faint,
        sceneStyle: { backgroundColor: "transparent" },
        tabBarBackground: () => <TabBarGlass />,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: "transparent",
          borderTopColor: "rgba(255,255,255,0.7)",
          borderTopWidth: StyleSheet.hairlineWidth,
          elevation: 0,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Дом",
          tabBarIcon: ({ color: tint }) => <TabIcon name="home-outline" color={tint} />,
        }}
      />
      <Tabs.Screen
        name="path"
        options={{
          title: "Маршрут",
          tabBarIcon: ({ color: tint }) => <TabIcon name="map-outline" color={tint} />,
        }}
      />
      <Tabs.Screen
        name="family"
        options={{
          title: "Кто едет",
          tabBarIcon: ({ color: tint }) => <TabIcon name="people-outline" color={tint} />,
        }}
      />
      <Tabs.Screen
        name="backpack"
        options={{
          title: "Справка",
          tabBarBadge: backpackNew || undefined,
          tabBarBadgeStyle: { backgroundColor: color.text, color: color.primaryFg, fontSize: 10 },
          tabBarIcon: ({ color: tint }) => <TabIcon name="briefcase-outline" color={tint} />,
        }}
      />
      <Tabs.Screen name="guide" options={{ href: null }} />
      <Tabs.Screen name="country" options={{ href: null }} />
      <Tabs.Screen name="search" options={{ href: null }} />
    </Tabs>
  );
}
