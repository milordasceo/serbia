import type { JSX } from "react";
import { useMemo, useState } from "react";
import { View } from "react-native";

import { ArticleCard } from "@/components/ArticleCard";
import { Screen } from "@/components/Screen";
import { Field, Text } from "@/components/ui";
import { searchCountry } from "@/content/country";
import { searchArticles } from "@/content/guide";
import { useNewItems } from "@/lib/new-items";
import { space } from "@/theme";

export default function SearchTab(): JSX.Element {
  const [query, setQuery] = useState("");
  const { isNew } = useNewItems();
  const results = useMemo(() => {
    const list = [...searchArticles(query), ...searchCountry(query)];
    return list.sort((a, b) => Number(isNew(b)) - Number(isNew(a)));
  }, [query, isNew]);

  return (
    <Screen>
      <Text variant="display">Поиск</Text>
      <Field value={query} onChangeText={setQuery} placeholder="Картон, банк, ВНЖ…" />
      <View style={{ gap: space.md }}>
        {results.length === 0 ? (
          <Text tone="muted">Ничего не нашли.</Text>
        ) : (
          results.map((article) => <ArticleCard key={article.id} article={article} />)
        )}
      </View>
    </Screen>
  );
}
