"use client";

import CountryGrid, { type Country } from "@/components/dashboard/dcc/CountryGrid";
import CurrencySelect from "@/components/dashboard/dcc/CurrencySelect";

interface TripInputProps {
  homeCurrency: string;
  setHomeCurrency: (v: string) => void;
  selectedCountry: Country | null;
  setSelectedCountry: (c: Country) => void;
  spendAmount: string;
  setSpendAmount: (v: string) => void;
}

export default function TripInput({
  homeCurrency,
  setHomeCurrency,
  selectedCountry,
  setSelectedCountry,
  spendAmount,
  setSpendAmount,
}: TripInputProps) {
  const localSymbol = selectedCountry?.currencySymbol || "?";

  return (
    <div className="space-y-4">
      {/* Home currency */}
      <div className="rounded-md border border-border-default bg-bg-secondary p-4">
        <CurrencySelect
          label="Your home currency"
          value={homeCurrency}
          onChange={setHomeCurrency}
        />
      </div>

      {/* Destination */}
      <CountryGrid selected={selectedCountry} onSelect={setSelectedCountry} />

      {/* Amount */}
      <div className="rounded-md border border-border-default bg-bg-secondary p-5">
        <p className="mb-1 text-xs font-medium uppercase tracking-widest text-text-secondary">
          How much are you spending?
        </p>
        <p className="mb-4 text-xs text-text-tertiary">
          Total amount you need in local currency
        </p>
        <div className="flex items-baseline gap-2">
          <span className="text-lg text-text-secondary">{localSymbol}</span>
          <input
            type="text"
            inputMode="decimal"
            value={spendAmount}
            onChange={(e) => setSpendAmount(e.target.value)}
            placeholder="500"
            className="w-full border-b border-border-default bg-transparent pb-2 pt-1 font-mono text-2xl font-light tabular-nums text-text-primary outline-none transition-colors duration-150 placeholder:text-text-tertiary focus:border-accent-blue"
          />
        </div>
      </div>
    </div>
  );
}
