import { Tabs, Typography } from "heroui-native";
import type { JSX } from "react";
import { useRef, useState } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";

import { ArticleCard } from "@/components/ArticleCard";
import { Screen } from "@/components/Screen";
import { COUNTRY_TOPICS, countryByTopic, type CountryTopic } from "@/content/country";
import { useNewItems } from "@/lib/new-items";

export default function CountryTab(): JSX.Element {
  const { width } = useWindowDimensions();
  const pager = useRef<ScrollView>(null);
  const [topic, setTopic] = useState<CountryTopic>("know");
  const [pageWidth, setPageWidth] = useState(Math.max(width - 40, 280));
  const { isNew } = useNewItems();

  function goTo(next: CountryTopic, index: number) {
    setTopic(next);
    pager.current?.scrollTo({ x: index * pageWidth, animated: true });
  }

  function onScrollEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
    const next = COUNTRY_TOPICS[index];
    if (next) setTopic(next.id);
  }

  return (
    <Screen scroll={false}>
      <View className="flex-1 px-5 pt-2">
        <Typography.Heading type="h1" className="mb-1">
          О стране
        </Typography.Heading>
        <Typography.Paragraph type="body-sm" className="text-muted mb-4">
          Непривычное для России. Свайп по разделам.
        </Typography.Paragraph>

        <Tabs
          value={topic}
          onValueChange={(value) => {
            const index = COUNTRY_TOPICS.findIndex((item) => item.id === value);
            if (index >= 0) goTo(value as CountryTopic, index);
          }}
          variant="secondary"
        >
          <Tabs.List>
            <Tabs.ScrollView>
              <Tabs.Indicator />
              {COUNTRY_TOPICS.map((item) => {
                const fresh = countryByTopic(item.id).filter(isNew).length;
                return (
                  <Tabs.Trigger key={item.id} value={item.id}>
                    <Tabs.Label>
                      {fresh ? `${item.label} · ${fresh}` : item.label}
                    </Tabs.Label>
                  </Tabs.Trigger>
                );
              })}
            </Tabs.ScrollView>
          </Tabs.List>
        </Tabs>

        <ScrollView
          ref={pager}
          horizontal
          pagingEnabled
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          onLayout={(event) => setPageWidth(event.nativeEvent.layout.width)}
          onMomentumScrollEnd={onScrollEnd}
          className="flex-1 mt-4"
        >
          {COUNTRY_TOPICS.map((item) => (
            <ScrollView
              key={item.id}
              style={{ width: pageWidth }}
              contentContainerClassName="gap-3 pb-8 pr-3"
            >
              {countryByTopic(item.id).map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </ScrollView>
          ))}
        </ScrollView>
      </View>
    </Screen>
  );
}
