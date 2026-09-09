import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import type { JSX } from "react";
import { Pressable, View } from "react-native";

import { ArticleCard } from "@/components/ArticleCard";
import { Screen } from "@/components/Screen";
import { SourceBlock } from "@/components/SourceBlock";
import { Button, Chip, Text } from "@/components/ui";
import { articleById } from "@/content/guide";
import { BASIS_OPTIONS, VNZH_STATUSES, questById } from "@/content/quest";
import { depsMet, isLifeAnchored, isStepDone, packetQuests, vnzhNeedsPacket } from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { color, space } from "@/theme";

const HUB_ARTICLES = ["vnzh", "vnzh-ip", "family", "insurance"] as const;

const WELCOME = {
  label: "welcometoserbia.gov.rs",
  url: "https://welcometoserbia.gov.rs/",
  date: "сверить в день подачи",
};

export default function VnzhHub(): JSX.Element {
  const router = useRouter();
  const { progress, setStatus, setBasis } = useMarathon();
  const packet = packetQuests(progress);
  const fileQuest = questById("file-vnzh");
  const ready =
    fileQuest !== undefined &&
    (isStepDone(progress, fileQuest.id) || depsMet(fileQuest, progress));
  const lifeOk = isLifeAnchored(progress.vnzh);
  const kid = (progress.session ?? progress.profile) === "ivan";
  const articles = HUB_ARTICLES.map((id) => articleById(id)).filter(Boolean);

  if (kid) {
    return (
      <Screen>
        <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />
        <Text variant="display">ВНЖ</Text>
        <Text>Это шаг взрослых.</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />

      <View style={{ gap: space.sm }}>
        <Text variant="caption" tone="faint">
          Этап ВНЖ
        </Text>
        <Text variant="display">ВНЖ</Text>
        <Text>
          {lifeOk
            ? "Этап «жизнь» можно закреплять: заявку уже приняли или карточку дали."
            : "Пока не подали — спокойная жизнь не считается закреплённой."}
        </Text>
        <Text variant="caption" tone="muted">
          Сверь пошлины на welcometoserbia.gov.rs
        </Text>
      </View>

      <View style={{ gap: space.sm }}>
        <Text variant="heading">Основание</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {BASIS_OPTIONS.map((item) => (
            <Chip
              key={item.id}
              label={item.label}
              active={progress.basis === item.id}
              onPress={() => setBasis(item.id)}
            />
          ))}
        </View>
      </View>

      <View style={{ gap: space.sm }}>
        <Text variant="heading">Статус семьи</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {VNZH_STATUSES.map((item) => {
            const locked = vnzhNeedsPacket(item.id) && !ready && !isLifeAnchored(progress.vnzh);
            return (
              <Chip
                key={item.id}
                label={item.label}
                active={progress.vnzh === item.id}
                disabled={locked}
                onPress={() => setStatus(item.id)}
              />
            );
          })}
        </View>
      </View>

      <View style={{ gap: space.sm }}>
        <Text variant="heading">Пакет</Text>
        {packet.map((item) => {
          const on = isStepDone(progress, item.id);
          return (
            <Link key={item.id} href={`/step/${item.id}`} asChild>
              <Pressable
                accessibilityRole="link"
                style={{ flexDirection: "row", alignItems: "flex-start", gap: space.md, paddingVertical: 6 }}
              >
                <Ionicons
                  name={on ? "checkbox" : "square-outline"}
                  size={22}
                  color={on ? color.text : color.muted}
                />
                <Text style={{ flex: 1 }}>{item.title}</Text>
              </Pressable>
            </Link>
          );
        })}
      </View>

      <View style={{ gap: space.md }}>
        <Text variant="heading">Статьи</Text>
        {articles.map((article) => article && <ArticleCard key={article.id} article={article} />)}
      </View>

      <SourceBlock title="Официально" sources={[WELCOME]} />
    </Screen>
  );
}
