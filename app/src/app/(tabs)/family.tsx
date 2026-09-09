import { useRouter } from "expo-router";
import type { JSX } from "react";
import { Pressable, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Card, Text } from "@/components/ui";
import { APP_NAME, familyBlocker, familyStatus } from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { space } from "@/theme";

export default function FamilyTab(): JSX.Element {
  const router = useRouter();
  const { progress } = useMarathon();
  const rows = familyStatus(progress);
  const blocker = familyBlocker(progress);

  return (
    <Screen>
      <View style={{ gap: space.sm }}>
        <Text variant="caption" tone="faint">
          {APP_NAME}
        </Text>
        <Text variant="display">Семья</Text>
        <Text tone="muted">Кто едет с вами и где они сейчас.</Text>
      </View>

      {blocker ? <Text tone="danger">{blocker}</Text> : null}

      {rows.length === 0 ? (
        <Card muted>
          <Text>Пока никого нет.</Text>
          <Text tone="muted">Позже можно пригласить.</Text>
        </Card>
      ) : (
        rows.map((row) => (
          <Pressable
            key={row.id}
            accessibilityRole="button"
            onPress={() => router.push(`/member/${row.id}`)}
          >
            <Card muted={!row.you}>
              <Text variant="title">
                {row.label}
                {row.you ? " · вы" : ""}
              </Text>
              <Text tone="muted">
                {row.stageLabel}
                {row.nextStep ? ` · ${row.nextStep.title}` : ""}
              </Text>
            </Card>
          </Pressable>
        ))
      )}
    </Screen>
  );
}
