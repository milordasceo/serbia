import * as Updates from "expo-updates";

/** Download an OTA if one exists. Does not reload — boot fact must stay on screen. */
export async function fetchUpdateIfAny(): Promise<boolean> {
  if (__DEV__ || !Updates.isEnabled) return false;
  const check = await Updates.checkForUpdateAsync();
  if (!check.isAvailable) return false;
  await Updates.fetchUpdateAsync();
  return true;
}

export async function applyUpdateIfAny(): Promise<void> {
  if (await fetchUpdateIfAny()) await Updates.reloadAsync();
}
