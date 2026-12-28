"use client";

import { useId, useState } from "react";
import { parseAmount } from "@/lib/parse-amount";

interface NumberFieldProps {
  label: string;
  hint?: React.ReactNode;
  unit: string;
  value: number | null;
  max: number;
  onChange: (value: number | null) => void;
  /** Null is allowed for figures the app doesn't know. */
  optional?: boolean;
}

export default function NumberField({
  label,
  hint,
  unit,
  value,
  max,
  onChange,
  optional = false,
}: NumberFieldProps) {
  const id = useId();
  // What's being typed right now. Null when not editing, so resets show at once.
  const [draft, setDraft] = useState<string | null>(null);

  const edit = (text: string) => {
    setDraft(text);
    if (text.trim() === "") {
      if (optional) onChange(null);
      return;
    }
    // Three decimals here means "2.125", never thousands, unless max allows it.
    const number = parseAmount(text, max < 1000 ? 3 : 2);
    if (number !== null && number <= max) onChange(number);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-sm text-text-primary">
          {label}
        </label>
        <div className="flex shrink-0 items-center gap-2">
          <input
            id={id}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={draft ?? (value === null ? "" : String(value))}
            onChange={(e) => edit(e.target.value)}
            onBlur={() => setDraft(null)}
            aria-describedby={hint ? `${id}-hint` : undefined}
            placeholder="?"
            className="h-11 w-24 border-b border-border-default bg-transparent text-right font-mono text-base tabular-nums text-text-primary outline-none transition-colors duration-150 placeholder:text-text-tertiary focus:border-accent-blue"
          />
          <span className="w-9 text-xs text-text-secondary">{unit}</span>
        </div>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs leading-relaxed text-text-secondary">
          {hint}
        </p>
      )}
    </div>
  );
}
