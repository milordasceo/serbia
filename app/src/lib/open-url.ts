import { Linking } from "react-native";

export async function openUrl(url: string): Promise<void> {
  const can = await Linking.canOpenURL(url);
  if (!can) return;
  await Linking.openURL(url);
}
