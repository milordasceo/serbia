import Constants from "expo-constants";
import * as Updates from "expo-updates";
import { useRouter } from "expo-router";
import type { JSX } from "react";
import { Pressable, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Button, Card, Chip, Text } from "@/components/ui";
import { CITY_OPTIONS, PERSON_LABEL, VNZH_STATUSES } from "@/content/quest";
import {
  APP_NAME,
  PACK_ACHIEVEMENTS,
  ROUTE_LABEL,
  isAchievementUnlocked,
} from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { space } from "@/theme";

function versionLabel(): string {
  const version = Constants.expoConfig?.version ?? "1.0.0";
  if (__DEV__ || !Updates.isEnabled) return `${version} · dev`;
  const ota = Updates.updateId ? Updates.updateId.slice(0, 8) : "база";
  return `${version} · ${ota}`;
}

const ROLES: Record<string, string> = {
  dad: "взрослый",
  lena: "взрослый",
  ivan: "ребёнок",
  guest: "гость",
};

export default function ProfileScreen(): JSX.Element {
  const router = useRouter();
  const { progress, setCity, setDepart, setStatus, logout, resetMine } = useMarathon();
  const viewer = progress.session ?? progress.profile;
  const kid = viewer === "ivan";
  const adult = viewer !== "ivan";

  function onLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <Screen>
      <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />

      <View style={{ gap: space.sm }}>
        <Text variant="caption" tone="faint">
          {APP_NAME}
        </Text>
        <Text variant="display">{PERSON_LABEL[viewer]}</Text>
        <Text tone="muted">{ROLES[viewer] ?? "профиль"}</Text>
        <Text>{ROUTE_LABEL}</Text>
        <Text variant="caption" tone="muted">
          {versionLabel()}
        </Text>
      </View>

      <View style={{ gap: space.sm }}>
        <Text variant="heading">Город</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {CITY_OPTIONS.map((item) => (
            <Chip
              key={item.id}
              label={item.label}
              active={progress.city === item.id}
              onPress={() => setCity(item.id)}
            />
          ))}
        </View>
      </View>

      <View style={{ gap: space.sm }}>
        <Text variant="heading">Дата вылета</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {["2026-10-01", "2026-11-01", "2026-12-01"].map((day) => (
            <Chip
              key={day}
              label={day}
              active={progress.departAt === day}
              onPress={() => setDepart(progress.departAt === day ? null : day)}
            />
          ))}
        </View>
      </View>

      {adult ? (
        <View style={{ gap: space.sm }}>
          <Text variant="heading">ВНЖ семьи</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {VNZH_STATUSES.map((item) => (
              <Chip
                key={item.id}
                label={item.label}
                active={progress.vnzh === item.id}
                onPress={() => setStatus(item.id)}
              />
            ))}
          </View>
        </View>
      ) : null}

      <View style={{ gap: space.md }}>
        <Text variant="heading">Достижения</Text>
        {PACK_ACHIEVEMENTS.map((item) => {
          const on = isAchievementUnlocked(progress, item.id);
          const at = progress.milestones[item.id];
          return (
            <Card key={item.id} muted={!on}>
              <Text variant="heading">{item.title}</Text>
              {kid ? null : (
                <Text variant="caption" tone="muted">
                  {item.hint}
                </Text>
              )}
              <Text variant="caption" tone="faint">
                {on ? at ?? "Есть" : "Ещё нет"}
              </Text>
            </Card>
          );
        })}
      </View>

      <Text variant="caption" tone="faint">
        Это не юридическая консультация. Канон пака Serbia — srb.guide. Пошлины сверять на welcometoserbia.gov.rs.
      </Text>

      <Pressable accessibilityRole="button" onPress={resetMine}>
        <Text tone="muted">Сбросить мой прогресс</Text>
      </Pressable>

      <Button label="Выйти" variant="danger" onPress={onLogout} />
    </Screen>
  );
}
