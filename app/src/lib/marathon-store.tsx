import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as FileSystem from "expo-file-system/legacy";

import type { CityId, Household, Place, VnzhBasis, VnzhStatus } from "@/content/ids";
import type { Quest } from "@/content/quest";
import {
  LOCAL_STORE_FILE,
  completeStep,
  emptyProgress,
  isStepPassed,
  openRoute,
  setHousehold as applyHousehold,
  finishOnboarding,
  loadProgress,
  loginProgress,
  logoutProgress,
  resetViewerProgress,
  serializeProgress,
  setBasis,
  setCity,
  acceptProof,
  setDepartAt,
  setPassportUntil,
  startAtFirst,
  setQuestNote,
  setQuestStatus,
  skipStep,
  toggleCheck,
  setVnzh,
  type Progress,
  type Proof,
  type QuestStatus,
} from "@/lib/marathon";

type MarathonValue = {
  ready: boolean;
  progress: Progress;
  complete: (step: Quest) => void;
  completeAndFlush: (step: Quest) => Promise<boolean>;
  skipAndFlush: (step: Quest) => Promise<void>;
  mark: (step: Quest, status: QuestStatus) => void;
  setStatus: (vnzh: VnzhStatus) => void;
  setBasis: (basis: VnzhBasis) => void;
  setCity: (city: CityId) => void;
  setDepart: (value: string | null) => void;
  setPassportUntil: (value: string | null) => void;
  closeWithProof: (step: Quest, proof: Proof) => Promise<boolean>;
  setNote: (id: string, text: string) => void;
  toggle: (step: Quest, index: number) => void;
  login: (username: string, password: string) => boolean;
  enter: (brief: { place: Place; household: Household; city: CityId }) => void;
  setHousehold: (household: Household) => void;
  logout: () => void;
  onboard: (withFamily: boolean) => void;
  resetMine: () => void;
};

const MarathonContext = createContext<MarathonValue | null>(null);

function fileUri(): string | null {
  if (!FileSystem.documentDirectory) return null;
  return `${FileSystem.documentDirectory}${LOCAL_STORE_FILE}`;
}

async function readProgress(): Promise<Progress | null> {
  const uri = fileUri();
  if (!uri) return null;
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) return null;
    const raw = await FileSystem.readAsStringAsync(uri);
    return loadProgress(raw);
  } catch {
    return null;
  }
}

async function writeProgress(progress: Progress): Promise<void> {
  const uri = fileUri();
  if (!uri) return;
  await FileSystem.writeAsStringAsync(uri, serializeProgress(progress));
}

