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
import { PHASES, articlesByPhase, type Phase } from "@/content/guide";
import { useNewItems } from "@/lib/new-items";
import { space } from "@/theme";

export default function GuideTab(): JSX.Element {
  const { width } = useWindowDimensions();
  const pager = useRef<ScrollView>(null);
  const [phase, setPhase] = useState<Phase>("before");
  const [pageWidth, setPageWidth] = useState(Math.max(width - 40, 280));
  const { isNew } = useNewItems();

  function goTo(next: Phase, index: number) {
    setPhase(next);
    pager.current?.scrollTo({ x: index * pageWidth, animated: true });
  }

  function onScrollEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
    const next = PHASES[index];
    if (next) setPhase(next.id);
  }

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8 }}>
        <Text variant="display" style={{ marginBottom: space.lg }}>
          Гайд
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {PHASES.map((item, index) => {
            const fresh = articlesByPhase(item.id).filter(isNew).length;
            return (
              <Chip
                key={item.id}
                label={fresh ? `${item.label} · ${fresh}` : item.label}
                active={phase === item.id}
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
          {PHASES.map((item) => (
            <ScrollView
              key={item.id}
              style={{ width: pageWidth }}
              contentContainerStyle={{ gap: space.md, paddingBottom: 32, paddingRight: 12 }}
            >
              {articlesByPhase(item.id).map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </ScrollView>
          ))}
        </ScrollView>
      </View>
    </Screen>
  );
}
