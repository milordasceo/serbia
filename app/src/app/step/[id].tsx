import { useLocalSearchParams, useRouter } from "expo-router";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useRef, useState, type JSX } from "react";
import { Alert, Image, Linking, Pressable, TextInput, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Button, Chip, Group, StageRail, Text } from "@/components/ui";
import { BASIS_OPTIONS, STAGES, questById } from "@/content/quest";
import { askPhoto } from "@/lib/ask-model";
import { applyUpdateIfAny } from "@/lib/apply-update";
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
  questStatus,
  showBasisPicker,
  stepCursor,
  whyShortOf,
} from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { color, radius, type as typeScale } from "@/theme";

function toParts(iso: string | null): [string, string, string] {
  if (!iso) return ["", "", ""];
  const [year, month, day] = iso.split("-");
  return [day ?? "", month ?? "", year ?? ""];
}

function digits(value: string, max: number): string {
  return value.replace(/\D/g, "").slice(0, max);
}

function DateFact({
  label,
  stored,
  onCommit,
}: {
  label: string;
  stored: string | null;
  onCommit: (iso: string | null) => void;
}): JSX.Element {
  const [day, setDay] = useState(toParts(stored)[0]);
  const [month, setMonth] = useState(toParts(stored)[1]);
  const [year, setYear] = useState(toParts(stored)[2]);
  const monthRef = useRef<TextInput>(null);
  const yearRef = useRef<TextInput>(null);
  const full = day.length === 2 && month.length === 2 && year.length === 4;
  const broken = full && !parseUserDate(`${day}.${month}.${year}`);

  function commit(nextDay: string, nextMonth: string, nextYear: string) {
    if (!nextDay && !nextMonth && !nextYear) {
      onCommit(null);
      return;
    }
    if (nextDay.length < 2 || nextMonth.length < 2 || nextYear.length < 4) {
      onCommit(null);
      return;
    }
    onCommit(parseUserDate(`${nextDay}.${nextMonth}.${nextYear}`));
  }

  const cell = {
    flex: 1,
    textAlign: "center" as const,
    color: color.text,
    backgroundColor: color.bg,
    borderRadius: radius.md,
    paddingVertical: 12,
    ...typeScale.title,
  };

  return (
    <View style={{ gap: 8 }}>
      <Text variant="caption" tone="faint">
        {label}
      </Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextInput
          accessibilityLabel="День"
          value={day}
          keyboardType="number-pad"
          inputMode="numeric"
          maxLength={2}
          placeholder="12"
          placeholderTextColor={color.faint}
          style={cell}
          onChangeText={(next) => {
            const value = digits(next, 2);
            setDay(value);
            commit(value, month, year);
            if (value.length === 2) monthRef.current?.focus();
          }}
        />
        <TextInput
          ref={monthRef}
          accessibilityLabel="Месяц"
          value={month}
          keyboardType="number-pad"
          inputMode="numeric"
          maxLength={2}
          placeholder="06"
          placeholderTextColor={color.faint}
          style={cell}
          onChangeText={(next) => {
            const value = digits(next, 2);
            setMonth(value);
            commit(day, value, year);
            if (value.length === 2) yearRef.current?.focus();
          }}
        />
        <TextInput
          ref={yearRef}
          accessibilityLabel="Год"
          value={year}
          keyboardType="number-pad"
          inputMode="numeric"
          maxLength={4}
          placeholder="2026"
          placeholderTextColor={color.faint}
          style={cell}
          onChangeText={(next) => {
            const value = digits(next, 4);
            setYear(value);
            commit(day, month, value);
          }}
        />
      </View>
      {broken ? <Text variant="caption" tone="danger">Такой даты нет. Пример: 12.06.2026.</Text> : null}
      {!day && !month && !year ? (
        <Text variant="caption" tone="faint">Только цифры: день, месяц, год.</Text>
      ) : null}
    </View>
  );
}

function proofFile(id: string): string | null {
  if (!FileSystem.documentDirectory) return null;
  return `${FileSystem.documentDirectory}proof-${id}.jpg`;
}

