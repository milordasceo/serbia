import { Button, Typography } from "heroui-native";
import { View } from "react-native";

import type { Source } from "@/content/guide";
import { openUrl } from "@/lib/open-url";

type Props = {
  title: string;
  sources: Source[];
};

export function SourceBlock({ title, sources }: Props) {
  return (
    <View className="gap-2">
      <Typography.Heading type="h5">{title}</Typography.Heading>
      {sources.map((source) => (
        <View key={source.url} className="gap-1">
          <Button variant="ghost" size="sm" className="self-start" onPress={() => openUrl(source.url)}>
            <Button.Label>{source.label}</Button.Label>
          </Button>
          <Typography.Paragraph type="body-xs" className="text-muted px-1">
            {source.date}
          </Typography.Paragraph>
        </View>
      ))}
    </View>
  );
}
