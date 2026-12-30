"use client";

import { useId, useState } from "react";
import { Search } from "lucide-react";
import CardFace from "@/components/cards/CardFace";
import Button from "@/components/ui/Button";
import Disclosure from "@/components/ui/Disclosure";
import NumberField from "@/components/ui/NumberField";
import { SourceLink } from "@/components/ui/SourceLink";
import { backLines, backOn, HOME, percent, type BackLine, type MyCard } from "@/lib/alerts/advice";
import { kindWords, placeKinds, type PlaceKind } from "@/lib/alerts/check-in";
import { getBanks } from "@/lib/bank-cards";
import { cardBrand } from "@/lib/card-brands";
import { rewardsOf } from "@/lib/card-rewards";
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
        Pick the cards you carry. The alert names the one that gives you the most back, after its
        foreign fee. Card numbers are never asked for or saved.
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
  card,
  onEarns,
  onRemove,
}: {
  card: MyCard;
  onEarns: (earns: MyCard["earns"]) => void;
  onRemove: () => void;
}) {
  const found = find(card.id);
  const known = rewardsOf(card.id) !== undefined;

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
        <>
          <GivesBack card={card} />
          <Disclosure title={known ? "Change these" : "Add what it gives back"}>
            <div className="space-y-2">
              <p className="text-xs leading-relaxed text-text-secondary">
                In percent, for purchases in Canada. You only need this if ours is wrong for you.
              </p>
              {placeKinds.map((kind) => (
                <NumberField
                  key={kind}
                  label={kindWords[kind].label}
                  unit="%"
                  max={20}
                  optional
                  value={boxValue(card, kind, known)}
                  onChange={(value) => {
                    const next = { ...card.earns };
                    if (value === null) delete next[kind];
                    else next[kind] = value;
                    onEarns(next);
                  }}
                />
              ))}
              {known && Object.keys(card.earns).length > 0 && (
                <Button look="quiet" onClick={() => onEarns({})}>
                  Go back to our figures
                </Button>
              )}
            </div>
          </Disclosure>
        </>
      )}
    </li>
  );
}

/** What's in a box: their figure, or ours to two decimals. Empty when nobody knows. */
function boxValue(card: MyCard, kind: PlaceKind, known: boolean): number | null {
  const typed = card.earns[kind];
  if (typed !== undefined || !known) return typed ?? null;
  return Math.round(backOn(card, kind, HOME.currency).pct * 100) / 100;
}

/** Everything we know about a card's rewards, with where it came from. */
function GivesBack({ card }: { card: MyCard }) {
  const rewards = rewardsOf(card.id);
  const home = backLines(card, HOME.currency);
  const abroad = backLines(card, null);
  const usd = backLines(card, "USD");
  const earnsNothing = [...home, ...abroad, ...usd].every(({ pct }) => pct === 0);

  return (
    <div className="space-y-2">
      {!earnsNothing && (
        <>
          <Lines lines={home} />
          {!same(home, abroad) && <Lines title="Outside Canada" lines={abroad} />}
          {!same(abroad, usd) && <Lines title="In US dollars" lines={usd} />}
        </>
      )}
      {!rewards && earnsNothing && (
        <p className="text-sm text-text-secondary">
          We couldn&apos;t confirm what this card gives back, so alerts count it as nothing.
        </p>
      )}
      {rewards && (
        <div className="space-y-1 text-xs leading-relaxed text-text-secondary">
          {rewards.note && <p>{rewards.note}</p>}
          {rewards.points && (
            <p>
              {rewards.points.name} count as about {centsWords(rewards.points.cents)} each:{" "}
              {rewards.points.basis}. {rewards.points.note}
            </p>
          )}
          <p>
            Rewards: <SourceLink source={rewards.source} />
          </p>
          {rewards.points && (
            <p>
              Point value: <SourceLink source={rewards.points.source} />
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Lines({ title, lines }: { title?: string; lines: BackLine[] }) {
  return (
    <div>
      {title && <p className="text-xs text-text-tertiary">{title}</p>}
      <ul className="space-y-1">
        {lines.map(({ pct, points, kinds }) => (
          <li key={kinds[0]} className="flex gap-2 text-sm text-text-primary">
            <span className="w-11 shrink-0 font-mono tabular-nums">{percent(pct)}</span>
            <span>
              {lines.length === 1 ? "Everything" : listOf(kinds)}
              {points ? (
                <>
                  {" "}
                  <span className="whitespace-nowrap text-text-secondary">
                    ({points === 1 ? "1 point" : `${points} points`})
                  </span>
                </>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const same = (a: BackLine[], b: BackLine[]) => JSON.stringify(a) === JSON.stringify(b);

/** "Groceries, gas, transit and taxis" */
function listOf(kinds: PlaceKind[]): string {
  const text = kinds.map((kind) => kindWords[kind].label.toLowerCase()).join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const centsWords = (cents: number) => {
  const text = cents.toLocaleString("en-CA", { maximumFractionDigits: 2 });
  return text === "1" ? "1 cent" : `${text} cents`;
};

const feeWords = (fee: number | null) =>
  fee === null ? "Foreign fee not checked" : fee === 0 ? "No foreign fee" : `${formatPercent(fee)} foreign fee`;
