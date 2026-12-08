import { useRouter } from "expo-router";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useRef, useState, type JSX } from "react";
import { Alert, Image, Linking, Pressable, TextInput, View } from "react-native";

import { Button, Card, Chip, Text } from "@/components/ui";
import { BASIS_OPTIONS } from "@/content/quest";
import type { Quest } from "@/content/quest";
import { askPhoto } from "@/lib/ask-model";
import { AI_KEY } from "@/lib/ai-key";
import { applyUpdateIfAny } from "@/lib/apply-update";
import {
  MIN_NOTE,
  actionsOf,
  briefOf,
  canActOnStep,
  depsMet,
  factHint,
  isScriptStep,
  isStepPassed,
  matchesViewer,
  missingDeps,
  parseUserDate,
  questNote,
  questStatus,
  showBasisPicker,
  whyShortOf,
} from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { color, radius, space, type as typeScale } from "@/theme";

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
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    width: 0,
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
          placeholder="ДД"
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
          placeholder="ММ"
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
          placeholder="ГГГГ"
          placeholderTextColor={color.faint}
          style={cell}
          onChangeText={(next) => {
            const value = digits(next, 4);
            setYear(value);
            commit(day, month, value);
          }}
        />
      </View>
      {broken ? (
        <Text variant="caption" tone="danger">
          Такой даты нет. Пример: 12.06.2026.
        </Text>
      ) : (
        <Text variant="caption" tone="faint">
          Только цифры: день, месяц, год. Пример: 12.06.2026.
        </Text>
      )}
    </View>
  );
}

function proofFile(id: string): string | null {
  if (!FileSystem.documentDirectory) return null;
  return `${FileSystem.documentDirectory}proof-${id}.jpg`;
}

const PHOTO_NOTE = "Приложил фото результата этого дела.";
const SEEN_NOTE = "На фото видно результат этого дела.";

