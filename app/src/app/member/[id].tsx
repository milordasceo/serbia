import { useRouter } from "expo-router";
import type { JSX } from "react";

import { Screen } from "@/components/Screen";
import { Button, Text } from "@/components/ui";

export default function MemberPreview(): JSX.Element {
  const router = useRouter();
  return (
    <Screen>
      <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />
      <Text variant="title">Один маршрут на этом телефоне</Text>
      <Text tone="muted">Кто едет переключается на соседней вкладке.</Text>
    </Screen>
  );
}
