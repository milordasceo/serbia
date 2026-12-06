import { Link, useRouter } from "expo-router";
import { useState, type JSX } from "react";
import { Pressable, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Button, Group, Text } from "@/components/ui";
import type { StageId } from "@/content/ids";
import { HOUSEHOLD_LABEL, STAGES } from "@/content/quest";
import {
  APP_NAME,
  ROUTE_LABEL,
  counts,
  homeFocus,
  isStageAnchored,
  isStepPassed,
  missingDeps,
  openStage,
  pathFor,
  stageStats,
  whyShortOf,
} from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { color, radius, space } from "@/theme";

const PLAIN: Record<StageId, string> = {
  before: "Пока ты ещё в России",
  arrival: "Первые дни после прилёта",
  residence: "Чтобы остаться дольше 30 дней",
  life: "Школа, транспорт и быт",
};

export default function HomeTab(): JSX.Element {
  const router = useRouter();
  const { progress } = useMarathon();
  const viewer = progress.session ?? progress.profile;
  const stage = openStage(progress, viewer);
  const { current, next } = homeFocus(viewer, progress);
  const whole = counts(progress);
  const [opened, setOpened] = useState<StageId | null>(null);
  const shown = opened ?? stage;

  return (
    <Screen>
      <View style={{ gap: 6 }}>
        <Text variant="caption" tone="faint">
          {APP_NAME} · {ROUTE_LABEL}
        </Text>
        <Text variant="display">Сербия</Text>
        <Text>
          Один список: сборы, прилёт, ВНЖ и жизнь на месте. Сначала одно дело. Это подсказка, не приказ.
        </Text>
        <Text variant="caption" tone="muted">
          {HOUSEHOLD_LABEL[progress.household]} · весь путь {whole.done} из {whole.total}
        </Text>
      </View>

      {current ? (
        <View style={{ gap: space.md, backgroundColor: color.card, borderRadius: radius.lg, padding: space.lg }}>
          <Text variant="caption" tone="faint">
            Сейчас одно дело
          </Text>
          <Text variant="title">{current.title}</Text>
          <Text>{whyShortOf(current)}</Text>
          <Link href={`/step/${current.id}`} asChild>
            <Button label="Открыть" />
          </Link>
        </View>
      ) : (
        <View style={{ gap: space.md }}>
          <Text variant="title">Пак Сербия на этом профиле пройден</Text>
          <Link href="/profile" asChild>
            <Button label="Достижения" variant="secondary" />
          </Link>
        </View>
      )}

      {next ? <Text tone="muted">Дальше: {next.title}</Text> : null}

      <View style={{ gap: space.lg }}>
        <Text variant="heading">Вся дорога</Text>
        {STAGES.map((item) => {
          const stats = stageStats(progress, item.id, viewer);
          const locked = !isStageAnchored(item.id, progress.vnzh);
          const expanded = !locked && item.id === shown;
          const steps = expanded ? pathFor(viewer, progress, item.id) : [];
          return (
            <View key={item.id} style={{ gap: 6 }}>
              <Pressable
                accessibilityRole="button"
                disabled={locked}
                onPress={() => setOpened(item.id === shown ? null : item.id)}
              >
                <Text variant="title">{item.label}</Text>
                <Text variant="caption" tone="muted">
                  {PLAIN[item.id]}
                  {locked ? " · ещё рано" : ` · ${stats.done} из ${stats.total}`}
                </Text>
              </Pressable>
              {expanded ? (
                <Group>
                  {steps.map((step) => {
                    const done = isStepPassed(progress, step.id);
                    const blocked = missingDeps(step, progress)[0];
                    const isCurrent = current?.id === step.id;
                    return (
                      <Pressable
                        key={step.id}
                        accessibilityRole="button"
                        onPress={() => router.push(`/step/${step.id}`)}
                      >
                        <Text variant={isCurrent ? "heading" : "body"} tone={done ? "faint" : "default"}>
                          {step.title}
                        </Text>
                        {blocked && !done ? (
                          <Text variant="caption" tone="muted">
                            Сначала: {blocked.title}
                          </Text>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </Group>
              ) : null}
            </View>
          );
        })}
      </View>

      <View style={{ flexDirection: "row", gap: space.lg }}>
        <Link href="/family" asChild>
          <Pressable accessibilityRole="button">
            <Text>Кто едет</Text>
          </Pressable>
        </Link>
        <Link href="/backpack" asChild>
          <Pressable accessibilityRole="button">
            <Text>Справка</Text>
          </Pressable>
        </Link>
        <Link href="/profile" asChild>
          <Pressable accessibilityRole="button">
            <Text>Профиль</Text>
          </Pressable>
        </Link>
      </View>
    </Screen>
  );
}
