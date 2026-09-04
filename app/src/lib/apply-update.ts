import * as Updates from "expo-updates";

export async function applyUpdateIfAny(): Promise<void> {
  if (__DEV__ || !Updates.isEnabled) return;
  const check = await Updates.checkForUpdateAsync();
  if (!check.isAvailable) return;
  await Updates.fetchUpdateAsync();
  await Updates.reloadAsync();
}
