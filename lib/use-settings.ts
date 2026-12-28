"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  changeHomeCurrency,
  parseSaved,
  resolveSettings,
  type SavedSettings,
  type Settings,
} from "./settings";

const KEY = "vector-fx.settings";
const listeners = new Set<() => void>();
/** Used when the browser blocks storage, so the page still works for this visit. */
let memory: string | null = null;

function read(): string | null {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function write(saved: SavedSettings) {
  memory = JSON.stringify(saved);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // Private browsing: `memory` still holds the value.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useSettings() {
  const json = useSyncExternalStore(subscribe, read, () => null);
  const saved = useMemo(() => parseSaved(json), [json]);
  const settings = useMemo(() => resolveSettings(saved), [saved]);

  const update = useCallback((change: Partial<Omit<Settings, "homeCurrency">>) => {
    write({ ...parseSaved(read()), ...change });
  }, []);
  const setHomeCurrency = useCallback((code: string) => {
    write(changeHomeCurrency(parseSaved(read()), code));
  }, []);

  return { settings, update, setHomeCurrency };
}
