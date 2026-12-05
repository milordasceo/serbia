import { Redirect } from "expo-router";
import { useEffect, type JSX } from "react";

import { useMarathon } from "@/lib/marathon-store";

export default function OnboardScreen(): JSX.Element | null {
  const { ready, progress, onboard } = useMarathon();

  useEffect(() => {
    if (ready && progress.session && !progress.onboarded) {
      onboard(progress.session !== "guest");
    }
  }, [ready, progress.session, progress.onboarded, onboard]);

  if (!ready) return null;
  if (!progress.session) return <Redirect href="/login" />;
  if (progress.onboarded) return <Redirect href="/" />;
  return null;
}
