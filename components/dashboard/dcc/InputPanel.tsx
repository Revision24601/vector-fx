"use client";

import CountryGrid, { type Country } from "./CountryGrid";
import CurrencySelect from "./CurrencySelect";

interface InputPanelProps {
  homeCurrency: string;
  setHomeCurrency: (v: string) => void;
  selectedCountry: Country | null;
  setSelectedCountry: (c: Country) => void;
  billAmount: string;
  setBillAmount: (v: string) => void;
  terminalOffer: string;
  setTerminalOffer: (v: string) => void;
}

export default function InputPanel({
  homeCurrency,
  setHomeCurrency,
  selectedCountry,
  setSelectedCountry,
  billAmount,
  setBillAmount,
  terminalOffer,
  setTerminalOffer,
}: InputPanelProps) {
  const localSymbol = selectedCountry?.currencySymbol || "?";
  const homeSymbol = homeCurrency === "USD" ? "$" : homeCurrency === "EUR" ? "€" : homeCurrency === "GBP" ? "£" : homeCurrency;

  return (
    <div className="space-y-4">
      {/* Home currency - compact */}
      <div className="rounded-md border border-border-default bg-bg-secondary p-4">
        <CurrencySelect
          label="Your home currency"
          value={homeCurrency}
          onChange={setHomeCurrency}
        />
      </div>

      {/* Country selection */}
      <CountryGrid selected={selectedCountry} onSelect={setSelectedCountry} />

      {/* The bill */}
      <div className="rounded-md border border-border-default bg-bg-secondary p-5">
        <p className="mb-1 text-xs font-medium uppercase tracking-widest text-text-secondary">
          The bill
        </p>
        <p className="mb-4 text-xs text-text-tertiary">
          The amount on the receipt in local currency
        </p>
        <div className="flex items-baseline gap-2">
          <span className="text-lg text-text-secondary">{localSymbol}</span>
          <input
            type="text"
            inputMode="decimal"
            value={billAmount}
            onChange={(e) => setBillAmount(e.target.value)}
            placeholder="0.00"
            className="w-full border-b border-border-default bg-transparent pb-2 pt-1 font-mono text-2xl font-light tabular-nums text-text-primary outline-none transition-colors duration-150 placeholder:text-text-tertiary focus:border-accent-blue"
          />
        </div>
        {selectedCountry && billAmount && (
          <p className="mt-2 text-xs text-text-tertiary">
            {selectedCountry.currency} {parseFloat(billAmount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || "0.00"}
          </p>
        )}
      </div>

      {/* Terminal offered */}
      <div className="rounded-md border border-border-default bg-bg-secondary p-5">
        <p className="mb-1 text-xs font-medium uppercase tracking-widest text-text-secondary">
          Terminal offered
        </p>
        <p className="mb-4 text-xs text-text-tertiary">
          The amount the machine shows in your home currency
        </p>
        <div className="flex items-baseline gap-2">
          <span className="text-lg text-text-secondary">{homeSymbol}</span>
          <input
            type="text"
            inputMode="decimal"
            value={terminalOffer}
            onChange={(e) => setTerminalOffer(e.target.value)}
            placeholder="0.00"
            className="w-full border-b border-border-default bg-transparent pb-2 pt-1 font-mono text-2xl font-light tabular-nums text-text-primary outline-none transition-colors duration-150 placeholder:text-text-tertiary focus:border-accent-blue"
          />
        </div>
        {terminalOffer && billAmount && parseFloat(billAmount) > 0 && (
          <p className="mt-2 text-xs text-text-tertiary">
            Implied rate: 1 {selectedCountry?.currency || "???"} = {(parseFloat(terminalOffer) / parseFloat(billAmount)).toFixed(4)} {homeCurrency}
          </p>
        )}
      </div>
    </div>
  );
}
