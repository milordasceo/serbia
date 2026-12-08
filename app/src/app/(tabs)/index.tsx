import { Link } from "expo-router";
import { useEffect, useState, type JSX } from "react";
import { Pressable, View } from "react-native";

import { NowTask } from "@/components/NowTask";
import { Screen } from "@/components/Screen";
import { Button, Text } from "@/components/ui";
import type { StageId } from "@/content/ids";
import { APP_NAME, ROUTE_LABEL, homeFocus, openStage } from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { space } from "@/theme";

const PLAIN: Record<StageId, string> = {
  before: "Пока ты ещё в России",
  arrival: "Первые дни после прилёта",
  residence: "Чтобы остаться дольше 30 дней",
  life: "Школа, транспорт и быт",
};

const ACK_MS = 4000;

function ackLine(title: string, skipped: boolean, nextTitle: string | null): string {
  const head = skipped ? `Пропущено: «${title}».` : `Закрыто: «${title}».`;
  if (!nextTitle) return head;
  return `${head} Теперь: «${nextTitle}».`;
}

export default function HomeTab(): JSX.Element {
  const { progress } = useMarathon();
  const viewer = progress.session ?? progress.profile;
  const stage = openStage(progress, viewer);
  const { current, next } = homeFocus(viewer, progress);
  const [ack, setAck] = useState<{ title: string; skipped: boolean } | null>(null);
  const [scrollKey, setScrollKey] = useState(0);

  useEffect(() => {
    if (!ack) return;
    const timer = setTimeout(() => setAck(null), ACK_MS);
    return () => clearTimeout(timer);
  }, [ack]);

  function onClosed(title: string, skipped: boolean) {
    setAck({ title, skipped });
    setScrollKey((key) => key + 1);
  }

  const line = ack ? ackLine(ack.title, ack.skipped, current?.title ?? null) : null;

  return (
    <Screen scrollKey={scrollKey}>
      <View style={{ gap: 4 }}>
        <Text variant="caption" tone="faint">
          {APP_NAME} · {ROUTE_LABEL}
        </Text>
        <Text tone="muted">{PLAIN[stage]}</Text>
      </View>

      {line ? (
        <Text accessibilityLiveRegion="polite" accessibilityRole="alert">
          {line}
        </Text>
      ) : null}

      {current ? (
        <NowTask step={current} nextTitle={next?.title ?? null} onClosed={onClosed} />
      ) : (
        <View style={{ gap: space.md }}>
          <Text variant="title">Пак Сербия на этом профиле пройден</Text>
          <Text tone="muted">Сейчас открытых дел нет.</Text>
          <Link href="/profile" asChild>
            <Button label="Профиль" variant="secondary" />
          </Link>
        </View>
      )}

      <View style={{ flexDirection: "row", gap: space.lg }}>
        <Link href="/family" asChild>
          <Pressable accessibilityRole="button">
            <Text variant="caption" tone="muted">
              Кто едет
            </Text>
          </Pressable>
        </Link>
        <Link href="/backpack" asChild>
          <Pressable accessibilityRole="button">
            <Text variant="caption" tone="muted">
              Справка
            </Text>
          </Pressable>
        </Link>
        <Link href="/profile" asChild>
          <Pressable accessibilityRole="button">
            <Text variant="caption" tone="muted">
              Профиль
            </Text>
          </Pressable>
        </Link>
      </View>
    </Screen>
  );
}