export default function StepScreen(): JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const key = typeof id === "string" ? id : "";
  const found = questById(key);
  const { progress, setBasis, setDepart, setPassportUntil, closeWithProof, completeAndFlush, skipAndFlush } = useMarathon();
  const viewer = progress.session ?? progress.profile;
  const [busy, setBusy] = useState(false);
  const [shot, setShot] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<string | null>(null);

  useEffect(() => {
    const file = proofFile(key);
    if (!file) return;
    void FileSystem.getInfoAsync(file).then((info) => {
      if (info.exists) setShot(file);
    });
  }, [key]);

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
  const canHand = depsOk && (script ? ready : Boolean(shot));

  async function attach() {
    setVerdict(null);
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.6 });
    if (result.canceled || !result.assets[0]) return;
    const dest = proofFile(step.id);
    if (!dest) {
      setVerdict("Фото не сохранилось.");
      return;
    }
    await FileSystem.copyAsync({ from: result.assets[0].uri, to: dest });
    setShot(dest);
  }

  async function handIn() {
    if (busy || !canHand || !own) return;
    setBusy(true);
    let closed = false;
    let told: string | null = null;
    try {
      if (script) {
        closed = await completeAndFlush(step);
        if (!closed) told = "Дата или основание ещё не сходятся.";
      } else {
        const image = await FileSystem.readAsStringAsync(shot ?? "", { encoding: "base64" });
        const answer = await askPhoto({ title: step.title, why: whyShortOf(step), actions }, image);
        told = answer.reason;
        if (answer.ok) {
          closed = await closeWithProof(step, {
            note: `Модель смотрела фото: ${step.id}`,
            model: answer.model,
            reason: answer.reason,
          });
          if (!closed) told = "Шаг не закрыт.";
        }
      }
      if (closed) await applyUpdateIfAny();
    } catch (error) {
      closed = false;
      told = error instanceof Error ? error.message : "Модель не ответила.";
    }
    setBusy(false);
    if (!closed) {
      setVerdict(told ?? "Шаг не закрыт.");
      return;
    }
    router.replace("/");
  }

  function askSkip() {
    if (busy || !own || !depsOk || passed) return;
    Alert.alert(
      "На свой страх и риск",
      "Шаг никто не проверит. Дальше идёшь сам. Relocant только подсказывает. Если не согласен, шаг остаётся.",
      [
        { text: "Не согласен", style: "cancel" },
        { text: "Пропускаю на свой риск", style: "destructive", onPress: () => void skipAnyway() },
      ],
      { cancelable: true },
    );
  }

  async function skipAnyway() {
    if (busy || !own || !depsOk || passed) return;
    setBusy(true);
    try {
      await skipAndFlush(step);
      router.replace("/");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />
      <StageRail stages={STAGES} current={step.phase} />

      <View style={{ gap: 8 }}>
        <Text variant="caption" tone="faint">
          {stageLabel}, шаг {cursor.n} из {cursor.m}
        </Text>
        <Text variant="display">{step.title}</Text>
        <Text variant="caption" tone="muted">
          Это подсказка, не приказ. Шаг проверяется. Пропустить можно только если сам согласишься.
        </Text>
        <Text>{whyShortOf(step)}</Text>
      </View>

      {preview ? <Text tone="muted">Сначала: {preview.title}</Text> : null}

      {own && depsOk ? (
        <Group title="Что сделать">
          {actions.map((line, index) => (
            <Text key={`${step.id}-${index}`}>
              {index + 1}. {line}
            </Text>
          ))}
          {brief.time ? <Text variant="caption" tone="faint">Время. {brief.time}</Text> : null}
          {brief.mistake ? <Text variant="caption" tone="faint">Частая ошибка. {brief.mistake}</Text> : null}
        </Group>
      ) : null}

      {step.id === "family-depart-date" ? (
        <Group>
          <DateFact label="День вылета" stored={progress.departAt} onCommit={setDepart} />
          {hint ? <Text>{hint}</Text> : null}
        </Group>
      ) : null}
      {step.id === "pack-passports" ? (
        <Group>
          <DateFact label="Загран действует до" stored={progress.passportUntil} onCommit={setPassportUntil} />
          {hint ? <Text>{hint}</Text> : null}
        </Group>
      ) : null}

      {picker ? (
        <Group title="Основание">
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {BASIS_OPTIONS.map((item) => (
              <Chip key={item.id} label={item.label} active={progress.basis === item.id} onPress={() => setBasis(item.id)} />
            ))}
          </View>
        </Group>
      ) : null}

      {own && depsOk && !passed && !script ? (
        <Pressable accessibilityRole="button" onPress={() => void attach()}>
          {shot ? (
            <Image source={{ uri: shot }} style={{ width: "100%", height: 220, borderRadius: radius.md }} />
          ) : (
            <View style={{ minHeight: 96, alignItems: "center", justifyContent: "center", backgroundColor: color.card, borderRadius: radius.lg }}>
              <Text variant="heading">Приложить фото</Text>
              <Text variant="caption" tone="faint">Фото смотрит проверка. Кнопка сама шаг не закрывает.</Text>
            </View>
          )}
        </Pressable>
      ) : null}

      {verdict ? <Text>{verdict}</Text> : null}

      {own && depsOk && !passed ? (
        <Button
          label={script ? "Дальше" : "Проверить"}
          disabled={busy || !canHand}
          onPress={() => void handIn()}
        />
      ) : null}

      {own && depsOk && !passed ? (
        <Button label="Пропустить" variant="ghost" disabled={busy} onPress={askSkip} />
      ) : null}

      {passed ? (
        <Text tone="muted">
          {questStatus(progress, step.id) === "skipped" ? "Пропущено на свой страх и риск." : "Шаг сделан."}
        </Text>
      ) : null}

      {step.officialLinks?.[0] ? (
        <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(step.officialLinks[0].url)}>
          <Text>{step.officialLinks[0].label}</Text>
        </Pressable>
      ) : null}

      <Text variant="caption" tone="faint">
        Весь путь {whole.done} из {whole.total}
      </Text>
      <Pressable accessibilityRole="link" onPress={() => router.push(`/more/${step.id}`)}>
        <Text>Подробнее</Text>
      </Pressable>
    </Screen>
  );
}
