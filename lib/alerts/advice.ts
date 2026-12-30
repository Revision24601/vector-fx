/** Decides what a check-in alert says. No network and no storage, so it's easy to test. */
import { findBankCard, type BankCard } from "../bank-cards";
import { rewardsOf } from "../card-rewards";
import { netRewardPct, pointsBackPct } from "../costs";
import { countries } from "../countries";
import { getCountryFacts } from "../country-facts";
import { kindWords, placeKinds, type PlaceKind, type Where } from "./check-in";

/** Where nothing needs converting. */
export const HOME = { code: "CA", currency: "CAD" };

/** A card the owner carries, and any of our reward figures they've changed, in percent. */
export interface MyCard {
  id: string;
  earns: Partial<Record<PlaceKind, number>>;
}

const MOST_CARDS = 12;
const MOST_REWARD_PCT = 20;

/** Checks a list of cards sent by the page. Null if anything about it is off. */
export function readCards(input: unknown): MyCard[] | null {
  if (!Array.isArray(input) || input.length > MOST_CARDS) return null;
  const cards: MyCard[] = [];
  for (const item of input as { id?: unknown; earns?: unknown }[]) {
    if (typeof item?.id !== "string" || !findBankCard(item.id)) return null;
    if (cards.some((card) => card.id === item.id)) return null;
    const earns: MyCard["earns"] = {};
    for (const kind of placeKinds) {
      const value = (item.earns as Record<string, unknown> | undefined)?.[kind];
      if (value === undefined || value === null) continue;
      if (typeof value !== "number" || !(value >= 0 && value <= MOST_REWARD_PCT)) return null;
      earns[kind] = value;
    }
    cards.push({ id: item.id, earns });
  }
  return cards;
}

export interface Alert {
  title: string;
  body: string;
  /** The page a tap opens. */
  path: string;
}

export interface Visit {
  place: string;
  kind: PlaceKind;
  where: Where;
  /** The first check-in since arriving in this country. */
  firstHere: boolean;
}

export interface Back {
  pct: number;
  /** Points for each dollar, which makes the percent a rough figure. Null for cash back. */
  points: number | null;
}

/**
 * What a card gives back on a purchase, before any foreign fee. A figure the
 * owner typed beats ours. A null currency means one we don't cover.
 */
export function backOn({ id, earns: typed }: MyCard, kind: PlaceKind, currency: string | null): Back {
  const exactly = (pct: number): Back => ({ pct, points: null });
  const rewards = rewardsOf(id);
  if (!rewards) return exactly(typed[kind] ?? typed.other ?? 0);

  const { earns, points, canadaOnly, foreign, usd } = rewards;
  const ours = (rate: number): Back =>
    points ? { pct: pointsBackPct(rate, points.cents), points: rate } : exactly(rate);

  const abroad = currency !== HOME.currency;
  const flat = currency === "USD" ? (usd ?? foreign) : foreign;
  if (abroad && flat !== undefined) return ours(flat);

  const at = (k: PlaceKind): Back | null => {
    const [mine, rate] = [typed[k], earns[k]];
    return mine !== undefined ? exactly(mine) : rate !== undefined ? ours(rate) : null;
  };
  const stops = abroad && (canadaOnly === true || canadaOnly?.includes(kind));
  return (stops ? null : at(kind)) ?? at("other") ?? ours(earns.other);
}

export interface BackLine extends Back {
  kinds: PlaceKind[];
}

/** What a card gives back everywhere, best first, with the everyday rate last. */
export function backLines(card: MyCard, currency: string | null): BackLine[] {
  const everyday = backOn(card, "other", currency);
  const lines: BackLine[] = [];
  for (const kind of placeKinds) {
    const back = backOn(card, kind, currency);
    if (back.pct === everyday.pct) continue;
    const line = lines.find((l) => l.pct === back.pct && l.points === back.points);
    if (line) line.kinds.push(kind);
    else lines.push({ ...back, kinds: [kind] });
  }
  return [...lines.sort((a, b) => b.pct - a.pct), { ...everyday, kinds: ["other"] }];
}

interface Choice {
  card: BankCard;
  back: Back;
  /** Null when we couldn't confirm it. */
  fee: number | null;
}

