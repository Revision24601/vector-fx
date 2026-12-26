"use client";

import { cn } from "@/lib/utils";

const currencies = [
  { code: "USD", flag: "🇺🇸", name: "US Dollar" },
  { code: "EUR", flag: "🇪🇺", name: "Euro" },
  { code: "GBP", flag: "🇬🇧", name: "British Pound" },
  { code: "JPY", flag: "🇯🇵", name: "Japanese Yen" },
  { code: "CHF", flag: "🇨🇭", name: "Swiss Franc" },
  { code: "CAD", flag: "🇨🇦", name: "Canadian Dollar" },
  { code: "AUD", flag: "🇦🇺", name: "Australian Dollar" },
  { code: "NZD", flag: "🇳🇿", name: "New Zealand Dollar" },
  { code: "SEK", flag: "🇸🇪", name: "Swedish Krona" },
  { code: "NOK", flag: "🇳🇴", name: "Norwegian Krone" },
  { code: "DKK", flag: "🇩🇰", name: "Danish Krone" },
  { code: "SGD", flag: "🇸🇬", name: "Singapore Dollar" },
  { code: "HKD", flag: "🇭🇰", name: "Hong Kong Dollar" },
  { code: "THB", flag: "🇹🇭", name: "Thai Baht" },
  { code: "MXN", flag: "🇲🇽", name: "Mexican Peso" },
  { code: "BRL", flag: "🇧🇷", name: "Brazilian Real" },
  { code: "INR", flag: "🇮🇳", name: "Indian Rupee" },
  { code: "ZAR", flag: "🇿🇦", name: "South African Rand" },
  { code: "TRY", flag: "🇹🇷", name: "Turkish Lira" },
  { code: "PLN", flag: "🇵🇱", name: "Polish Zloty" },
  { code: "CZK", flag: "🇨🇿", name: "Czech Koruna" },
  { code: "HUF", flag: "🇭🇺", name: "Hungarian Forint" },
];

interface CurrencySelectProps {
  value: string;
  onChange: (code: string) => void;
  label: string;
  className?: string;
}

export default function CurrencySelect({
  value,
  onChange,
  label,
  className,
}: CurrencySelectProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="text-xs font-medium uppercase tracking-widest text-text-secondary">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none border-b border-border-default bg-transparent pb-2 pt-1 font-mono text-sm text-text-primary outline-none transition-colors duration-150 focus:border-accent-blue"
        >
          {currencies.map((c) => (
            <option key={c.code} value={c.code} className="bg-bg-secondary text-text-primary">
              {c.flag} {c.code} — {c.name}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-text-tertiary">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export { currencies };
