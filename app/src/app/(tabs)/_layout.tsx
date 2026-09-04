import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useThemeColor } from "heroui-native";
import type { ComponentProps, JSX } from "react";
import type { ColorValue } from "react-native";

import { COUNTRY_ARTICLES } from "@/content/country";
import { ARTICLES } from "@/content/guide";
import { useNewItems } from "@/lib/new-items";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

function TabIcon({ name, color }: { name: IoniconName; color: ColorValue }): JSX.Element {
  return <Ionicons name={name} size={22} color={color} />;
}

export default function TabsLayout(): JSX.Element {
  const accent = useThemeColor("accent");
  const muted = useThemeColor("muted");
  const background = useThemeColor("background");
  const border = useThemeColor("border");
  const { isNew } = useNewItems();
  const guideNew = ARTICLES.filter(isNew).length;
  const countryNew = COUNTRY_ARTICLES.filter(isNew).length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: accent,
        tabBarInactiveTintColor: muted,
        tabBarStyle: {
          backgroundColor: background,
          borderTopColor: border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Главное",
          tabBarIcon: ({ color }) => <TabIcon name="home-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="guide"
        options={{
          title: "Гайд",
          tabBarBadge: guideNew || undefined,
          tabBarBadgeStyle: { backgroundColor: accent, fontSize: 10 },
          tabBarIcon: ({ color }) => <TabIcon name="book-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="country"
        options={{
          title: "Страна",
          tabBarBadge: countryNew || undefined,
          tabBarBadgeStyle: { backgroundColor: accent, fontSize: 10 },
          tabBarIcon: ({ color }) => <TabIcon name="earth-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: "Поиск",
          tabBarIcon: ({ color }) => <TabIcon name="search-outline" color={color} />,
        }}
      />
    </Tabs>
  );
}
