import { useLocalSearchParams, useRouter } from "expo-router";
import type { JSX } from "react";
import { useEffect } from "react";
import { View } from "react-native";

import { ArticleBlocks } from "@/components/ArticleBlocks";
import { Screen } from "@/components/Screen";
import { SourceBlock } from "@/components/SourceBlock";
import { Button, Text } from "@/components/ui";
import { countryById } from "@/content/country";
import { articleById } from "@/content/guide";
import { useNewItems } from "@/lib/new-items";
import { space } from "@/theme";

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
        <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />
        <Text variant="title">Статья не найдена</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />

      <View style={{ gap: space.sm }}>
        <Text variant="caption" tone="faint">
          Обновлено {article.updated}
          {article.status === "check" ? " · сверить цифры" : ""}
        </Text>
        <Text variant="display">{article.title}</Text>
        <Text tone="muted">{article.teaser}</Text>
      </View>

      <ArticleBlocks article={article} />

      <SourceBlock title="Гайд Олега" sources={article.sources} />
      {article.official ? <SourceBlock title="Официально" sources={article.official} /> : null}

      <Text variant="caption" tone="faint">
        Это сжатая памятка, не юридическая консультация. Полный текст — в гайде Олега по ссылке.
      </Text>
    </Screen>
  );
}
