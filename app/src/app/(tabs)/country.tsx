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
import { Chip, Text } from "@/components/ui";
import { COUNTRY_TOPICS, countryByTopic, type CountryTopic } from "@/content/country";
import { useNewItems } from "@/lib/new-items";
import { space } from "@/theme";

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
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8 }}>
        <Text variant="display">О стране</Text>
        <Text tone="muted" style={{ marginBottom: space.lg, marginTop: 4 }}>
          Непривычное для России. Свайп по разделам.
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {COUNTRY_TOPICS.map((item, index) => {
            const fresh = countryByTopic(item.id).filter(isNew).length;
            return (
              <Chip
                key={item.id}
                label={fresh ? `${item.label} · ${fresh}` : item.label}
                active={topic === item.id}
                onPress={() => goTo(item.id, index)}
              />
            );
          })}
        </ScrollView>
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
          {COUNTRY_TOPICS.map((item) => (
            <ScrollView
              key={item.id}
              style={{ width: pageWidth }}
              contentContainerStyle={{ gap: space.md, paddingBottom: 32, paddingRight: 12 }}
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
