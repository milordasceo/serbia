import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, type JSX } from "react";
import { Linking, Pressable, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Button, Chip, Field, StageRail, Text } from "@/components/ui";
import { BASIS_OPTIONS, STAGES, questById } from "@/content/quest";
import { applyUpdateIfAny } from "@/lib/apply-update";
import { AI_KEY } from "@/lib/ai-key";
import { askStep } from "@/lib/ask-model";
import {
  actionsOf,
  briefOf,
  canActOnStep,
  counts,
  depsMet,
  factHint,
  isScriptStep,
  isStepPassed,
  matchesViewer,
  missingDeps,
  parseUserDate,
  questNote,
  showBasisPicker,
  stepCursor,
  whyShortOf,
} from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { space } from "@/theme";

function toInput(iso: string | null): string {
  if (!iso) return "";
  const [year, month, day] = iso.split("-");
  return `${day}.${month}.${year}`;
}

function DateFact({
  label,
  placeholder,
  stored,
  onCommit,
}: {
  label: string;
  placeholder: string;
  stored: string | null;
  onCommit: (iso: string | null) => void;
}): JSX.Element {
  const [text, setText] = useState(toInput(stored));
  const broken = text.trim().length > 0 && !parseUserDate(text);
  return (
    <View style={{ gap: space.sm }}>
      <Text variant="heading">{label}</Text>
      <Field
        value={text}
        placeholder={placeholder}
        keyboardType="numbers-and-punctuation"
        onChangeText={(next) => {
          setText(next);
          const parsed = parseUserDate(next);
          if (parsed) onCommit(parsed);
          else if (!next.trim()) onCommit(null);
        }}
      />
      {broken ? <Text tone="muted">Нужна дата как {placeholder}.</Text> : null}
    </View>
  );
}

export default function StepScreen(): JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const key = typeof id === "string" ? id : "";
  const found = questById(key);
  const { progress, completeAndFlush, setBasis, setDepart, setPassportUntil, closeWithProof } = useMarathon();
  const viewer = progress.session ?? progress.profile;
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<string | null>(null);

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
  const hint = factHint(step, progress);
  const script = isScriptStep(step);
  const told = note ?? questNote(progress, step.id);

  async function finish() {
    if (busy || !own || !ready) return;
    setBusy(true);
    let closed = false;
    try {
      closed = await completeAndFlush(step);
      if (closed) await applyUpdateIfAny();
    } catch {
      closed = false;
    }
    setBusy(false);
    if (!closed) {
      setVerdict("Кнопка шаг не закрыла. Нужна проверка, не нажатие.");
      return;
    }
    router.replace("/");
  }

  async function checkModel() {
    if (busy || script || !own || !depsOk) return;
    const text = told.trim();
    if (text.length < 12) {
      setVerdict("Напишите, что уже сделали, хотя бы одним предложением.");
      return;
    }
    setBusy(true);
    try {
      const answer = await askStep({ title: step.title, why: whyShortOf(step), actions }, text);
      setVerdict(`${answer.model}: ${answer.reason}`);
      if (!answer.ok) return;
      const closed = await closeWithProof(step, { note: text, model: answer.model, reason: answer.reason });
      if (!closed) {
        setVerdict("Модель не закрыла шаг.");
        return;
      }
      await applyUpdateIfAny();
      router.replace("/");
    } catch (error) {
      setVerdict(error instanceof Error ? error.message : "Модель не ответила.");
    } finally {
      setBusy(false);
    }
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
      </View>

      {preview ? <Text tone="muted">Сначала: {preview.title}</Text> : null}

      {step.id === "family-depart-date" ? (
        <DateFact label="День вылета" placeholder="12.06.2026" stored={progress.departAt} onCommit={setDepart} />
      ) : null}
      {step.id === "pack-passports" ? (
        <DateFact label="Загран действует до" placeholder="12.06.2028" stored={progress.passportUntil} onCommit={setPassportUntil} />
      ) : null}
      {hint ? <Text>{hint}</Text> : null}

      {own && depsOk ? (
        <View style={{ gap: space.md }}>
          <Text variant="heading">Что сделать</Text>
          {actions.map((line, index) => (
            <Text key={`${step.id}-${index}`}>
              {index + 1}. {line}
            </Text>
          ))}
          {brief.time ? <Text tone="muted">{brief.time}</Text> : null}
          {brief.mistake ? <Text>Частая ошибка: {brief.mistake}</Text> : null}
          {brief.done ? <Text tone="muted">{brief.done}</Text> : null}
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

      {own && depsOk && !passed && script ? (
        <Button
          label={busy ? "Записываем…" : "Готово"}
          disabled={busy || !ready}
          onPress={() => void finish()}
        />
      ) : null}

      {own && depsOk && !passed && !script ? (
        <View style={{ gap: space.sm }}>
          <Text variant="heading">Что уже сделано</Text>
          <Text tone="muted">
            Этот шаг кнопкой не закрывается. Напишите, где вы были и что получили. Приложение отправит текст на проверку. Паспорт целиком не пишите.
          </Text>
          {AI_KEY.trim() ? (
            <Field
              value={told}
              placeholder="Купил билет на 12 июня, имя как в загране"
              multiline
              onChangeText={setNote}
            />
          ) : (
            <Text>Проверки моделью в этой сборке нет: ключ не вшит. Шаг останется открытым.</Text>
          )}
          {verdict ? <Text>{verdict}</Text> : null}
          {AI_KEY.trim() ? (
            <Button label={busy ? "Проверяем…" : "Проверить"} disabled={busy} onPress={() => void checkModel()} />
          ) : null}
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
