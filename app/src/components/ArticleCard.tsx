import { Card, Typography } from "heroui-native";
import { Link } from "expo-router";
import { Pressable, View } from "react-native";

import { PHASES, type Article } from "@/content/guide";
import { useNewItems } from "@/lib/new-items";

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
        <Card variant="secondary" className="p-4">
          <Card.Body className="gap-2">
            <View className="flex-row items-center justify-between gap-3">
              <Typography.Paragraph type="body-xs" className="text-muted">
                {article.kicker ?? phase?.label}
              </Typography.Paragraph>
              {fresh ? (
                <View className="rounded-full bg-accent px-2 py-0.5">
                  <Typography.Paragraph type="body-xs" className="text-accent-foreground">
                    Новое
                  </Typography.Paragraph>
                </View>
              ) : (
                <Typography.Paragraph type="body-xs" className="text-muted">
                  {article.updated}
                </Typography.Paragraph>
              )}
            </View>
            <Card.Title>{article.title}</Card.Title>
            <Card.Description>{article.teaser}</Card.Description>
          </Card.Body>
        </Card>
      </Pressable>
    </Link>
  );
}
