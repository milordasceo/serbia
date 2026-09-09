import { View } from "react-native";

import { Button, Text } from "@/components/ui";
import type { Source } from "@/content/guide";
import { openUrl } from "@/lib/open-url";
import { space } from "@/theme";

type Props = {
  title: string;
  sources: Source[];
};

export function SourceBlock({ title, sources }: Props) {
  return (
    <View style={{ gap: space.sm }}>
      <Text variant="heading">{title}</Text>
      {sources.map((source) => (
        <View key={source.url} style={{ gap: 2 }}>
          <Button
            label={source.label}
            variant="ghost"
            size="sm"
            onPress={() => openUrl(source.url)}
            style={{ alignSelf: "flex-start" }}
          />
          <Text variant="caption" tone="faint">
            {source.date}
          </Text>
        </View>
      ))}
    </View>
  );
}
