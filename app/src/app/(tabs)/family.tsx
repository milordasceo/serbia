import type { JSX } from "react";
import { Pressable, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Card, Text } from "@/components/ui";
import { HOUSEHOLD_CHOICES, HOUSEHOLD_LABEL } from "@/content/quest";
import type { Household } from "@/content/ids";
import { APP_NAME } from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { space } from "@/theme";

export default function FamilyTab(): JSX.Element {
  const { progress, setHousehold } = useMarathon();

  function choose(household: Household) {
    setHousehold(household);
  }

  return (
    <Screen>
      <View style={{ gap: space.sm }}>
        <Text variant="caption" tone="faint">
          {APP_NAME}
        </Text>
        <Text variant="display">Кто едет</Text>
        <Text tone="muted">{HOUSEHOLD_LABEL[progress.household]}. Список подстроится сразу.</Text>
      </View>

      {HOUSEHOLD_CHOICES.map((item) => (
        <Pressable key={item.id} accessibilityRole="button" onPress={() => choose(item.id)}>
          <Card muted={progress.household !== item.id}>
            <Text variant="title">{item.label}</Text>
            <Text tone="muted">{item.hint}</Text>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
