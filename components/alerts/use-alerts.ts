"use client";

import { useCallback, useEffect, useState } from "react";
import type { AlertsStatus } from "@/lib/alerts/http";

const PROBLEM = "That didn't work. Check your connection and try again.";

/** Calls one of our alert routes. Gives back a sentence to show when it fails, or null. */
export async function callAlerts(path: string, method: string, body?: unknown): Promise<string | null> {
  try {
    const response = await fetch(`/api/alerts${path}`, {
      method,
      ...(body !== undefined && {
        body: JSON.stringify(body),
        headers: { "Content-Type": "application/json" },
      }),
    });
    if (response.ok) return null;
    const { error } = (await response.json().catch(() => ({}))) as { error?: string };
    return error ?? PROBLEM;
  } catch {
    return PROBLEM;
  }
}

export function useAlerts() {
  const [status, setStatus] = useState<AlertsStatus | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const response = await fetch("/api/alerts");
      const data = (await response.json()) as AlertsStatus & { error?: string };
      setProblem(response.ok ? null : (data.error ?? PROBLEM));
      if (response.ok) setStatus(data);
    } catch {
      setProblem(PROBLEM);
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);

  return { status, problem, reload };
}

/** Runs one thing at a time, and keeps the sentence to show if it fails. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const run = useCallback(async (work: () => Promise<string | null>) => {
    setBusy(true);
    setProblem(null);
    try {
      setProblem(await work());
    } catch {
      setProblem(PROBLEM);
    }
    setBusy(false);
  }, []);
  return { busy, problem, run };
}
