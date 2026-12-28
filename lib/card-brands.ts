/**
 * How each card looks. These are our own designs: a colour, a pattern and
 * plain text. No logos and no copied card artwork.
 */

/** Faint white shapes over the card's colour. `alpha` is the strongest white used. */
export const patterns = {
  plain: { image: "none", size: "auto", alpha: 0 },
  rings: {
    image:
      "repeating-radial-gradient(circle at 100% 0%, rgb(255 255 255 / 0.08) 0 1px, transparent 1px 13px)",
    size: "auto",
    alpha: 0.08,
  },
  lines: {
    image:
      "repeating-linear-gradient(115deg, rgb(255 255 255 / 0.07) 0 1px, transparent 1px 11px)",
    size: "auto",
    alpha: 0.07,
  },
  arc: {
    image:
      "radial-gradient(circle at 105% 125%, rgb(255 255 255 / 0.08) 0 58%, transparent 58.5%)",
    size: "auto",
    alpha: 0.08,
  },
  split: {
    image: "linear-gradient(115deg, transparent 60%, rgb(255 255 255 / 0.07) 60.3%)",
    size: "auto",
    alpha: 0.07,
  },
  grid: {
    image:
      "linear-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.05) 1px, transparent 1px)",
    size: "14px 14px, 14px 14px",
    alpha: 0.1,
  },
  dots: {
    image: "radial-gradient(rgb(255 255 255 / 0.1) 1px, transparent 1.5px)",
    size: "9px 9px",
    alpha: 0.1,
  },
} as const;

export interface CardBrand {
  /** Colour at the top left and at the bottom right. */
  from: string;
  to: string;
  text: string;
  pattern: keyof typeof patterns;
}

export interface NetworkBrand extends CardBrand {
  name: string;
  /** The name as written on the card. */
  wordmark: string;
  style: "uppercase" | "italic" | "normal";
}

const brand = (
  from: string,
  to: string,
  pattern: CardBrand["pattern"],
  text = "#ffffff"
): CardBrand => ({ from, to, text, pattern });

const network = (
  name: string,
  wordmark: string,
  style: NetworkBrand["style"],
  look: CardBrand
): NetworkBrand => ({ name, wordmark, style, ...look });

export const networkBrands: Record<string, NetworkBrand> = {
  visa: network("Visa", "VISA", "uppercase", brand("#1a1f71", "#0d1352", "split")),
  mastercard: network(
    "Mastercard",
    "mastercard",
    "normal",
    brand("#2b2b2b", "#1a1a1a", "arc", "#f79e1b")
  ),
  amex: network("American Express", "AMEX", "uppercase", brand("#1f6aa8", "#164466", "grid")),
  discover: network(
    "Discover",
    "DISCOVER",
    "uppercase",
    brand("#4a3728", "#2d2118", "arc", "#ffb27a")
  ),
  jcb: network("JCB", "JCB", "uppercase", brand("#0e4c92", "#003366", "lines")),
  unionpay: network("UnionPay", "UnionPay", "normal", brand("#1e3a5f", "#0f1f33", "rings", "#ff9ea8")),
  interac: network(
    "Interac",
    "INTERAC",
    "uppercase",
    brand("#f5a623", "#d18a10", "split", "#1a1a1a")
  ),
  maestro: network("Maestro", "maestro", "italic", brand("#2b2b2b", "#171717", "rings", "#ff9b93")),
  diners: network("Diners Club", "Diners Club", "normal", brand("#003d73", "#002244", "dots")),
  applepay: network("Apple Pay", "Apple Pay", "normal", brand("#26262a", "#0a0a0a", "plain")),
};

