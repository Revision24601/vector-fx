"use client";

import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { currencies, OFFICIAL_RATE_ONLY } from "@/lib/currencies";

interface CurrencySelectProps {
  label: string;
  value: string;
  onChange: (code: string) => void;
}

export default function CurrencySelect({ label, value, onChange }: CurrencySelectProps) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="shrink-0 text-sm text-text-secondary">
        {label}
      </label>
      <div className="relative min-w-0">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full appearance-none truncate border-b border-border-default bg-transparent pr-7 text-base text-text-primary outline-none transition-colors duration-150 focus:border-accent-blue"
        >
          {currencies
            .filter((c) => !OFFICIAL_RATE_ONLY.has(c.code))
            .map((c) => (
              <option key={c.code} value={c.code} className="bg-bg-secondary">
                {c.flag} {c.code} {c.name}
              </option>
            ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-1 top-3.5 h-4 w-4 text-text-secondary"
          aria-hidden
        />
      </div>
    </div>
  );
}