/**
 * Best card first: what it gives back, less its foreign fee. Cards whose fee
 * we don't know go last. A null currency means one we don't cover.
 */
export function rankCards(cards: MyCard[], kind: PlaceKind, currency: string | null): Choice[] {
  const net = ({ back, fee }: Choice) => (fee === null ? -Infinity : netRewardPct(back.pct, fee));
  return cards
    .flatMap((mine): Choice[] => {
      const card = findBankCard(mine.id);
      if (!card) return [];
      const fee = card.currency === currency ? 0 : card.foreignFeePct;
      return [{ card, back: backOn(mine, kind, currency), fee }];
    })
    .map((choice, order) => ({ choice, order }))
    .sort(
      (a, b) =>
        // Two unknown fees give NaN here, which falls through to the order they're listed in.
        net(b.choice) - net(a.choice) ||
        (a.choice.fee ?? 100) - (b.choice.fee ?? 100) ||
        a.order - b.order
    )
    .map(({ choice }) => choice);
}

/** "5%", "2.5%" or "1.25%", without needless zeros. */
export function percent(value: number, digits = 2): string {
  return `${value.toLocaleString("en-CA", { maximumFractionDigits: digits })}%`;
}

/** What to say about the best card, and a second one if the first might be refused. */
function cardAdvice(cards: MyCard[], kind: PlaceKind, currency: string | null): string | null {
  const [best, ...rest] = rankCards(cards, kind, currency);
  if (!best) return null;
  const { card, back, fee } = best;
  const home = currency === HOME.currency;
  const earns = back.pct;
  const reward = `earns ${back.points ? `about ${percent(earns, 1)} in points` : percent(earns)} ${kindWords[kind].at}`;

  let why: string;
  if (home) {
    // With nothing to gain or lose, naming a card would only be noise.
    if (earns === 0 && fee === 0) return null;
    why = earns > 0 ? `It ${reward}.` : "";
  } else if (fee === null) {
    why = "We couldn't confirm its foreign fee.";
  } else if (fee === 0) {
    why = earns > 0 ? `It has no foreign fee and ${reward}.` : "It has no foreign fee.";
  } else {
    why =
      earns > 0
        ? `It ${reward}, less a ${percent(fee)} foreign fee.`
        : `It charges a ${percent(fee)} foreign fee.`;
  }

  let backup = "";
  if (card.network === "amex") {
    const other = rest.find((c) => c.card.network !== "amex");
    backup = other
      ? `If they don't take Amex, use your ${other.card.name}.`
      : "Have another way to pay, in case they don't take Amex.";
  }
  return [`Use your ${card.name}.`, why, backup].filter(Boolean).join(" ");
}

const withThe = new Set(["US", "GB", "AE", "NL", "PH", "CZ"]);

export function adviseAt({ place, kind, where, firstHere }: Visit, cards: MyCard[]): Alert {
  const say = (path: string, ...parts: (string | null | false | undefined)[]): Alert => ({
    title: place,
    body: parts.filter(Boolean).join(" "),
    path,
  });

  const country = countries.find((c) => c.code === where.code);
  if (!country) {
    if (!where.name) {
      return say("/alerts", "We couldn't tell which country this is, so there's no advice this time.");
    }
    return say(
      "/alerts",
      `We don't cover ${where.name} yet. Pay in the local currency, not ${HOME.currency}.`,
      cardAdvice(cards, kind, null)
    );
  }

  const path = `/dashboard/payments?country=${country.code}`;
  if (country.code === HOME.code) {
    return say(
      path,
      cardAdvice(cards, kind, HOME.currency) ??
        `Pay in ${HOME.currency}. There's nothing to convert, so any card is fine.`
    );
  }

  const name = withThe.has(country.code) ? `the ${country.name}` : country.name;
  const facts = getCountryFacts(country.code);
  const arrived = firstHere && `You're in ${name}.`;
  if (!facts.foreignCardsWork) {
    return say(path, arrived, "Cards from other countries don't work here. Pay cash.");
  }
  return say(
    path,
    arrived,
    `Pay in ${country.currency}, not ${HOME.currency}.`,
    cardAdvice(cards, kind, country.currency),
    firstHere && facts.cards?.text
  );
}
