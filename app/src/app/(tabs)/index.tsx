import Constants from "expo-constants";
import * as Updates from "expo-updates";
import { Typography } from "heroui-native";
import type { JSX } from "react";
import { View } from "react-native";

import { ArticleCard } from "@/components/ArticleCard";
import { Screen } from "@/components/Screen";
import { countryById } from "@/content/country";
import { ARTICLES, PHASES, articleById } from "@/content/guide";
import { useNewItems } from "@/lib/new-items";

const START = ["first-days", "beli-karton", "pack"] as const;
const COUNTRY_START = ["molim", "vs-russia"] as const;

function versionLabel(): string {
  const version = Constants.expoConfig?.version ?? "1.0.0";
  if (__DEV__ || !Updates.isEnabled) return `${version} · dev`;
  const ota = Updates.updateId ? Updates.updateId.slice(0, 8) : "база";
  return `${version} · ${ota}`;
}

export default function HomeTab(): JSX.Element {
  const start = START.map((id) => articleById(id)).filter(Boolean);
  const country = COUNTRY_START.map((id) => countryById(id)).filter(Boolean);
  const { newList, isNew } = useNewItems();

  return (
    <Screen>
      <View className="gap-2 pt-2">
        <Typography.Paragraph type="body-xs" className="text-muted tracking-widest">
          СЕМЬЯ · СЕРБИЯ
        </Typography.Paragraph>
        <Typography.Heading type="h1">Мини-гайд</Typography.Heading>
        <Typography.Paragraph className="text-muted">
          Коротко из гайда Олега. Цифры и сроки всегда сверяй по ссылке — закон меняется.
        </Typography.Paragraph>
        <Typography.Paragraph type="body-xs" className="text-muted">
          Версия {versionLabel()}
        </Typography.Paragraph>
      </View>

      {newList.length > 0 ? (
        <View className="gap-3">
          <Typography.Heading type="h3">Новое</Typography.Heading>
          <Typography.Paragraph type="body-sm" className="text-muted">
            Появилось после прошлого просмотра. Открой карточку — метка снимется.
          </Typography.Paragraph>
          {newList.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </View>
      ) : null}

      <View className="gap-3">
        <Typography.Heading type="h3">С чего начать</Typography.Heading>
        {start.map((article) => article && <ArticleCard key={article.id} article={article} />)}
      </View>

      <View className="gap-3">
        <Typography.Heading type="h3">О стране</Typography.Heading>
        {country.map((article) => article && <ArticleCard key={article.id} article={article} />)}
      </View>

      <View className="gap-3">
        <Typography.Heading type="h3">Карта</Typography.Heading>
        {PHASES.map((phase) => {
          const items = ARTICLES.filter((item) => item.phase === phase.id);
          const fresh = items.filter(isNew).length;
          return (
            <View key={phase.id} className="flex-row items-baseline justify-between py-1">
              <View className="gap-0.5">
                <Typography.Heading type="h5">{phase.label}</Typography.Heading>
                <Typography.Paragraph type="body-sm" className="text-muted">
                  {phase.hint}
                </Typography.Paragraph>
              </View>
              <Typography.Paragraph type="body-sm" className={fresh ? "text-accent" : "text-muted"}>
                {fresh ? `${fresh} новых` : `${items.length}`}
              </Typography.Paragraph>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}
