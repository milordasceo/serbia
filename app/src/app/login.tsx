import { Redirect, useRouter } from "expo-router";
import type { JSX } from "react";
import { Pressable, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Card, Text } from "@/components/ui";
import { HOUSEHOLD_CHOICES } from "@/content/quest";
import type { Household } from "@/content/ids";
import { APP_NAME, ROUTE_LABEL } from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { space } from "@/theme";

export default function LoginScreen(): JSX.Element {
  const router = useRouter();
  const { ready, progress, enter } = useMarathon();

  if (ready && progress.session && progress.onboarded) {
    return <Redirect href="/" />;
  }

  function choose(household: Household) {
    enter(household);
    router.replace("/");
  }

  return (
    <Screen>
      <View style={{ gap: space.sm, paddingTop: 28 }}>
        <Text variant="caption" tone="faint">
          {APP_NAME}
        </Text>
        <Text variant="display">Кто едет</Text>
        <Text tone="muted">
          {ROUTE_LABEL}. Один маршрут на любого человека. Детские шаги включаются только если едет ребёнок.
        </Text>
      </View>

      <View style={{ gap: space.md }}>
        {HOUSEHOLD_CHOICES.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={() => choose(item.id)}
          >
            <Card>
              <Text variant="title">{item.label}</Text>
              <Text tone="muted">{item.hint}</Text>
            </Card>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