/** Banks and other card companies, by the ids used in lib/bank-cards.ts. */
export const bankBrands: Record<string, CardBrand> = {
  rbc: brand("#0a5ca8", "#062f66", "arc"),
  td: brand("#0a7a35", "#04451d", "split"),
  scotiabank: brand("#c4121c", "#7d0a12", "lines"),
  bmo: brand("#0868ab", "#053d68", "rings"),
  cibc: brand("#8b1d2c", "#450e17", "grid"),
  "national-bank": brand("#454b55", "#1b1e23", "split"),
  amex: brand("#1565ae", "#0a3a68", "grid"),
  brim: brand("#1f4d54", "#0c2327", "dots"),
  "canadian-tire": brand("#7a1420", "#2f080d", "arc"),
  "capital-one": brand("#0b4a73", "#05253b", "rings"),
  "coast-capital": brand("#14618c", "#0a334b", "split"),
  desjardins: brand("#0a7547", "#043c25", "dots"),
  envision: brand("#5a3a8c", "#2c1b47", "rings"),
  "home-trust": brand("#3b5573", "#1a2838", "lines"),
  "island-savings": brand("#0d6a70", "#053539", "arc"),
  mbna: brand("#33477a", "#161f38", "lines"),
  neo: brand("#2a2a2e", "#0c0c0e", "rings", "#9be8ea"),
  "pc-financial": brand("#3a1416", "#141414", "split", "#ffd9d6"),
  rogers: brand("#a80f28", "#4a0712", "dots"),
  tangerine: brand("#f28c1b", "#dd7a0a", "arc", "#1f1400"),
  "valley-first": brand("#6b5518", "#33280a", "grid"),
  wealthsimple: brand("#3a3734", "#191817", "arc", "#f6e7c8"),
};

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** `share` of the second colour mixed into the first. */
function mix(a: string, b: string, share: number): string {
  const other = channels(b);
  const mixed = channels(a).map((c, i) => Math.round(c + (other[i] - c) * share));
  return `#${mixed.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/** Colours mixed into the bank's own, by the kind of card. The first match wins. */
const finishes: { name: RegExp; from: string; to: string; share: number }[] = [
  { name: /Privilege|Reserve|Legend|The Platinum Card/, from: "#17181c", to: "#060608", share: 0.84 },
  { name: /Gold/, from: "#6b5014", to: "#372808", share: 0.86 },
  { name: /Platinum/, from: "#4a5360", to: "#22272f", share: 0.78 },
  { name: /World Elite|Infinite/, from: "#000000", to: "#000000", share: 0.45 },
];

/** A bank's look, with a darker, gold or silver finish for its fancier cards. */
export function cardBrand(bank: CardBrand, cardName: string): CardBrand {
  const finish = finishes.find((f) => f.name.test(cardName));
  if (!finish) return bank;
  return {
    ...bank,
    from: mix(bank.from, finish.from, finish.share),
    to: mix(bank.to, finish.to, finish.share),
    // Dark writing only suits the bank's own bright colour.
    text: channels(bank.text)[0] < 128 ? "#ffffff" : bank.text,
  };
}

const localBrands: CardBrand[] = [
  brand("#125e63", "#08292c", "arc"),
  brand("#4b3a7a", "#1f1838", "rings"),
  brand("#7a3b2a", "#331710", "split"),
  brand("#2d5a3a", "#122618", "dots"),
  brand("#2b4a78", "#111f35", "lines"),
  brand("#6b3560", "#2c1427", "grid"),
];

/** Local methods get one of a few looks. The same name always gets the same one. */
export function localBrand(name: string): CardBrand {
  const sum = [...name].reduce((total, letter) => total + letter.codePointAt(0)!, 0);
  return localBrands[sum % localBrands.length];
}

/** Every look, for the contrast test. */
export const allBrands: Record<string, CardBrand> = {
  ...networkBrands,
  ...Object.fromEntries(
    Object.entries(bankBrands).flatMap(([id, b]) =>
      ["Classic", "World Elite", "Platinum", "Gold", "Privilege"].map((tier) => [
        `${id} ${tier}`,
        cardBrand(b, tier),
      ])
    )
  ),
  ...Object.fromEntries(localBrands.map((b, i) => [`local ${i}`, b])),
};
