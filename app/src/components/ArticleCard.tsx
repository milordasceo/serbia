import { Link } from "expo-router";
import { Pressable, View } from "react-native";

import { Card, Text } from "@/components/ui";
import { PHASES, type Article } from "@/content/guide";
import { useNewItems } from "@/lib/new-items";
import { color, radius, space } from "@/theme";

type Props = {
  article: Article;
};

export function ArticleCard({ article }: Props) {
  const phase = PHASES.find((item) => item.id === article.phase);
  const { isNew } = useNewItems();
  const fresh = isNew(article);

  return (
    <Link href={`/article/${article.id}`} asChild>
      <Pressable accessibilityRole="link">
        <Card>
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space.md }}>
            <Text variant="caption" tone="muted">
              {article.kicker ?? phase?.label}
            </Text>
            {fresh ? (
              <View
                style={{
                  backgroundColor: color.primary,
                  borderRadius: radius.full,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                }}
              >
                <Text variant="caption" tone="inverse">
                  Новое
                </Text>
              </View>
            ) : (
              <Text variant="caption" tone="faint">
                {article.updated}
              </Text>
            )}
          </View>
          <Text variant="heading">{article.title}</Text>
          <Text variant="caption" tone="muted">
            {article.teaser}
          </Text>
        </Card>
      </Pressable>
    </Link>
  );
}
