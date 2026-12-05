import type { JSX } from "react";
import { useMemo, useRef, useState } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";

import { ArticleCard } from "@/components/ArticleCard";
import { Screen } from "@/components/Screen";
import { Chip, Field, Segmented, Text } from "@/components/ui";
import { COUNTRY_TOPICS, countryByTopic, searchCountry, type CountryTopic } from "@/content/country";
import { PHASES, articlesByPhase, searchArticles, type Phase } from "@/content/guide";
import { APP_NAME, openStage } from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { useNewItems } from "@/lib/new-items";
import { space } from "@/theme";

const PAGES = ["guide", "country", "search"] as const;
type Page = (typeof PAGES)[number];

export default function BackpackTab(): JSX.Element {
  const { width } = useWindowDimensions();
  const pager = useRef<ScrollView>(null);
  const [page, setPage] = useState<Page>("guide");
  const [pageWidth, setPageWidth] = useState(Math.max(width - 40, 280));
  const { progress } = useMarathon();
  const viewer = progress.session ?? progress.profile;
  const [phase, setPhase] = useState<Phase>(() => openStage(progress, viewer));
  const [topic, setTopic] = useState<CountryTopic>("know");
  const [query, setQuery] = useState("");
  const { isNew } = useNewItems();
  const results = useMemo(() => {
    const list = [...searchArticles(query), ...searchCountry(query)];
    return list.sort((a, b) => Number(isNew(b)) - Number(isNew(a)));
  }, [query, isNew]);

  function goTo(next: Page, index: number) {
    setPage(next);
    pager.current?.scrollTo({ x: index * pageWidth, animated: true });
  }

  function onScrollEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
    const next = PAGES[index];
    if (next) setPage(next);
  }

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8 }}>
        <Text variant="caption" tone="faint">
          {APP_NAME}
        </Text>
        <Text variant="display" style={{ marginBottom: space.lg }}>
          Справка
        </Text>

        <Segmented
          items={[
            { id: "guide", label: "Гайд" },
            { id: "country", label: "Страна" },
            { id: "search", label: "Поиск" },
          ]}
          value={page}
          onChange={(id) => {
            const index = PAGES.indexOf(id as Page);
            if (index >= 0) goTo(id as Page, index);
          }}
        />

        <ScrollView
          ref={pager}
          horizontal
          pagingEnabled
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          onLayout={(event) => setPageWidth(event.nativeEvent.layout.width)}
          onMomentumScrollEnd={onScrollEnd}
          style={{ flex: 1, marginTop: space.lg }}
        >
          <ScrollView
            style={{ width: pageWidth }}
            contentContainerStyle={{ gap: space.md, paddingBottom: 32, paddingRight: 12 }}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {PHASES.map((item) => {
                const fresh = articlesByPhase(item.id).filter(isNew).length;
                return (
                  <Chip
                    key={item.id}
                    label={fresh ? `${item.label} · ${fresh}` : item.label}
                    active={phase === item.id}
                    onPress={() => setPhase(item.id)}
                  />
                );
              })}
            </ScrollView>
            {articlesByPhase(phase)
              .slice(0, 6)
              .map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
          </ScrollView>

          <ScrollView
            style={{ width: pageWidth }}
            contentContainerStyle={{ gap: space.md, paddingBottom: 32, paddingRight: 12 }}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {COUNTRY_TOPICS.map((item) => {
                const fresh = countryByTopic(item.id).filter(isNew).length;
                return (
                  <Chip
                    key={item.id}
                    label={fresh ? `${item.label} · ${fresh}` : item.label}
                    active={topic === item.id}
                    onPress={() => setTopic(item.id)}
                  />
                );
              })}
            </ScrollView>
            {countryByTopic(topic).map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </ScrollView>

          <ScrollView
            style={{ width: pageWidth }}
            contentContainerStyle={{ gap: space.md, paddingBottom: 32, paddingRight: 12 }}
          >
            <Field value={query} onChangeText={setQuery} placeholder="Картон, банк, ВНЖ…" />
            {results.length === 0 ? (
              <Text tone="muted">Ничего не нашли.</Text>
            ) : (
              results.map((article) => <ArticleCard key={article.id} article={article} />)
            )}
          </ScrollView>
        </ScrollView>
      </View>
    </Screen>
  );
}
