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
import { PHASES, articlesByPhase, type Phase } from "@/content/guide";
import { useNewItems } from "@/lib/new-items";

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
      <View className="flex-1 px-5 pt-2">
        <Typography.Heading type="h1" className="mb-4">
          Гайд
        </Typography.Heading>

        <Tabs
          value={phase}
          onValueChange={(value) => {
            const index = PHASES.findIndex((item) => item.id === value);
            if (index >= 0) goTo(value as Phase, index);
          }}
          variant="secondary"
        >
          <Tabs.List>
            <Tabs.ScrollView>
              <Tabs.Indicator />
              {PHASES.map((item) => {
                const fresh = articlesByPhase(item.id).filter(isNew).length;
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
          {PHASES.map((item) => (
            <ScrollView
              key={item.id}
              style={{ width: pageWidth }}
              contentContainerClassName="gap-3 pb-8 pr-3"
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
