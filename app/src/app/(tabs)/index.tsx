import { Link } from "expo-router";
import type { JSX } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { Screen } from "@/components/Screen";
import { Button, Card, StageRail, Text } from "@/components/ui";
import { HOUSEHOLD_LABEL, STAGE_LEAD, STAGES } from "@/content/quest";
import {
  APP_NAME,
  ROUTE_LABEL,
  counts,
  daysToDepart,
  formatRuDate,
  homeFocus,
  openStage,
  stepCursor,
  visaFreeUntil,
} from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { color, radius, space } from "@/theme";

export default function HomeTab(): JSX.Element {
  const { progress } = useMarathon();
  const viewer = progress.session ?? progress.profile;
  const stage = openStage(progress, viewer);
  const stageMeta = STAGES.find((item) => item.id === stage);
  const { current, next } = homeFocus(viewer, progress);
  const days = daysToDepart(progress);
  const cursor = current ? stepCursor(viewer, progress, current) : null;
  const whole = counts(progress);
  const lead = STAGE_LEAD[stage];

  return (
    <Screen>
      <StageRail stages={STAGES} current={stage} />
      <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: space.md }}>
        <View style={{ flex: 1, gap: 6 }}>
          <Text variant="caption" tone="faint">
            {APP_NAME} · {ROUTE_LABEL}
          </Text>
          <Text variant="display">{lead.title}</Text>
          <Text variant="caption" tone="muted">
            Relocant подсказывает. Это информация, не приказ. Сейчас здесь только Сербия.
          </Text>
          <Text>{lead.body}</Text>
          <Text variant="caption" tone="muted">
            {HOUSEHOLD_LABEL[progress.household]}
            {" · "}
            {stageMeta?.label ?? "Сборы"}
            {cursor ? ` · шаг ${cursor.n} из ${cursor.m} в этом этапе` : ""}
            {` · весь путь ${whole.done} из ${whole.total}`}
          </Text>
          {progress.departAt ? (
            <Text>
              Вылет {formatRuDate(progress.departAt)}. 30 дней с въезда в этот день кончаются{" "}
              {formatRuDate(visaFreeUntil(progress.departAt))}.
              {days !== null ? ` До вылета ${days} дн.` : ""}
            </Text>
          ) : null}
          {progress.passportUntil ? (
            <Text>Загран до {formatRuDate(progress.passportUntil)}.</Text>
          ) : null}
          {progress.departAt && progress.passportUntil && progress.passportUntil < visaFreeUntil(progress.departAt) ? (
            <Text>Загран короче этих 30 дней. Поправьте срок или день вылета, пока шаги не закроются.</Text>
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
            <Text variant="heading">Вы</Text>
          </Pressable>
        </Link>
      </View>

      {current ? (
        <Animated.View entering={FadeInDown.duration(280)} style={{ gap: space.md }}>
          <Card>
            <Text variant="caption" tone="faint">
              Сейчас одно дело
            </Text>
            <Text variant="title">{current.title}</Text>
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

    </Screen>
  );
}