export function NowTask({
  step,
  nextTitle,
  onClosed,
}: {
  step: Quest;
  nextTitle: string | null;
  /** Home already shows this step. Skip the route replace so its scroll and confirmation stay. */
  onClosed?: (stepTitle: string, skipped: boolean) => void;
}): JSX.Element {
  const router = useRouter();
  const { progress, setBasis, setDepart, setPassportUntil, closeWithProof, completeAndFlush, skipAndFlush } =
    useMarathon();
  const viewer = progress.session ?? progress.profile;
  const [busy, setBusy] = useState(false);
  const [shot, setShot] = useState<string | null>(null);
  const [draft, setDraft] = useState(questNote(progress, step.id));
  const [verdict, setVerdict] = useState<string | null>(null);

  const stepId = step.id;
  const savedNote = questNote(progress, stepId);
  const savedRef = useRef(savedNote);
  savedRef.current = savedNote;

  useEffect(() => {
    setDraft(savedRef.current);
    setVerdict(null);
    setShot(null);
    const file = proofFile(stepId);
    if (!file) return;
    let alive = true;
    void FileSystem.getInfoAsync(file).then((info) => {
      if (alive && info.exists) setShot(file);
    });
    return () => {
      alive = false;
    };
  }, [stepId]);

  const own = matchesViewer(step, viewer);
  const passed = isStepPassed(progress, step.id);
  const depsOk = depsMet(step, progress);
  const ready = canActOnStep(step, progress);
  const picker = showBasisPicker(step, progress, viewer);
  const actions = actionsOf(step);
  const brief = briefOf(step);
  const blocked = missingDeps(step, progress);
  const hint = factHint(step, progress);
  const script = isScriptStep(step);
  const dateFirst = step.id === "family-depart-date" || step.id === "pack-passports";
  const keyOn = AI_KEY.trim().length > 0;
  const textOk = draft.trim().length >= MIN_NOTE;
  const photoOk = Boolean(shot);
  const canClose = own && depsOk && !passed && (script ? ready : textOk || photoOk);
  const link = step.officialLinks?.[0];

  async function attach() {
    setVerdict(null);
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.6 });
    if (result.canceled || !result.assets[0]) return;
    const dest = proofFile(step.id);
    if (!dest) {
      setVerdict("Фото не сохранилось на телефоне.");
      return;
    }
    await FileSystem.copyAsync({ from: result.assets[0].uri, to: dest });
    setShot(dest);
  }

  async function finish() {
    if (busy || !canClose) return;
    setBusy(true);
    setVerdict(null);
    let closed = false;
    try {
      if (script) {
        closed = await completeAndFlush(step);
        if (!closed) setVerdict("Дата или основание ещё не сходятся с делом.");
      } else if (textOk) {
        closed = await closeWithProof(step, {
          note: draft.trim(),
          model: "self",
          reason: "Короткий ответ в приложении.",
        });
        if (!closed) setVerdict("Ответ не сохранился. Напиши чуть подробнее, что получилось.");
      } else if (photoOk && keyOn) {
        const image = await FileSystem.readAsStringAsync(shot ?? "", { encoding: "base64" });
        const answer = await askPhoto({ title: step.title, why: whyShortOf(step), actions }, image);
        if (!answer.ok) {
          setVerdict(`${answer.reason} Можно закрыть дело коротким ответом.`);
          return;
        }
        closed = await closeWithProof(step, {
          note: SEEN_NOTE,
          model: answer.model,
          reason: answer.reason,
        });
        if (!closed) setVerdict("Фото не закрыло дело.");
      } else if (photoOk) {
        closed = await closeWithProof(step, {
          note: PHOTO_NOTE,
          model: "self",
          reason: "Фото сохранено на телефоне.",
        });
        if (!closed) setVerdict("Фото не сохранилось как подтверждение.");
      }
      if (closed) await applyUpdateIfAny();
    } catch (error) {
      closed = false;
      const message = error instanceof Error ? error.message : "Проверка фото не ответила.";
      setVerdict(`${message} Можно закрыть дело коротким ответом.`);
    } finally {
      setBusy(false);
    }
    if (closed) {
      if (onClosed) onClosed(step.title, false);
      else router.replace("/");
    }
  }

  function askSkip() {
    if (busy || !own || !depsOk || passed) return;
    Alert.alert(
      "На свой страх и риск",
      "Дело никто не проверит. Дальше идёшь сам. Relocant только подсказывает. Если не согласен, дело остаётся.",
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
      if (onClosed) onClosed(step.title, true);
      else router.replace("/");
    } finally {
      setBusy(false);
    }
  }

  const confirmCard =
    own && depsOk && !passed ? (
      <Card>
        <Text variant="heading">Подтверди</Text>
        {script ? (
          <Text tone="muted">
            {step.id === "basis"
              ? "Выбери одно основание. Следующее дело откроется после этого."
              : "Впиши дату. Следующее дело откроется, когда она сходится."}
          </Text>
        ) : (
          <Text tone="muted">
            Напиши, что получилось, или приложи фото документа. Следующее дело откроется после этого.
          </Text>
        )}

        {step.id === "family-depart-date" ? (
          <DateFact label="День вылета" stored={progress.departAt} onCommit={setDepart} />
        ) : null}
        {step.id === "pack-passports" ? (
          <DateFact label="Загран действует до" stored={progress.passportUntil} onCommit={setPassportUntil} />
        ) : null}
        {hint ? <Text>{hint}</Text> : null}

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

        {script ? null : (
          <View style={{ gap: space.sm }}>
            <TextInput
              accessibilityLabel="Свой ответ"
              value={draft}
              onChangeText={setDraft}
              multiline
              placeholder={brief.done || "Пара слов: что лежит на руках."}
              placeholderTextColor={color.faint}
              style={{
                minHeight: 88,
                textAlignVertical: "top",
                color: color.text,
                backgroundColor: color.bg,
                borderRadius: radius.md,
                padding: 12,
                ...typeScale.body,
              }}
            />
            <Pressable accessibilityRole="button" onPress={() => void attach()}>
              {shot ? (
                <Image
                  source={{ uri: shot }}
                  style={{ width: "100%", height: 180, borderRadius: radius.md }}
                  accessibilityLabel="Приложить фото"
                />
              ) : (
                <View
                  style={{
                    minHeight: 88,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: color.bg,
                    borderRadius: radius.md,
                    padding: 12,
                  }}
                >
                  <Text variant="heading">Приложить фото</Text>
                  <Text variant="caption" tone="faint">
                    {keyOn
                      ? "Снимок документа или результата. Его ещё раз посмотрят."
                      : "Снимок документа или результата. Он останется на этом телефоне."}
                  </Text>
                </View>
              )}
            </Pressable>
          </View>
        )}

        {verdict ? <Text>{verdict}</Text> : null}

        <Button
          label={busy ? "Секунду" : "Я это сделал"}
          disabled={busy || !canClose}
          onPress={() => void finish()}
        />
      </Card>
    ) : null;

  return (
    <View style={{ gap: space.lg }}>
      <View style={{ gap: space.sm }}>
        <Text variant="display">{step.title}</Text>
        <Text variant="caption" tone="faint">
          Почему сейчас
        </Text>
        <Text>{whyShortOf(step)}</Text>
      </View>

      {blocked[0] && !depsOk ? <Text tone="muted">Сначала: {blocked[0].title}</Text> : null}

      {dateFirst ? confirmCard : null}

      {own && depsOk ? (
        <Card>
          <Text variant="heading">Сделай так</Text>
          {actions.map((line, index) => (
            <Text key={`${step.id}-${index}`}>
              {index + 1}. {line}
            </Text>
          ))}
          {brief.prep ? (
            <Text variant="caption" tone="muted">
              Возьми с собой. {brief.prep}
            </Text>
          ) : null}
          {brief.time ? (
            <Text variant="caption" tone="faint">
              Время. {brief.time}
            </Text>
          ) : null}
          {brief.mistake ? (
            <Text variant="caption" tone="faint">
              Частая ошибка. {brief.mistake}
            </Text>
          ) : null}
        </Card>
      ) : null}

      {nextTitle ? <Text tone="muted">Дальше: {nextTitle}</Text> : null}

      {dateFirst ? null : confirmCard}

      {passed ? (
        <Text tone="muted">
          {questStatus(progress, step.id) === "skipped"
            ? "Пропущено. Дальше шёл на свой риск."
            : "Это дело уже закрыто."}
        </Text>
      ) : null}

      {own && depsOk && !passed ? (
        <Button label="Пропустить" variant="ghost" disabled={busy} onPress={askSkip} />
      ) : null}

      <Pressable accessibilityRole="link" onPress={() => router.push(`/more/${step.id}`)}>
        <Text variant="caption" tone="faint">
          Подробнее
        </Text>
      </Pressable>
      {link ? (
        <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(link.url)}>
          <Text variant="caption" tone="muted">
            {link.label}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
