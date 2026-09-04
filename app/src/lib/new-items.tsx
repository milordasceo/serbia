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

import type { Article } from "@/content/guide";
import { allArticles } from "@/lib/catalog";

type SeenMap = Record<string, string>;

type NewItemsValue = {
  ready: boolean;
  isNew: (article: Article) => boolean;
  markSeen: (article: Article) => void;
  newList: Article[];
};

const NewItemsContext = createContext<NewItemsValue | null>(null);

function fileUri(): string | null {
  if (!FileSystem.documentDirectory) return null;
  return `${FileSystem.documentDirectory}seen-catalog.json`;
}

async function readSeen(): Promise<SeenMap | null> {
  const uri = fileUri();
  if (!uri) return null;
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) return null;
    const raw = await FileSystem.readAsStringAsync(uri);
    const parsed = JSON.parse(raw) as SeenMap;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

async function writeSeen(map: SeenMap): Promise<void> {
  const uri = fileUri();
  if (!uri) return;
  await FileSystem.writeAsStringAsync(uri, JSON.stringify(map));
}

function seed(): SeenMap {
  const map: SeenMap = {};
  for (const article of allArticles()) {
    if (article.fresh) continue;
    map[article.id] = article.updated;
  }
  return map;
}

export function NewItemsProvider({ children }: { children: ReactNode }) {
  const [seen, setSeen] = useState<SeenMap | null>(null);

  useEffect(() => {
    void (async () => {
      const loaded = await readSeen();
      if (loaded) {
        setSeen(loaded);
        return;
      }
      const next = seed();
      await writeSeen(next);
      setSeen(next);
    })();
  }, []);

  const isNew = useCallback(
    (article: Article) => seen !== null && seen[article.id] !== article.updated,
    [seen],
  );

  const markSeen = useCallback((article: Article) => {
    setSeen((current) => {
      const base = current ?? {};
      if (base[article.id] === article.updated) return current;
      const next = { ...base, [article.id]: article.updated };
      void writeSeen(next);
      return next;
    });
  }, []);

  const newList = useMemo(
    () => (seen ? allArticles().filter((item) => seen[item.id] !== item.updated) : []),
    [seen],
  );

  const value = useMemo(
    () => ({ ready: seen !== null, isNew, markSeen, newList }),
    [seen, isNew, markSeen, newList],
  );

  return <NewItemsContext.Provider value={value}>{children}</NewItemsContext.Provider>;
}

export function useNewItems(): NewItemsValue {
  const ctx = useContext(NewItemsContext);
  if (!ctx) {
    return {
      ready: false,
      isNew: () => false,
      markSeen: () => undefined,
      newList: [],
    };
  }
  return ctx;
}
