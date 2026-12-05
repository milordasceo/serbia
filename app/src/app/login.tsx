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
    title: "Где вы сейчас",
    body: "Переезд — это много незнакомых правил сразу. Сначала приложение должно понять, на каком вы шаге, и не кидать вас в список дел. Если вы ещё дома, про Сербию «на месте» говорить рано. Если вы уже там, сборы прячем.",
    options: [
      { id: "home", label: "Ещё не уехал", hint: "Начнём с даты, паспортов и денег. Разрешение жить — потом." },
      { id: "there", label: "Уже в Сербии", hint: "Сборы пропускаем. Сразу адрес и регистрация в первые сутки." },
    ],
  },
  {
    key: "household",
    title: "Кто едет",
    body: "Один маршрут на этот телефон. Ребёнок добавляет свои дела: рюкзак, три фразы, свидетельство, школа. Двое взрослых идут по тому же взрослому списку, приложение просто помнит, что вас двое.",
    options: [
      { id: "solo", label: "Один", hint: "Только ваши документы и ваши 30 дней." },
      { id: "couple", label: "Двое взрослых", hint: "Две судьбы, одна дата, детских шагов нет." },
      { id: "child", label: "С ребёнком", hint: "Плюс свидетельство, фото, рюкзак и школа." },
    ],
  },
  {
    key: "city",
    title: "Куда собираетесь",
    body: "Город меняет один бытовой шаг. В Белграде обычный автобус и трамвай для жителей бесплатные. Экспресс в аэропорт и Нови-Сад — нет. Если город другой, белградский шаг не показываем. Потом это можно сменить в профиле.",
    options: [
      { id: "belgrade", label: "Белград", hint: "Обычный городской транспорт бесплатный." },
      { id: "novi-sad", label: "Нови-Сад", hint: "Белградское правило сюда не переносим." },
      { id: "other", label: "Другой город или ещё не решил", hint: "Маршрут без белградского транспорта." },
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
