"use client";

import { useCallback, useEffect, useState } from "react";

export type Loaded<T> =
  | { status: "idle" | "loading" | "error"; data: null }
  | { status: "ready"; data: T };

/**
 * Loads JSON from our own API.
 *
 * The answer is stored with the URL it belongs to and ignored for any other,
 * so a rate can never be shown for the wrong pair. Changing the URL also
 * cancels the old request, so a slow answer can't replace a newer one.
 */
export function useJson<T>(url: string | null): Loaded<T> & { retry: () => void } {
  const [result, setResult] = useState<{ url: string; data: T | null } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<T>) : null))
      .then((data) => setResult({ url, data }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ url, data: null });
      });
    return () => controller.abort();
  }, [url, attempt]);

  const retry = useCallback(() => {
    setResult(null);
    setAttempt((n) => n + 1);
  }, []);

  if (!url) return { status: "idle", data: null, retry };
  if (result?.url !== url) return { status: "loading", data: null, retry };
  if (!result.data) return { status: "error", data: null, retry };
  return { status: "ready", data: result.data, retry };
}
