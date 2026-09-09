import { useLocalSearchParams, useRouter } from "expo-router";
import type { JSX } from "react";

import { Screen } from "@/components/Screen";
import { Button, Card, Text } from "@/components/ui";
import { PEOPLE, STAGES } from "@/content/quest";
import type { ViewerId } from "@/content/ids";
import { VIEWERS } from "@/content/ids";
import { homeFocus, roleDone } from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { space } from "@/theme";

export default function MemberPreview(): JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { progress } = useMarathon();
  const key = typeof id === "string" && VIEWERS.includes(id as ViewerId) ? (id as ViewerId) : null;
  const person = PEOPLE.find((item) => item.id === key);
  const { current } = key ? homeFocus(key, progress) : { current: null };
  const stats = key ? roleDone(progress, key) : { done: 0, total: 0 };
  const you = progress.session === key;

  return (
    <Screen>
      <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />
      <Text variant="display">{person?.label ?? "Человек"}</Text>
      {you ? <Text tone="muted">Это вы</Text> : null}
      <Card>
        <Text variant="caption" tone="faint">
          {STAGES.find((item) => item.id === current?.phase)?.label ?? "—"}
        </Text>
        <Text variant="title">{current?.title ?? "Шага нет"}</Text>
        <Text tone="muted">
          {stats.done} из {stats.total} закрыто
        </Text>
      </Card>
      <Text variant="caption" tone="muted" style={{ marginTop: space.md }}>
        Статус. Отметить шаг может только этот человек со своего входа.
      </Text>
    </Screen>
  );
}
