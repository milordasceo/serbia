import { Redirect, useRouter } from "expo-router";
import { useState, type JSX } from "react";
import { View } from "react-native";

import { Screen } from "@/components/Screen";
import { Button, Text } from "@/components/ui";
import { APP_NAME, ROUTE_LABEL } from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { space } from "@/theme";

export default function OnboardScreen(): JSX.Element {
  const router = useRouter();
  const { ready, progress, onboard } = useMarathon();
  const [page, setPage] = useState(0);

  if (ready && !progress.session) return <Redirect href="/login" />;
  if (ready && progress.onboarded) return <Redirect href="/" />;

  function finish(withFamily: boolean) {
    onboard(withFamily);
    router.replace("/");
  }

  return (
    <Screen>
      <Text variant="caption" tone="faint">
        {APP_NAME}
      </Text>
      {page === 0 ? (
        <View style={{ gap: space.lg, paddingTop: 32 }}>
          <Text variant="display">Вы едете в Сербию</Text>
          <Text>{ROUTE_LABEL}. Пак один — его не выбираем.</Text>
          <Button label="Дальше" onPress={() => setPage(1)} />
        </View>
      ) : (
        <View style={{ gap: space.lg, paddingTop: 32 }}>
          <Text variant="display">Едете с семьёй?</Text>
          <Text tone="muted">Потом можно будет пригласить людей. Сейчас это только на этом телефоне.</Text>
          <Button label="Да, с семьёй" onPress={() => finish(true)} />
          <Button label="Нет, один" variant="secondary" onPress={() => finish(false)} />
        </View>
      )}
    </Screen>
  );
}
