import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, type JSX } from "react";
import { Pressable, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Button, Chip, Text } from "@/components/ui";
import { BASIS_OPTIONS, PERSON_LABEL, STAGES, questById } from "@/content/quest";
import { applyUpdateIfAny } from "@/lib/apply-update";
import {
  actionsOf,
  canActOnStep,
  checksFor,
  depsMet,
  isStepPassed,
  matchesViewer,
  missingDeps,
  showBasisPicker,
  stepCursor,
  whyShortOf,
} from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { color, space } from "@/theme";

export default function StepScreen(): JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const key = typeof id === "string" ? id : "";
  const found = questById(key);
  const { progress, completeAndFlush, skipAndFlush, setBasis, toggle } = useMarathon();
  const viewer = progress.session ?? progress.profile;
  const [busy, setBusy] = useState(false);

  if (!found) {
    return (
      <Screen>
        <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />
        <Text variant="title">Шаг не найден</Text>
      </Screen>
    );
  }

  const step = found;
  const own = matchesViewer(step, viewer);
  const passed = isStepPassed(progress, step.id);
  const depsOk = depsMet(step, progress);
  const ready = canActOnStep(step, progress);
  const picker = showBasisPicker(step, progress, viewer);
  const checks = checksFor(progress, step);
  const actions = actionsOf(step);
  const cursor = stepCursor(viewer, progress, step);
  const stageLabel = STAGES.find((item) => item.id === step.phase)?.label ?? step.phase;
  const blocked = missingDeps(step, progress);
  const preview = own && !depsOk && blocked[0];

  async function finish(kind: "done" | "skip") {
    if (busy || !own || (kind === "done" ? !ready : !depsOk)) return;
    setBusy(true);
    try {
      if (kind === "skip") await skipAndFlush(step);
      else await completeAndFlush(step);
      await applyUpdateIfAny();
    } catch {
      // persist already attempted
    }
    router.replace("/");
  }

  return (
    <Screen>
      <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />

      <Text variant="caption" tone="faint">
        {stageLabel} · {PERSON_LABEL[step.person]} · шаг {cursor.n} из {cursor.m}
        {step.effort ? ` · ${step.effort}` : ""}
      </Text>
      <Text variant="display">{step.title}</Text>
      <Text>{whyShortOf(step)}</Text>

      {preview ? (
        <Text tone="muted">Сначала: {preview.title}</Text>
      ) : null}

      {actions.length > 0 && own && depsOk ? (
        <View style={{ gap: space.sm }}>
          {actions.map((item, index) => {
            const on = checks[index];
            return (
              <Pressable
                key={`${item}-${index}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                onPress={() => toggle(step, index)}
                style={{ flexDirection: "row", alignItems: "flex-start", gap: space.md, paddingVertical: 6 }}
              >
                <Ionicons
                  name={on ? "checkbox" : "square-outline"}
                  size={22}
                  color={on ? color.text : color.muted}
                />
                <Text style={{ flex: 1 }}>{item}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {picker ? (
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
      ) : null}

      {own && depsOk && !passed ? (
        <View style={{ gap: space.sm }}>
          <Button
            label={busy ? "Обновляем…" : "Готово"}
            disabled={busy || !ready}
            onPress={() => finish("done")}
          />
          <Pressable accessibilityRole="button" onPress={() => finish("skip")}>
            <Text tone="muted">Не относится ко мне</Text>
          </Pressable>
        </View>
      ) : null}

      {passed ? <Text tone="muted">Сделано</Text> : null}

      <Pressable accessibilityRole="link" onPress={() => router.push(`/more/${step.id}`)}>
        <Text>Подробнее</Text>
      </Pressable>
    </Screen>
  );
}
