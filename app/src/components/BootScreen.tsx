import { View } from "react-native";

import { Button, Text } from "@/components/ui";
import { APP_NAME } from "@/lib/marathon";
import { color, space } from "@/theme";

export function BootScreen({
  fact,
  checking,
  onContinue,
}: {
  fact: string;
  checking: boolean;
  onContinue: () => void;
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: color.bg,
        paddingHorizontal: 28,
        paddingVertical: 48,
        justifyContent: "center",
        gap: space.xl,
      }}
    >
      <Text variant="caption" tone="faint">
        {APP_NAME}
      </Text>
      <Text variant="title">{fact}</Text>
      <Text variant="caption" tone="faint">
        {checking ? "Проверяем обновление…" : "Когда дочитаете — продолжайте."}
      </Text>
      <Button label="Продолжить" disabled={checking} onPress={onContinue} />
    </View>
  );
}
