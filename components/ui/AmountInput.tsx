"use client";

import { useId } from "react";
import { getCurrency } from "@/lib/currencies";
import { currencyDecimals, formatLocal } from "@/lib/format";
import { parseAmount } from "@/lib/parse-amount";
import Panel from "./Panel";

interface AmountInputProps {
  label: string;
  hint: string;
  currency: string;
  value: string;
  onChange: (text: string) => void;
}

export default function AmountInput({ label, hint, currency, value, onChange }: AmountInputProps) {
  const id = useId();
  const amount = parseAmount(value, currencyDecimals(currency));
  const invalid = value.trim() !== "" && amount === null;

  return (
    <Panel>
      <label htmlFor={id} className="block text-sm font-medium text-text-primary">
        {label}
      </label>
      <p className="text-xs text-text-secondary">{hint}</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-lg text-text-secondary" aria-hidden>
          {getCurrency(currency)?.symbol}
        </span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0.00"
          aria-invalid={invalid}
          aria-describedby={`${id}-read`}
          className="h-12 w-full min-w-0 border-b border-border-default bg-transparent font-mono text-2xl font-light tabular-nums text-text-primary outline-none transition-colors duration-150 placeholder:text-text-tertiary focus:border-accent-blue"
        />
      </div>
      {/* Repeats the number as understood, so a misread separator is obvious. */}
      <p id={`${id}-read`} className="mt-2 min-h-4 text-xs text-text-secondary" aria-live="polite">
        {invalid
          ? "That doesn't look like an amount. Try 1234.50."
          : amount !== null
            ? formatLocal(amount, currency)
            : ""}
      </p>
    </Panel>
  );
}
