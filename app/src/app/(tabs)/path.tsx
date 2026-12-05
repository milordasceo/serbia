import { useRouter } from "expo-router";
import { useState, type JSX } from "react";
import { Pressable, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Group, Text } from "@/components/ui";
import { STAGES } from "@/content/quest";
import type { StageId } from "@/content/ids";
import {
  APP_NAME,
  homeFocus,
  isStageAnchored,
  isStepPassed,
  missingDeps,
  openStage,
  pathFor,
  stageStats,
} from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { color, radius, space } from "@/theme";

export default function PathTab(): JSX.Element {
  const router = useRouter();
  const { progress } = useMarathon();
  const viewer = progress.session ?? progress.profile;
  const currentStage = openStage(progress, viewer);
  const { current } = homeFocus(viewer, progress);
  const [opened, setOpened] = useState<StageId | null>(null);
  const shown = opened ?? currentStage;

  return (
    <Screen>
      <Text variant="caption" tone="faint">
        {APP_NAME}
      </Text>
      <Text variant="display">Маршрут</Text>
      <Text tone="muted">Где вы на дороге.</Text>

      <View style={{ gap: space.lg, paddingLeft: 8 }}>
        {STAGES.map((item, index) => {
          const stats = stageStats(progress, item.id, viewer);
          const active = item.id === currentStage;
          const locked = !isStageAnchored(item.id, progress.vnzh);
          const closed = !locked && stats.total > 0 && stats.done >= stats.total;
          const expanded = !locked && item.id === shown;
          const steps = expanded ? pathFor(viewer, progress, item.id) : [];
          return (
            <View key={item.id} style={{ flexDirection: "row", gap: space.md }}>
              <View style={{ alignItems: "center", width: 20 }}>
                <View
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: radius.full,
                    borderWidth: 2,
                    borderColor: color.text,
                    backgroundColor: closed ? color.text : active ? color.text : "transparent",
                  }}
                />
                {index < STAGES.length - 1 ? (
                  <View style={{ width: 2, flex: 1, minHeight: 28, backgroundColor: color.border, marginTop: 4 }} />
                ) : null}
              </View>
              <View style={{ flex: 1, gap: 8, paddingBottom: space.md }}>
                <Pressable
                  accessibilityRole="button"
                  disabled={locked}
                  onPress={() => setOpened(item.id === shown ? null : item.id)}
                >
                  <Text variant="title">{item.label}</Text>
                </Pressable>
                {item.id === "residence" ? (
                  <Text variant="caption" tone="muted">
                    главный узел — ВНЖ
                  </Text>
                ) : null}
                {locked ? (
                  <Text variant="caption" tone="muted">
                    пока недоступно
                  </Text>
                ) : (
                  <View style={{ gap: 6 }}>
                    <Text variant="caption" tone="muted">
                      {stats.done} из {stats.total} шагов{closed ? " · закрыт" : ""}
                    </Text>
                    <Group>
                      {steps.map((step) => {
                        const done = isStepPassed(progress, step.id);
                        const isCurrent = current?.id === step.id;
                        const blocked = missingDeps(step, progress)[0];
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
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}
