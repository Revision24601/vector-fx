import { isSupportedCurrency } from "./currencies";

/** What the app needs to know about the traveller's own cards. Kept on the device. */
export interface Settings {
  homeCurrency: string;
  /** Foreign transaction fee on the credit card, in percent. */
  cardFeePct: number;
  /** Foreign transaction fee on the debit card used at ATMs, in percent. */
  debitFeePct: number;
  /** What the traveller's own bank charges per foreign withdrawal, in home currency. */
  bankAtmFee: number;
  /** Does the card still charge its fee when the terminal converts the purchase? */
  feeAppliesToDcc: boolean;
}

/** Only what the traveller changed, so better defaults still reach everyone else. */
export type SavedSettings = Partial<Settings>;

const DEFAULT_HOME = "CAD";

interface FeeDefaults {
  cardFeePct: number;
  debitFeePct: number;
  bankAtmFee: number;
  cardHint: string;
  debitHint: string;
  bankHint: string;
}

/** Starting fees by home currency. Hints say where each one comes from. */
export function feeDefaults(homeCurrency: string): FeeDefaults {
  if (homeCurrency === "CAD") {
    return {
      cardFeePct: 2.5,
      debitFeePct: 2.5,
      bankAtmFee: 5,
      cardHint: "Most Canadian cards charge 2.5%. No-fee cards charge 0%.",
      debitHint: "Canadian banks charge up to 3.5%. Check yours.",
      bankHint: "Canadian banks charge up to $5 for each withdrawal abroad.",
    };
  }
  if (homeCurrency === "USD") {
    return {
      cardFeePct: 3,
      debitFeePct: 3,
      bankAtmFee: 5,
      cardHint: "US cards that charge a fee usually charge 3%. Many charge 0%.",
      debitHint: "Our starting guess. Check your bank's fee list.",
      bankHint: "Our starting guess. Check your bank's fee list.",
    };
  }
  return {
    cardFeePct: 2.5,
    debitFeePct: 2.5,
    bankAtmFee: 0,
    cardHint: "Our starting guess. Check your card's terms.",
    debitHint: "Our starting guess. Check your bank's fee list.",
    bankHint: "We don't have a figure. Enter what your bank charges.",
  };
}

export function resolveSettings(saved: SavedSettings): Settings {
  const homeCurrency = saved.homeCurrency ?? DEFAULT_HOME;
  const { cardFeePct, debitFeePct, bankAtmFee } = feeDefaults(homeCurrency);
  return {
    homeCurrency,
    cardFeePct: saved.cardFeePct ?? cardFeePct,
    debitFeePct: saved.debitFeePct ?? debitFeePct,
    bankAtmFee: saved.bankAtmFee ?? bankAtmFee,
    feeAppliesToDcc: saved.feeAppliesToDcc ?? true,
  };
}

/** A new home currency means new cards, so fees entered for the old ones go. */
export function changeHomeCurrency(saved: SavedSettings, homeCurrency: string): SavedSettings {
  return { homeCurrency, feeAppliesToDcc: saved.feeAppliesToDcc };
}

/** Reads stored JSON, dropping anything missing, damaged or out of range. */
export function parseSaved(json: string | null): SavedSettings {
  let raw: unknown;
  try {
    raw = JSON.parse(json ?? "{}");
  } catch {
    return {};
  }
  if (typeof raw !== "object" || raw === null) return {};
  const r = raw as Record<string, unknown>;
  const number = (v: unknown, max: number) =>
    typeof v === "number" && v >= 0 && v <= max ? v : undefined;
  return {
    homeCurrency:
      typeof r.homeCurrency === "string" && isSupportedCurrency(r.homeCurrency)
        ? r.homeCurrency
        : undefined,
    cardFeePct: number(r.cardFeePct, 20),
    debitFeePct: number(r.debitFeePct, 20),
    bankAtmFee: number(r.bankAtmFee, 1e7),
    feeAppliesToDcc: typeof r.feeAppliesToDcc === "boolean" ? r.feeAppliesToDcc : undefined,
  };
}
