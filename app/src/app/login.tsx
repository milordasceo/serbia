import { Redirect, useRouter } from "expo-router";
import { useState, type JSX } from "react";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { Screen } from "@/components/Screen";
import { Button, Field, Text } from "@/components/ui";
import { APP_NAME, ROUTE_LABEL } from "@/lib/marathon";
import { useMarathon } from "@/lib/marathon-store";
import { space } from "@/theme";

export default function LoginScreen(): JSX.Element {
  const router = useRouter();
  const { ready, progress, login } = useMarathon();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  if (ready && progress.session) {
    return <Redirect href="/" />;
  }

  function submit() {
    const ok = login(username, password);
    if (!ok) {
      setError(true);
      return;
    }
    setError(false);
    router.replace("/onboard");
  }

  return (
    <Screen>
      <Animated.View entering={FadeInDown.duration(320)} style={{ gap: space.sm, paddingTop: 48 }}>
        <Text variant="display">{APP_NAME}</Text>
        <Text variant="body">{ROUTE_LABEL}</Text>
        <Text variant="caption" tone="muted">
          Где вы сейчас, что следующее, зачем.
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(320)} style={{ gap: space.md }}>
        <Field
          value={username}
          onChangeText={(value) => {
            setUsername(value);
            setError(false);
          }}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          placeholder="логин"
          returnKeyType="next"
        />
        <Field
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setError(false);
          }}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="password"
          placeholder="пароль"
          secureTextEntry
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        {error ? <Text tone="danger">Не те данные.</Text> : null}
        <Button label="Войти" onPress={submit} />
        <Text variant="caption" tone="faint">
          papa / serbia · lena / serbia · ivan / serbia
        </Text>
      </Animated.View>
    </Screen>
  );
}
