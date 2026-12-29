"use client";

import { useId, useState } from "react";
import { adviseAt, HOME, type MyCard } from "@/lib/alerts/advice";
import { kindWords, placeKinds, type PlaceKind } from "@/lib/alerts/check-in";
import { countries } from "@/lib/countries";
import { Section, Words } from "./parts";

const byName = [...countries].sort((a, b) => a.name.localeCompare(b.name));

/** What an alert would say somewhere, without going there. */
export default function Preview({ cards }: { cards: MyCard[] }) {
  const [code, setCode] = useState(HOME.code);
  const [kind, setKind] = useState<PlaceKind>("dining");
  const country = countries.find((c) => c.code === code)!;
  const alert = adviseAt(
    { place: "Where you check in", kind, where: { code, name: country.name }, firstHere: true },
    cards
  );

  return (
    <Section title="Try it">
      <Words>What your first check-in in a country would say, with the cards on this page.</Words>
      <Choice label="Country" value={code} onChange={setCode}>
        {byName.map((c) => (
          <option key={c.code} value={c.code} className="bg-bg-secondary">
            {c.flag} {c.name}
          </option>
        ))}
      </Choice>
      <Choice label="Kind of place" value={kind} onChange={(value) => setKind(value as PlaceKind)}>
        {placeKinds.map((k) => (
          <option key={k} value={k} className="bg-bg-secondary">
            {kindWords[k].label}
          </option>
        ))}
      </Choice>
      <div aria-live="polite" className="rounded-xl bg-bg-tertiary p-3">
        <p className="text-sm font-medium text-text-primary">{alert.title}</p>
        <p className="mt-0.5 text-sm leading-relaxed text-text-primary">{alert.body}</p>
      </div>
    </Section>
  );
}

function Choice({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="shrink-0 text-sm text-text-secondary">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 min-w-0 border-b border-border-default bg-transparent text-right text-base text-text-primary outline-none transition-colors duration-150 focus:border-accent-blue"
      >
        {children}
      </select>
    </div>
  );
}
