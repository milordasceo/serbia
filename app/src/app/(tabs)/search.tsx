import { SearchField, Typography } from "heroui-native";
import type { JSX } from "react";
import { useMemo, useState } from "react";
import { View } from "react-native";

import { ArticleCard } from "@/components/ArticleCard";
import { Screen } from "@/components/Screen";
import { searchCountry } from "@/content/country";
import { searchArticles } from "@/content/guide";
import { useNewItems } from "@/lib/new-items";

export default function SearchTab(): JSX.Element {
  const [query, setQuery] = useState("");
  const { isNew } = useNewItems();
  const results = useMemo(() => {
    const list = [...searchArticles(query), ...searchCountry(query)];
    return list.sort((a, b) => Number(isNew(b)) - Number(isNew(a)));
  }, [query, isNew]);

  return (
    <Screen>
      <Typography.Heading type="h1">Поиск</Typography.Heading>
      <SearchField value={query} onChange={setQuery}>
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder="Картон, банк, ВНЖ…" />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>
      <View className="gap-3">
        {results.length === 0 ? (
          <Typography.Paragraph className="text-muted">Ничего не нашли.</Typography.Paragraph>
        ) : (
          results.map((article) => <ArticleCard key={article.id} article={article} />)
        )}
      </View>
    </Screen>
  );
}
