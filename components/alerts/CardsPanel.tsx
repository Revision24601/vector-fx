"use client";

import { useId, useState } from "react";
import { Search } from "lucide-react";
import CardFace from "@/components/cards/CardFace";
import Button from "@/components/ui/Button";
import Disclosure from "@/components/ui/Disclosure";
import NumberField from "@/components/ui/NumberField";
import type { MyCard } from "@/lib/alerts/advice";
import { kindWords, placeKinds } from "@/lib/alerts/check-in";
import { getBanks } from "@/lib/bank-cards";
import { cardBrand } from "@/lib/card-brands";
import { formatPercent } from "@/lib/format";
import { Problem, Section, Words } from "./parts";
import { callAlerts, useAction } from "./use-alerts";

const everyCard = getBanks("CA").flatMap((bank) => bank.cards.map((card) => ({ bank, card })));
const find = (id: string) => everyCard.find(({ card }) => card.id === id);

/** Every word typed has to be in the bank's or the card's name. */
function search(query: string, taken: MyCard[]) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return everyCard
    .filter(({ bank, card }) => {
      const name = `${bank.name} ${card.name}`.toLowerCase();
      return words.every((word) => name.includes(word)) && !taken.some((c) => c.id === card.id);
    })
    .slice(0, 6);
}

export default function CardsPanel({
  cards,
  saved,
  onChange,
  onSaved,
}: {
  cards: MyCard[];
  saved: MyCard[];
  onChange: (cards: MyCard[]) => void;
  onSaved: () => Promise<void>;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const { busy, problem, run } = useAction();
  const results = search(query, cards);
  const changed = JSON.stringify(cards) !== JSON.stringify(saved);

  const edit = (cardId: string, earns: MyCard["earns"]) =>
    onChange(cards.map((card) => (card.id === cardId ? { ...card, earns } : card)));

  return (
    <Section title="Your cards">
      <Words>
        The alert names the card that gives you the most back, after its foreign fee. Only the names
        and rewards are saved, never card numbers.
      </Words>

      <ul className="space-y-4">
        {cards.map((card) => (
          <CardRow
            key={card.id}
            card={card}
            onEarns={(earns) => edit(card.id, earns)}
            onRemove={() => onChange(cards.filter((c) => c.id !== card.id))}
          />
        ))}
      </ul>

      <div>
        <label htmlFor={id} className="block text-sm text-text-primary">
          Add a card
        </label>
        <div className="flex items-center gap-2 border-b border-border-default focus-within:border-accent-blue">
          <Search className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden />
          <input
            id={id}
            type="text"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by bank or name"
            className="h-11 w-full min-w-0 bg-transparent text-base text-text-primary outline-none placeholder:text-text-tertiary"
          />
        </div>
        <ul>
          {results.map(({ bank, card }) => (
            <li key={card.id}>
              <button
                type="button"
                onClick={() => {
                  onChange([...cards, { id: card.id, earns: {} }]);
                  setQuery("");
                }}
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-2 text-left text-sm text-text-primary transition-colors duration-150 hover:bg-bg-hover"
              >
                {card.name}
                <span className="shrink-0 text-xs text-text-secondary">{bank.name}</span>
              </button>
            </li>
          ))}
          {query.trim() && results.length === 0 && (
            <li className="py-3 text-sm text-text-secondary">No Canadian credit card by that name.</li>
          )}
        </ul>
      </div>

      <Problem>{problem}</Problem>
      <Button
        disabled={busy || !changed}
        onClick={() =>
          run(async () => {
            const failed = await callAlerts("", "PUT", cards);
            if (!failed) await onSaved();
            return failed;
          })
        }
      >
        {busy ? "Saving" : changed || cards.length === 0 ? "Save cards" : "Saved"}
      </Button>
    </Section>
  );
}

function CardRow({
  card: { id, earns },
  onEarns,
  onRemove,
}: {
  card: MyCard;
  onEarns: (earns: MyCard["earns"]) => void;
  onRemove: () => void;
}) {
  const found = find(id);
  // Decided once, so it doesn't fold away while the first number is being typed.
  const [startOpen] = useState(Object.keys(earns).length === 0);

  return (
    <li className="space-y-2">
      <div className="flex items-center gap-3">
        {found && (
          <span className="w-24 shrink-0" aria-hidden>
            <CardFace brand={cardBrand(found.bank.brand, found.card.name)} title="" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm text-text-primary">{found?.card.name ?? "A card that left the list"}</p>
          {found && <p className="mt-0.5 text-xs text-text-secondary">{feeWords(found.card.foreignFeePct)}</p>}
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${found?.card.name ?? "this card"}`}
            className="min-h-11 text-sm text-text-secondary underline underline-offset-4 hover:text-text-primary"
          >
            Remove
          </button>
        </div>
      </div>
      {found && (
        <Disclosure title="What it gives back" defaultOpen={startOpen}>
          <div className="space-y-2">
            <p className="text-xs leading-relaxed text-text-secondary">
              In percent. For points, use what they&apos;re worth to you: 5 points at 1 cent each is
              5%. An empty box uses &ldquo;Everything else&rdquo;.{" "}
              <a href={found.card.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                See its rewards
              </a>
            </p>
            {placeKinds.map((kind) => (
              <NumberField
                key={kind}
                label={kindWords[kind].label}
                unit="%"
                max={20}
                optional
                value={earns[kind] ?? null}
                onChange={(value) => {
                  const next = { ...earns };
                  if (value === null) delete next[kind];
                  else next[kind] = value;
                  onEarns(next);
                }}
              />
            ))}
          </div>
        </Disclosure>
      )}
    </li>
  );
}

const feeWords = (fee: number | null) =>
  fee === null ? "Foreign fee not checked" : fee === 0 ? "No foreign fee" : `${formatPercent(fee)} foreign fee`;
