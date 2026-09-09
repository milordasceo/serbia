import { Link, useRouter } from "expo-router";
import type { JSX } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { Screen } from "@/components/Screen";
import { Button, Card, Text } from "@/components/ui";
import { STAGES } from "@/content/quest";
import type { ViewerId } from "@/content/ids";
import {
  APP_NAME,
  ROUTE_LABEL,
  daysToDepart,
  familyBlocker,
  familyStatus,
  homeFocus,
  openStage,
  stageNumber,
  stepCursor,
  whyShortOf,
} from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { color, radius, space } from "@/theme";

const INITIAL: Record<ViewerId, string> = { dad: "П", lena: "Л", ivan: "И", guest: "Г" };

export default function HomeTab(): JSX.Element {
  const router = useRouter();
  const { progress } = useMarathon();
  const viewer = progress.session ?? progress.profile;
  const stage = openStage(progress, viewer);
  const stageMeta = STAGES.find((item) => item.id === stage);
  const { current, next } = homeFocus(viewer, progress);
  const family = familyStatus(progress);
  const days = daysToDepart(progress);
  const blocker = familyBlocker(progress);
  const cursor = current ? stepCursor(viewer, progress, current) : null;

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: space.md }}>
        <View style={{ flex: 1, gap: 6 }}>
          <Text variant="caption" tone="faint">
            {APP_NAME}
          </Text>
          <Text variant="display">{ROUTE_LABEL}</Text>
          <Text variant="caption" tone="muted">
            {stageMeta?.label ?? "Сборы"}
            {cursor ? ` · шаг ${cursor.n} из ${cursor.m}` : ""}
          </Text>
          {days !== null ? (
            <Text variant="caption" tone="muted">
              до вылета {days} дн.
            </Text>
          ) : null}
        </View>
        <Link href="/profile" asChild>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Профиль"
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.full,
              borderWidth: 1,
              borderColor: color.border,
              backgroundColor: color.card,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text variant="heading">{INITIAL[viewer] ?? "•"}</Text>
          </Pressable>
        </Link>
      </View>

      {current ? (
        <Animated.View entering={FadeInDown.duration(280)} style={{ gap: space.md }}>
          <Card>
            <Text variant="caption" tone="faint">
              {STAGES.find((item) => item.id === current.phase)?.label}
            </Text>
            <Text variant="title">{current.title}</Text>
            <Text>{whyShortOf(current)}</Text>
            <Link href={`/step/${current.id}`} asChild>
              <Button label="Открыть" />
            </Link>
          </Card>
        </Animated.View>
      ) : (
        <Card>
          <Text variant="title">Пак Сербия на этом профиле пройден</Text>
          <Link href="/profile" asChild>
            <Button label="Достижения" variant="secondary" />
          </Link>
        </Card>
      )}

      {next ? (
        <Text tone="muted">Дальше: {next.title}</Text>
      ) : null}

      {blocker ? (
        <Text tone="danger">{blocker}</Text>
      ) : null}

      {family.length > 0 ? (
        <View style={{ gap: 8 }}>
          {family
            .filter((row) => !row.you)
            .map((row) => (
              <Pressable
                key={row.id}
                accessibilityRole="button"
                onPress={() => router.push(`/member/${row.id}`)}
              >
                <Text tone="muted">
                  {row.label} · {row.stageLabel}
                  {row.nextStep ? ` · ${row.nextStep.title}` : ""}
                </Text>
              </Pressable>
            ))}
        </View>
      ) : null}
    </Screen>
  );
}
