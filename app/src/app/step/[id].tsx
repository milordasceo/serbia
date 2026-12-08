import { useLocalSearchParams, useRouter } from "expo-router";
import type { JSX } from "react";

import { NowTask } from "@/components/NowTask";
import { Screen } from "@/components/Screen";
import { Button, Text } from "@/components/ui";
import { questById } from "@/content/quest";
import { homeFocus } from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";

export default function StepScreen(): JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const key = typeof id === "string" ? id : "";
  const found = questById(key);
  const { progress } = useMarathon();
  const viewer = progress.session ?? progress.profile;
  const { current, next } = homeFocus(viewer, progress);

  if (!found) {
    return (
      <Screen>
        <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />
        <Text variant="title">Шаг не найден</Text>
      </Screen>
    );
  }

  const nextTitle = current?.id === found.id ? (next?.title ?? null) : null;

  return (
    <Screen>
      <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />
      <NowTask step={found} nextTitle={nextTitle} />
    </Screen>
  );
}