export function MarathonProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => {
    void (async () => {
      const loaded = await readProgress();
      if (loaded) {
        const fresh = startAtFirst(loaded);
        const next =
          fresh.session && !fresh.onboarded
            ? finishOnboarding(fresh, fresh.session !== "guest")
            : fresh;
        setProgress(next);
        if (next !== loaded) void writeProgress(next);
        return;
      }
      const next = emptyProgress();
      await writeProgress(next);
      setProgress(next);
    })();
  }, []);

  const complete = useCallback((step: Quest) => {
    setProgress((current) => {
      const base = current ?? emptyProgress();
      const next = completeStep(base, step);
      void writeProgress(next);
      return next;
    });
  }, []);

  const completeAndFlush = useCallback(async (step: Quest) => {
    const base = progress ?? emptyProgress();
    const next = completeStep(base, step);
    setProgress(next);
    await writeProgress(next);
    return isStepPassed(next, step.id);
  }, [progress]);

  const skipAndFlush = useCallback(async (step: Quest) => {
    const base = progress ?? emptyProgress();
    const next = skipStep(base, step);
    setProgress(next);
    await writeProgress(next);
  }, [progress]);

  const mark = useCallback((step: Quest, status: QuestStatus) => {
    setProgress((current) => {
      const next = setQuestStatus(current ?? emptyProgress(), step, status);
      void writeProgress(next);
      return next;
    });
  }, []);

  const setStatus = useCallback((vnzh: VnzhStatus) => {
    setProgress((current) => {
      const next = setVnzh(current ?? emptyProgress(), vnzh);
      void writeProgress(next);
      return next;
    });
  }, []);

  const setBasisChoice = useCallback((basis: VnzhBasis) => {
    setProgress((current) => {
      const next = setBasis(current ?? emptyProgress(), basis);
      void writeProgress(next);
      return next;
    });
  }, []);

  const setCityChoice = useCallback((city: CityId) => {
    setProgress((current) => {
      const next = setCity(current ?? emptyProgress(), city);
      void writeProgress(next);
      return next;
    });
  }, []);

  const toggle = useCallback((step: Quest, index: number) => {
    setProgress((current) => {
      const next = toggleCheck(current ?? emptyProgress(), step, index);
      void writeProgress(next);
      return next;
    });
  }, []);

  const setNote = useCallback((id: string, text: string) => {
    setProgress((current) => {
      const next = setQuestNote(current ?? emptyProgress(), id, text);
      void writeProgress(next);
      return next;
    });
  }, []);

  const login = useCallback((username: string, password: string) => {
    let ok = false;
    setProgress((current) => {
      const next = loginProgress(current ?? emptyProgress(), username, password);
      if (!next) return current ?? emptyProgress();
      ok = true;
      void writeProgress(next);
      return next;
    });
    return ok;
  }, []);

  const enter = useCallback((brief: { place: Place; household: Household; city: CityId }) => {
    setProgress((current) => {
      const next = openRoute(current ?? emptyProgress(), brief);
      void writeProgress(next);
      return next;
    });
  }, []);

  const setHouseholdChoice = useCallback((household: Household) => {
    setProgress((current) => {
      const next = applyHousehold(current ?? emptyProgress(), household);
      void writeProgress(next);
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    setProgress((current) => {
      const next = logoutProgress(current ?? emptyProgress());
      void writeProgress(next);
      return next;
    });
  }, []);

  const setDepart = useCallback((value: string | null) => {
    setProgress((current) => {
      const next = setDepartAt(current ?? emptyProgress(), value);
      void writeProgress(next);
      return next;
    });
  }, []);

  const setPassport = useCallback((value: string | null) => {
    setProgress((current) => {
      const next = setPassportUntil(current ?? emptyProgress(), value);
      void writeProgress(next);
      return next;
    });
  }, []);

  const closeWithProof = useCallback(async (step: Quest, proof: Proof) => {
    const base = acceptProof(progress ?? emptyProgress(), step.id, proof);
    const next = completeStep(base, step);
    setProgress(next);
    await writeProgress(next);
    return isStepPassed(next, step.id);
  }, [progress]);

  const onboard = useCallback((withFamily: boolean) => {
    setProgress((current) => {
      const next = finishOnboarding(current ?? emptyProgress(), withFamily);
      void writeProgress(next);
      return next;
    });
  }, []);

  const resetMine = useCallback(() => {
    setProgress((current) => {
      const next = resetViewerProgress(current ?? emptyProgress());
      void writeProgress(next);
      return next;
    });
  }, []);

  const value = useMemo<MarathonValue>(
    () => ({
      ready: progress !== null,
      progress: progress ?? emptyProgress(),
      complete,
      completeAndFlush,
      skipAndFlush,
      mark,
      setStatus,
      setBasis: setBasisChoice,
      setCity: setCityChoice,
      setDepart,
      setPassportUntil: setPassport,
      closeWithProof,
      setNote,
      toggle,
      login,
      enter,
      setHousehold: setHouseholdChoice,
      logout,
      onboard,
      resetMine,
    }),
    [progress, complete, completeAndFlush, skipAndFlush, mark, setStatus, setBasisChoice, setCityChoice, setDepart, setPassport, closeWithProof, setNote, toggle, login, enter, setHouseholdChoice, logout, onboard, resetMine],
  );

  return <MarathonContext.Provider value={value}>{children}</MarathonContext.Provider>;
}

export function useMarathon(): MarathonValue {
  const ctx = useContext(MarathonContext);
  if (!ctx) {
    return {
      ready: false,
      progress: emptyProgress(),
      complete: () => undefined,
      completeAndFlush: async () => false,
      skipAndFlush: async () => undefined,
      mark: () => undefined,
      setStatus: () => undefined,
      setBasis: () => undefined,
      setCity: () => undefined,
      setDepart: () => undefined,
      setPassportUntil: () => undefined,
      closeWithProof: async () => false,
      setNote: () => undefined,
      toggle: () => undefined,
      login: () => false,
      enter: () => undefined,
      setHousehold: () => undefined,
      logout: () => undefined,
      onboard: () => undefined,
      resetMine: () => undefined,
    };
  }
  return ctx;
}
