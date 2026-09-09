import { View } from "react-native";

import { Card, Text } from "@/components/ui";
import type { Article } from "@/content/guide";
import { space } from "@/theme";

export function ArticleBlocks({ article }: { article: Article }) {
  return (
    <View style={{ gap: space.md }}>
      {article.warning ? (
        <Card muted>
          <Text variant="heading">Важно</Text>
          <Text tone="muted">{article.warning}</Text>
        </Card>
      ) : null}
      {article.blocks.map((block, index) => {
        if (block.type === "p") {
          return <Text key={index}>{block.text}</Text>;
        }
        if (block.type === "steps") {
          return (
            <View key={index} style={{ gap: space.md }}>
              {block.items.map((item, step) => (
                <View key={item} style={{ flexDirection: "row", gap: space.md }}>
                  <Text variant="heading" style={{ width: 24 }}>
                    {step + 1}
                  </Text>
                  <Text style={{ flex: 1 }}>{item}</Text>
                </View>
              ))}
            </View>
          );
        }
        return (
          <View key={index} style={{ gap: space.sm }}>
            {block.items.map((item) => (
              <Text key={item}>• {item}</Text>
            ))}
          </View>
        );
      })}
    </View>
  );
}
