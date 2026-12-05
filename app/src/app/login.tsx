import { Redirect, useRouter } from "expo-router";
import { useState, type JSX } from "react";
import { Pressable, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Button, Card, Text } from "@/components/ui";
import type { CityId, Household, Place } from "@/content/ids";
import { APP_NAME } from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { color, space } from "@/theme";

const STEPS: {
  key: "place" | "household" | "city";
  title: string;
  body: string;
  options: { id: string; label: string; hint: string }[];
}[] = [
  {
    key: "place",
    title: "Где ты сейчас",
    body: "Ты ещё в России или уже в Сербии? От этого зависит, с чего начать.",
    options: [
      { id: "home", label: "Ещё в России", hint: "Сначала день вылета, паспорт и деньги." },
      { id: "there", label: "Уже в Сербии", hint: "Сборы пропускаем. Сразу адрес в первые сутки." },
    ],
  },
  {
    key: "household",
    title: "Кто едет",
    body: "Один список на этот телефон. Если едешь не один, скажи с кем.",
    options: [
      { id: "solo", label: "Один", hint: "Только твои документы." },
      { id: "couple", label: "Двое взрослых", hint: "Список тот же. Детских шагов нет." },
      { id: "child", label: "С ребёнком", hint: "Плюс свидетельство, фото и школа." },
    ],
  },
  {
    key: "city",
    title: "Куда летишь",
    body: "Сейчас в Relocant только Сербия. Город нужен для одного шага про транспорт.",
    options: [
      { id: "belgrade", label: "Белград", hint: "Обычный автобус и трамвай бесплатные. Экспресс в аэропорт нет." },
      { id: "novi-sad", label: "Нови-Сад", hint: "Бесплатный белградский транспорт сюда не относится." },
      { id: "other", label: "Другой город или ещё не решил", hint: "Шаг про белградский транспорт не покажем." },
    ],
  },
];

export default function LoginScreen(): JSX.Element | null {
  const router = useRouter();
  const { ready, progress, enter } = useMarathon();
  const [index, setIndex] = useState(0);
  const [place, setPlace] = useState<Place | null>(null);
  const [household, setHousehold] = useState<Household | null>(null);
  const [city, setCity] = useState<CityId | null>(null);

  if (!ready) return null;
  if (progress.session && progress.onboarded && progress.place) {
    return <Redirect href="/" />;
  }

  const step = STEPS[index];
  const picked = step.key === "place" ? place : step.key === "household" ? household : city;

  function choose(id: string) {
    if (step.key === "place") setPlace(id as Place);
    else if (step.key === "household") setHousehold(id as Household);
    else setCity(id as CityId);
  }

  function next() {
    if (!picked) return;
    if (index < STEPS.length - 1) {
      setIndex(index + 1);
      return;
    }
    if (!place || !household || !city) return;
    enter({ place, household, city });
    router.replace("/");
  }

  return (
    <Screen>
      <View style={{ gap: space.sm, paddingTop: 12 }}>
        <Text variant="caption" tone="faint">
          {APP_NAME} · вопрос {index + 1} из {STEPS.length}
        </Text>
        <Text variant="display">{step.title}</Text>
        <Text>{step.body}</Text>
      </View>

      <View style={{ gap: space.md }}>
        {step.options.map((item) => {
          const on = picked === item.id;
          return (
            <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.label} onPress={() => choose(item.id)}>
              <Card muted={!on} style={on ? { borderColor: color.text, borderWidth: 1 } : undefined}>
                <Text variant="title">{item.label}</Text>
                <Text tone="muted">{item.hint}</Text>
              </Card>
            </Pressable>
          );
        })}
      </View>

      <View style={{ gap: space.sm }}>
        <Button label={index === STEPS.length - 1 ? "Показать мой маршрут" : "Дальше"} disabled={!picked} onPress={next} />
        {index > 0 ? (
          <Button label="Назад" variant="ghost" onPress={() => setIndex(index - 1)} />
        ) : null}
      </View>
    </Screen>
  );
}
