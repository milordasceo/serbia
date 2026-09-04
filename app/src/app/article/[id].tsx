import { Button, Card, Typography } from "heroui-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import type { JSX } from "react";
import { useEffect } from "react";
import { View } from "react-native";

import { Screen } from "@/components/Screen";
import { SourceBlock } from "@/components/SourceBlock";
import { countryById } from "@/content/country";
import { articleById } from "@/content/guide";
import { useNewItems } from "@/lib/new-items";

export default function ArticleScreen(): JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const key = typeof id === "string" ? id : "";
  const article = articleById(key) ?? countryById(key);
  const { markSeen } = useNewItems();

  useEffect(() => {
    if (article) markSeen(article);
  }, [article, markSeen]);

  if (!article) {
    return (
      <Screen>
        <Button variant="ghost" size="sm" className="self-start" onPress={() => router.back()}>
          <Button.Label>Назад</Button.Label>
        </Button>
        <Typography.Heading type="h2">Статья не найдена</Typography.Heading>
      </Screen>
    );
  }

  return (
    <Screen>
      <Button variant="ghost" size="sm" className="self-start" onPress={() => router.back()}>
        <Button.Label>Назад</Button.Label>
      </Button>

      <View className="gap-2">
        <Typography.Paragraph type="body-xs" className="text-muted">
          Обновлено {article.updated}
          {article.status === "check" ? " · сверить цифры" : ""}
        </Typography.Paragraph>
        <Typography.Heading type="h1">{article.title}</Typography.Heading>
        <Typography.Paragraph className="text-muted">{article.teaser}</Typography.Paragraph>
      </View>

      {article.warning ? (
        <Card variant="tertiary" className="p-4">
          <Card.Body>
            <Card.Title>Важно</Card.Title>
            <Card.Description>{article.warning}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}

      {article.blocks.map((block, index) => {
        if (block.type === "p") {
          return (
            <Typography.Paragraph key={index}>{block.text}</Typography.Paragraph>
          );
        }

        if (block.type === "steps") {
          return (
            <View key={index} className="gap-3">
              {block.items.map((item, step) => (
                <View key={item} className="flex-row gap-3">
                  <Typography.Heading type="h5" className="text-accent w-6">
                    {step + 1}
                  </Typography.Heading>
                  <Typography.Paragraph className="flex-1">{item}</Typography.Paragraph>
                </View>
              ))}
            </View>
          );
        }

        return (
          <View key={index} className="gap-2">
            {block.items.map((item) => (
              <Typography.Paragraph key={item}>• {item}</Typography.Paragraph>
            ))}
          </View>
        );
      })}

      <SourceBlock title="Гайд Олега" sources={article.sources} />
      {article.official ? <SourceBlock title="Официально" sources={article.official} /> : null}

      <Typography.Paragraph type="body-xs" className="text-muted">
        Это сжатая памятка, не юридическая консультация. Полный текст — в гайде Олега по ссылке.
      </Typography.Paragraph>
    </Screen>
  );
}
