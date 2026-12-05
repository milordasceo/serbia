import { useLocalSearchParams, useRouter } from "expo-router";
import type { JSX } from "react";
import { Linking, Pressable, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Button, Group, Text } from "@/components/ui";
import { questById } from "@/content/quest";
import { findArticle } from "@/lib/catalog";
import { whyLongOf } from "@/lib/marathon";
import { space } from "@/theme";

export default function MoreScreen(): JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const key = typeof id === "string" ? id : "";
  const step = questById(key);
  const article = step?.articleId ? findArticle(step.articleId) : undefined;
  const long = step ? whyLongOf(step) : undefined;
  const blocks = (long ?? "").split(/\n\n/).filter(Boolean);

  if (!step) {
    return (
      <Screen>
        <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />
        <Text variant="title">Шаг не найден</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />
      <Text variant="display">{step.title}</Text>
      <Group>
      {blocks.map((para, index) => {
        const heading = para.split("\n")[0] ?? "";
        const rest = para.slice(heading.length).trim();
        const isHead = /^(Зачем это|Что подготовить до начала|Пошагово|Сколько занимает|Частые ошибки|Что будет считаться «готово»)$/.test(
          heading,
        );
        return (
          <View key={`${step.id}-b-${index}`} style={{ gap: 6 }}>
            {isHead ? (
              <>
                <Text variant="heading">{heading}</Text>
                {rest ? <Text>{rest}</Text> : null}
              </>
            ) : (
              <Text>{para}</Text>
            )}
          </View>
        );
      })}
      </Group>
      {step.extraTips?.length ? (
        <View style={{ gap: space.sm }}>
          <Text variant="heading">Ещё мелочи</Text>
          {step.extraTips.map((tip) => (
            <Text key={tip}>• {tip}</Text>
          ))}
        </View>
      ) : null}
      {article ? (
        <Pressable accessibilityRole="link" onPress={() => router.push(`/article/${article.id}`)}>
          <Text>Открыть статью гайда</Text>
        </Pressable>
      ) : null}
      {step.officialLinks?.map((link) => (
        <Pressable key={link.url} accessibilityRole="link" onPress={() => void Linking.openURL(link.url)}>
          <Text>{link.label}</Text>
        </Pressable>
      ))}
      <View style={{ gap: space.sm }}>
        <Text variant="caption" tone="faint">
          Это не юридическая консультация. Канон пака Serbia — srb.guide. Пошлины сверять на welcometoserbia.gov.rs.
        </Text>
      </View>
    </Screen>
  );
}
