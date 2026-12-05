import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, type JSX } from "react";
import { Linking, Pressable, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Button, Chip, StageRail, Text } from "@/components/ui";
import { BASIS_OPTIONS, STAGES, questById } from "@/content/quest";
import { applyUpdateIfAny } from "@/lib/apply-update";
import {
  actionsOf,
  briefOf,
  canActOnStep,
  completeStep,
  counts,
  depsMet,
  homeFocus,
  isStepPassed,
  matchesViewer,
  missingDeps,
  showBasisPicker,
  skipStep,
  stepCursor,
  whyShortOf,
} from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { space } from "@/theme";

function Block({ title, body }: { title: string; body: string }): JSX.Element | null {
  if (!body) return null;
  return (
    <View style={{ gap: 4 }}>
      <Text variant="heading">{title}</Text>
      <Text>{body}</Text>
    </View>
  );
}

export default function StepScreen(): JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const key = typeof id === "string" ? id : "";
  const found = questById(key);
  const { progress, completeAndFlush, skipAndFlush, setBasis } = useMarathon();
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
  const actions = actionsOf(step);
  const brief = briefOf(step);
  const cursor = stepCursor(viewer, progress, step);
  const stageLabel = STAGES.find((item) => item.id === step.phase)?.label ?? step.phase;
  const blocked = missingDeps(step, progress);
  const preview = own && !depsOk && blocked[0];
  const whole = counts(progress);
  const focus = homeFocus(viewer, progress);
  const ahead = focus.current?.id === step.id ? focus.next : focus.current;
  const cost = step.costHint && step.costHint !== "обычно 0" ? step.costHint : "";

  async function finish(kind: "done" | "skip") {
    if (busy || !own || (kind === "done" ? !ready : !depsOk)) return;
    setBusy(true);
    const after = kind === "skip" ? skipStep(progress, step) : completeStep(progress, step);
    try {
      if (kind === "skip") await skipAndFlush(step);
      else await completeAndFlush(step);
      await applyUpdateIfAny();
    } catch {
      // persist already attempted
    }
    const nxt = homeFocus(viewer, after).current;
    router.replace(nxt && nxt.id !== step.id ? `/step/${nxt.id}` : "/");
  }

  return (
    <Screen>
      <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />
      <StageRail stages={STAGES} current={step.phase} />

      <View style={{ gap: space.sm }}>
        <Text variant="caption" tone="muted">
          {stageLabel}: шаг {cursor.n} из {cursor.m}. Весь путь: {whole.done} из {whole.total}.
        </Text>
        <Text variant="display">{step.title}</Text>
        <Text>{whyShortOf(step)}</Text>
        {ahead ? <Text tone="muted">После этого: {ahead.title}</Text> : <Text tone="muted">После этого открытых шагов нет.</Text>}
      </View>

      {preview ? <Text tone="muted">Сначала: {preview.title}</Text> : null}

      {own && depsOk ? (
        <View style={{ gap: space.lg }}>
          <Block title="Что подготовить" body={brief.prep} />
          <View style={{ gap: 6 }}>
            <Text variant="heading">По порядку</Text>
            {actions.map((line, index) => (
              <Text key={`${step.id}-${index}`}>
                {index + 1}. {line}
              </Text>
            ))}
          </View>
          <Block title="Сколько это занимает" body={[brief.time, cost].filter(Boolean).join(" · ")} />
          <Block title="Частая ошибка" body={brief.mistake} />
          {step.extraTips?.length ? (
            <View style={{ gap: 4 }}>
              <Text variant="heading">Имейте в виду</Text>
              {step.extraTips.map((tip) => (
                <Text key={tip}>{tip}</Text>
              ))}
            </View>
          ) : null}
          <Block title="Готово, когда" body={brief.done} />
        </View>
      ) : null}

      {picker ? (
        <View style={{ gap: space.sm }}>
          <Text>Выберите основание. Пока его нет, шаг не закрывается.</Text>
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
      ) : null}

      {own && depsOk && !passed ? (
        <View style={{ gap: space.sm }}>
          <Button
            label={busy ? "Записываем…" : "Сделано, идём дальше"}
            disabled={busy || !ready}
            onPress={() => finish("done")}
          />
          <Pressable accessibilityRole="button" onPress={() => finish("skip")}>
            <Text tone="muted">Не относится ко мне</Text>
          </Pressable>
        </View>
      ) : null}

      {passed ? <Text tone="muted">Этот шаг уже закрыт.</Text> : null}

      {step.officialLinks?.[0] ? (
        <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(step.officialLinks[0].url)}>
          <Text>{step.officialLinks[0].label}</Text>
        </Pressable>
      ) : null}

      <Pressable accessibilityRole="link" onPress={() => router.push(`/more/${step.id}`)}>
        <Text>Подробнее</Text>
      </Pressable>
    </Screen>
  );
}
