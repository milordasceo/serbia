import { Link } from "expo-router";
import { Pressable, View } from "react-native";

import { Button, Card, Text } from "@/components/ui";
import { type Quest } from "@/content/quest";
import { depsMet, questStatus } from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { space } from "@/theme";

type Props = {
  step: Quest;
};

export function StepCard({ step }: Props) {
  const { progress } = useMarathon();
  const done = questStatus(progress, step.id) === "done";
  const ready = depsMet(step, progress);

  return (
    <View style={{ gap: space.sm }}>
      <Link href={`/step/${step.id}`} asChild>
        <Pressable accessibilityRole="link">
          <Card muted={done}>
            <Text variant="heading">{step.title}</Text>
            <Text variant="caption" tone="muted">
              {step.whyShort ?? step.why}
            </Text>
          </Card>
        </Pressable>
      </Link>
      <Link href={`/step/${step.id}`} asChild>
        <Button
          label={done ? "Сделано" : "Сделать"}
          variant={done ? "ghost" : "primary"}
          size="sm"
          disabled={done || !ready}
        />
      </Link>
    </View>
  );
}
