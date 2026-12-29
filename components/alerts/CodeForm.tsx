"use client";

import { useId, useState } from "react";
import Button from "@/components/ui/Button";
import { Problem, Section, Words } from "./parts";
import { callAlerts, useAction } from "./use-alerts";

export default function CodeForm({ onDone }: { onDone: () => Promise<void> }) {
  const id = useId();
  const [code, setCode] = useState("");
  const { busy, problem, run } = useAction();

  return (
    <Section title="Setup code">
      <Words>This page is only for the person who runs this site. Enter the code from its settings.</Words>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          void run(async () => {
            const failed = await callAlerts("/code", "POST", { code });
            if (!failed) await onDone();
            return failed;
          });
        }}
      >
        <label htmlFor={id} className="sr-only">
          Setup code
        </label>
        <input
          id={id}
          type="password"
          autoComplete="current-password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="h-11 w-full border-b border-border-default bg-transparent text-base text-text-primary outline-none transition-colors duration-150 focus:border-accent-blue"
        />
        <Problem>{problem}</Problem>
        <Button type="submit" disabled={busy || !code.trim()}>
          {busy ? "One moment" : "Continue"}
        </Button>
      </form>
    </Section>
  );
}
