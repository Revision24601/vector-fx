"use client";

import { useId, useState } from "react";
import { Search } from "lucide-react";
import { popularCountries, searchCountries, type Country } from "@/lib/countries";
import Panel from "./Panel";

interface CountryPickerProps {
  selected: Country | null;
  onSelect: (country: Country) => void;
}

/** Folds down to one line once a country is chosen, so the next step is on screen. */
export default function CountryPicker({ selected, onSelect }: CountryPickerProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const results = searchCountries(query);

  const choose = (country: Country) => {
    onSelect(country);
    setOpen(false);
    setQuery("");
  };

  if (selected && !open) {
    return (
      <Panel className="flex items-center gap-3 py-2 sm:py-2">
        <span className="text-xl" aria-hidden>
          {selected.flag}
        </span>
        <span className="min-w-0 flex-1 truncate text-base text-text-primary">
          {selected.name} <span className="text-sm text-text-secondary">{selected.currency}</span>
        </span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-h-11 px-2 text-sm text-text-primary underline underline-offset-4"
        >
          Change
        </button>
      </Panel>
    );
  }

  return (
    <Panel>
      <label htmlFor={id} className="block text-sm font-medium text-text-primary">
        Where are you?
      </label>
      <div className="mt-2 flex items-center gap-2 border-b border-border-default focus-within:border-accent-blue">
        <Search className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden />
        <input
          id={id}
          type="text"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) choose(results[0]);
          }}
          placeholder="Search country or currency"
          className="h-11 w-full min-w-0 bg-transparent text-base text-text-primary outline-none placeholder:text-text-tertiary"
        />
        {selected && (
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setQuery("");
            }}
            className="min-h-11 px-2 text-sm text-text-secondary"
          >
            Cancel
          </button>
        )}
      </div>

      {query.trim() ? (
        <ul className="mt-2 max-h-72 overflow-y-auto">
          {results.map((country) => (
            <li key={country.code}>
              <button
                type="button"
                onClick={() => choose(country)}
                className="flex min-h-11 w-full items-center gap-3 rounded-md px-2 text-left transition-colors duration-150 hover:bg-bg-hover"
              >
                <span aria-hidden>{country.flag}</span>
                <span className="flex-1 text-sm text-text-primary">{country.name}</span>
                <span className="font-mono text-xs text-text-secondary">{country.currency}</span>
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="py-3 text-sm text-text-secondary">
              We don&apos;t cover &ldquo;{query.trim()}&rdquo; yet.
            </li>
          )}
        </ul>
      ) : (
        <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-4">
          {popularCountries.map((country) => (
            <button
              key={country.code}
              type="button"
              onClick={() => choose(country)}
              className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-md bg-bg-primary px-1 transition-colors duration-150 hover:bg-bg-hover"
            >
              <span className="text-xl leading-none" aria-hidden>
                {country.flag}
              </span>
              <span className="text-xs text-text-secondary">{country.name}</span>
            </button>
          ))}
        </div>
      )}
    </Panel>
  );
}
