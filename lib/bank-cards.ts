/**
 * Personal credit cards by bank. Canada only for now.
 *
 * Most come from lib/data/ca-cards.json, a copy of the Government of Canada's
 * list made by scripts/collect-ca-cards.ts. That list has gaps and can lag
 * behind the banks, so this file adds the missing cards and corrects the rest
 * from each company's own site. Where the two disagree, the bank wins.
 */
import { bankBrands, type CardBrand } from "./card-brands";
import type { Source } from "./country-facts";
import list from "./data/ca-cards.json";

const CHECKED = "2026-12-28";

export type CardNetwork = "visa" | "mastercard" | "amex";

export interface BankCard {
  id: string;
  /** In full, such as "RBC Avion Visa Infinite". */
  name: string;
  /** To go under the bank's name, such as "Avion Visa Infinite". */
  shortName: string;
  network: CardNetwork;
  /** Percent. 0 means no fee, null means we couldn't confirm it. */
  foreignFeePct: number | null;
  /** For the main cardholder. 0 means no fee, null means we couldn't confirm it. */
  annualFee: number | null;
  /** A change the bank has announced. */
  nextAnnualFee?: { amount: number; from: string };
  /** What the card is billed in, which is also the annual fee's currency. */
  currency: string;
  note?: string;
  url: string;
  source: Source;
  /** For a note or an announced fee that comes from somewhere else. */
  noteSource?: Source;
}

export interface Bank {
  id: string;
  name: string;
  brand: CardBrand;
  cards: BankCard[];
}

const src = (name: string, url: string): Source => ({ name, url, checked: CHECKED });

/** Canada.ca asks for the title, the author and a link to the original. */
export const cardListSource: Source = {
  name: "Credit Card Comparison Tool, Financial Consumer Agency of Canada",
  url: "https://itools-ioutils.fcac-acfc.gc.ca/CCCT-OCCC/SearchFilter-eng.aspx",
  checked: list.collected,
};

/** The six biggest banks, then A to Z. `listedAs` is the name in the government list. */
const banks: { id: string; name: string; listedAs?: string }[] = [
  { id: "rbc", name: "RBC", listedAs: "Royal Bank of Canada" },
  { id: "td", name: "TD", listedAs: "The Toronto-Dominion Bank" },
  // Listed as "Scotiabank" with 2 of its 18 cards, so all 18 are entered below instead.
  { id: "scotiabank", name: "Scotiabank" },
  { id: "bmo", name: "BMO", listedAs: "BMO Bank of Montreal" },
  { id: "cibc", name: "CIBC", listedAs: "CIBC" },
  { id: "national-bank", name: "National Bank", listedAs: "National Bank of Canada" },
  { id: "amex", name: "American Express", listedAs: "Amex Bank of Canada" },
  { id: "brim", name: "Brim" },
  { id: "canadian-tire", name: "Canadian Tire Bank" },
  { id: "capital-one", name: "Capital One", listedAs: "Capital One Bank" },
  { id: "coast-capital", name: "Coast Capital", listedAs: "Coast Capital Savings" },
  { id: "desjardins", name: "Desjardins", listedAs: "Desjardins" },
  { id: "envision", name: "Envision Financial", listedAs: "Envision Financial" },
  { id: "home-trust", name: "Home Trust" },
  { id: "island-savings", name: "Island Savings", listedAs: "Island Savings" },
  { id: "mbna", name: "MBNA", listedAs: "MBNA is a division of The Toronto-Dominion Bank" },
  { id: "neo", name: "Neo" },
  { id: "pc-financial", name: "PC Financial" },
  { id: "rogers", name: "Rogers Bank" },
  { id: "tangerine", name: "Tangerine", listedAs: "Tangerine Bank" },
  { id: "valley-first", name: "Valley First", listedAs: "Valley First" },
  { id: "wealthsimple", name: "Wealthsimple" },
];

/** Issuers in the government list that we enter by hand instead. */
export const replacedIssuers = ["Scotiabank"];

interface OwnCard {
  name: string;
  /** Percent, or null when the company doesn't state it. */
  fx: number | null;
  annual: number | null;
  url: string;
  source: Source;
  note?: string;
  noteSource?: Source;
  currency?: string;
}

const scotiaFees = src(
  "Scotiabank credit card fees",
  "https://www.scotiabank.com/ca/en/personal/credit-cards/fees.html"
);
const scotia = (name: string, fx: number, annual: number, page: string): OwnCard => ({
  name,
  fx,
  annual,
  url: `https://www.scotiabank.com/ca/en/personal/credit-cards/${page}.html`,
  source: scotiaFees,
});

const cibcFees = src(
  "CIBC summary of rates and fees",
  "https://www.cibc.com/content/dam/cibc-public-assets/personal-banking/credit-cards/documents/cibc-creditcard-annual-interest-rate-fees-11995-en.pdf"
);
const cibcStudent = (name: string, page: string): OwnCard => ({
  name,
  fx: 2.5,
  annual: 0,
  url: `https://www.cibc.com/en/personal-banking/credit-cards/all-credit-cards/${page}.html`,
  source: cibcFees,
});

const rbcAgreement = src(
  "RBC credit card agreement",
  "https://www.rbcroyalbank.com/credit-cards/cardholders/additional-documents/rbc-credit-card-agreement-changes-1125.pdf"
);

const neoFees = src(
  "Neo disclosure statement and fee schedule",
  "https://static.production.neofinancial.com/marketing-web/legal/en-CA/neo-financial-mastercard-disclosure-statement-and-fee-schedule-except-quebec-septembe-1-2026.pdf"
);
const neo = (name: string, annual: number, page: string): OwnCard => ({
  name,
  fx: 3,
  annual,
  url: `https://www.neofinancial.com/${page}`,
  source: neoFees,
  note: "Neo says its Grow membership, $14.99 a month, refunds this foreign fee.",
  noteSource: src("Neo Grow membership", "https://www.neofinancial.com/blog/neo-grow-membership"),
});

const rogersFees = src(
  "Rogers Bank disclosure summary",
  "https://www.rogersbank.com/legaldocs/en/Disclosure.pdf"
);
const rogers = (name: string, fx: number, annual: number, page: string): OwnCard => ({
  name,
  fx,
  annual,
  url: `https://www.rogersbank.com/en/${page}_mastercard_details`,
  source: rogersFees,
});

const pcFaq = src(
  "PC Financial",
  "https://www.pcfinancial.ca/en/learning-hub/faqs/pc-mastercard-101/what-is-the-foreign-currency-conversion-charge-on-my-presidents-choice-financial-mastercard/"
);
const pc = (name: string, annual: number, page = ""): OwnCard => ({
  name,
  fx: null,
  annual,
  url: `https://www.pcfinancial.ca/en/credit-cards/${page}`,
  source: pcFaq,
  note: "PC Financial says it charges a foreign fee. The amount is in the card's disclosure summary.",
});

const brim = (name: string, annual: number): OwnCard => ({
  name,
  fx: 1.5,
  annual,
  url: "https://brimfinancial.com/credit-cards",
  source: src("Brim Financial", "https://brimfinancial.com/credit-cards"),
});

const triangle = (name: string, page: string): OwnCard => ({
  name,
  fx: 2.5,
  annual: 0,
  url: `https://www.ctfs.com/content/ctfs3/en/${page}.html`,
  source: src("Canadian Tire Bank", `https://www.ctfs.com/content/ctfs3/en/${page}.html`),
});

const wealthsimple = (name: string, page: string): OwnCard => {
  const url = `https://www.wealthsimple.com/en-ca/${page}`;
  return {
    name,
    fx: 0,
    annual: 240,
    url,
    source: src("Wealthsimple", url),
    note: "Charged as $20 a month. Wealthsimple waives it with $100,000 in assets, or $4,000 a month in direct deposits.",
  };
};

/** Cards the government list leaves out, from each company's own site. */
const ownCards: Record<string, OwnCard[]> = {
  rbc: [
    {
      name: "RBC ION+ Visa",
      fx: 2.5,
      annual: 48,
      url: "https://www.rbcroyalbank.com/credit-cards/rewards/rbc-ion-plus-visa.html",
      source: rbcAgreement,
    },
    {
      name: "RBC Visa Platinum",
      fx: 2.5,
      annual: 0,
      url: "https://www.rbcroyalbank.com/credit-cards/no-fee/rbc-visa-platinum.html",
      source: rbcAgreement,
    },
  ],
  scotiabank: [
    scotia("Scotiabank Passport Visa Infinite +", 0, 150, "visa/passport-infinite-card"),
    scotia("Scotiabank Passport Visa Infinite Privilege", 0, 599, "visa/passport-infinite-privilege-card"),
    scotia("Scotiabank Gold American Express", 0, 120, "american-express/gold-card"),
    scotia("Scotiabank Platinum American Express", 0, 399, "american-express/platinum-card"),
    scotia("Scotiabank American Express", 2.5, 0, "american-express/no-fee-amex-card"),
    scotia(
      "Scotiabank American Express for Students",
      2.5,
      0,
      "american-express/student-scotiabank-american-express-card"
    ),
    scotia("Scotia Momentum Visa Infinite +", 2.5, 120, "visa/momentum-infinite-card"),
    scotia("Scotia Momentum Visa", 2.5, 49, "visa/momentum-cash-back-card"),
    scotia("Scotia Momentum Visa for Students", 2.5, 49, "visa/student-momentum-cash-back-card"),
    scotia("Scotia Momentum No-Fee Visa", 2.5, 0, "visa/momentum-no-fee-card"),
    scotia("Scotia Momentum No-Fee Visa for Students", 2.5, 0, "visa/student-scotia-momentum-no-fee-visa"),
    scotia("Scotia Momentum Mastercard", 2.5, 0, "mastercard/momentum-card"),
    scotia("Scotiabank Scene+ Visa", 2.5, 0, "visa/scene-card"),
    scotia("Scotiabank Scene+ Visa for Students", 2.5, 0, "visa/scene-student-card"),
    scotia("Scotiabank Value Visa", 2.5, 29, "visa/value-card"),
    scotia("Scotiabank Value Visa for Students", 2.5, 29, "visa/student-value-card"),
    scotia("ScotiaGold Passport Visa", 2.5, 110, "visa/scotiagold-passport-card"),
    { ...scotia("Scotiabank U.S. Dollar Visa", 2.5, 35, "visa/us-card"), currency: "USD" },
  ],
  cibc: [
    cibcStudent("CIBC Adapta Mastercard for Students", "adapta-mastercard-for-students"),
    cibcStudent("CIBC Aeroplan Visa for Students", "aeroplan-visa-for-students"),
    cibcStudent("CIBC Aventura Visa for Students", "aventura-visa-for-students"),
    cibcStudent("CIBC Classic Visa for Students", "classic-visa-for-students"),
  ],
  "national-bank": [
    {
      name: "mycredit Mastercard",
      fx: 2.5,
      annual: 0,
      url: "https://www.nbc.ca/personal/mastercard-credit-cards/my-credit.html",
      source: src(
        "National Bank",
        "https://www.nbc.ca/personal/help-centre/credit-card/fees-rates-limits/fees-foreign-currency-credit-card.html"
      ),
    },
  ],
  brim: [brim("Brim Standard", 0), brim("Brim World Elite", 89)],
  "canadian-tire": [
    triangle("Triangle Mastercard", "cards"),
    triangle("Triangle World Elite Mastercard", "triangle-world-elite-mastercard"),
  ],
  "home-trust": [
    {
      name: "Home Trust Preferred Visa",
      fx: 0,
      annual: 0,
      url: "https://www.hometrust.ca/en/credit-cards/preferred-visa-card",
      source: src("Home Trust", "https://www.hometrust.ca/en/credit-cards/preferred-visa-card"),
      note: "Not available in Quebec.",
    },
    {
      name: "Home Trust Secured Visa",
      fx: null,
      annual: null,
      url: "https://www.hometrust.ca/en/credit-cards",
      source: src("Home Trust", "https://www.hometrust.ca/en/credit-cards"),
      note: "Home Trust's own pages disagree about this card's fees, so ask before you apply.",
    },
  ],
  neo: [
    neo("Neo Mastercard", 0, "credit-cards/neo-mastercard"),
    neo("Neo World Mastercard", 0, "credit"),
    neo("Neo World Elite Mastercard", 149, "credit-cards/neo-world-elite-mastercard"),
    neo("Cathay World Elite Mastercard", 180, "credit-cards/cathay-world-elite-mastercard"),
    neo("United Neo World Elite Mastercard", 89, "credit-cards/neo-united-mastercard"),
  ],
  "pc-financial": [
    pc("PC Mastercard", 0, "pc-mastercard/"),
    pc("PC World Mastercard", 0, "world-mastercard/"),
    pc("PC World Elite Mastercard", 0, "world-elite/"),
    pc("PC Insiders World Elite Mastercard", 120),
  ],
  rogers: [
    rogers("Rogers Red Mastercard", 2.5, 0, "rogers_red"),
    rogers("Rogers Red World Mastercard", 2.5, 0, "rogers_red_world"),
    rogers("Rogers Red World Elite Mastercard", 2.5, 0, "rogers_red_worldelite"),
    rogers("Rogers Red World Legend Mastercard", 0, 495, "rogers_red_worldlegend"),
  ],
  wealthsimple: [
    wealthsimple("Wealthsimple Visa Infinite +", "wealthsimple-visa-infinite-card"),
    wealthsimple("Wealthsimple Visa Infinite Privilege", "wealthsimple-visa-infinite-privilege-card"),
  ],
};

const amexCards = src(
  "American Express",
  "https://www.americanexpress.com/ca/en/credit-cards/all-cards/"
);
const quicksilverNote = "Capital One says this covers purchases made outside Canada.";

/** Fixes and additions to cards in the government list, by name. */
export const corrections: Record<string, Partial<BankCard>> = {
  // The government list still showed 2.5% eight weeks after BMO dropped the fee.
  "BMO eclipse Visa Infinite Privilege": {
    foreignFeePct: 0,
    note: "BMO dropped the foreign fee on this card on 2 November 2026.",
    source: src("BMO credit card fees", "https://www.bmo.com/pdf/product_transfer_cob_en.pdf"),
  },
  // Listed as "No fee", but the issuer only says that about US purchases.
  "Coast Capital Collabria US Dollar Mastercard": {
    foreignFeePct: null,
    note: "No foreign fee on US purchases. We couldn't confirm the fee in other currencies.",
    source: src(
      "Collabria",
      "https://www.collabriacreditcards.ca/affiliate_coast-capital-savings/personal-cards/pc81/card_national-us-dollar-mastercard"
    ),
  },
  "Capital One Quicksilver World Elite Mastercard": { note: quicksilverNote },
  "Capital One Quicksilver World Mastercard": { note: quicksilverNote },
  "American Express Aeroplan": {
    nextAnnualFee: { amount: 150, from: "2027-01-12" },
    noteSource: amexCards,
  },
  "American Express Aeroplan Reserve": {
    nextAnnualFee: { amount: 799, from: "2027-01-12" },
    noteSource: amexCards,
  },
  "Marriott Bonvoy American Express": {
    nextAnnualFee: { amount: 150, from: "2027-02-09" },
    noteSource: amexCards,
  },
  "CIBC Aeroplan Visa Infinite": {
    nextAnnualFee: { amount: 159, from: "2027-01-12" },
    source: cibcFees,
  },
  "CIBC Aeroplan Visa Infinite Privilege": {
    nextAnnualFee: { amount: 699, from: "2027-01-12" },
    source: cibcFees,
  },
};

/** One spelling for everything, without "Card" or the notes that only tell twins apart. */
export function tidyName(name: string): string {
  return name
    .replace(/\((Quebec|Charge Card|Credit Card)\)/gi, "")
    .replace(/MasterCard/g, "Mastercard")
    .replace(/VISA/g, "Visa")
    .replace(/ from American Express$/, "")
    .replace(/ Mastercard National Bank$/, " Mastercard")
    .replace(/^(?!The )(.+?)(?: Credit)? Card(?= for Students| \(|\s*$)/i, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

const prefixes: Record<string, string[]> = {
  scotiabank: ["Scotiabank", "Scotia"],
  "coast-capital": ["Coast Capital Collabria"],
};

/** Drops the bank's name, unless that leaves only "Mastercard". */
function shorten(name: string, bank: { id: string; name: string }): string {
  for (const prefix of prefixes[bank.id] ?? [bank.name]) {
    const rest = name.startsWith(`${prefix} `) ? name.slice(prefix.length + 1) : null;
    if (rest && !/^(Visa|Mastercard)$/.test(rest)) return rest;
  }
  return name;
}

/** For the few names that don't say, such as "Syncro". */
const usualNetwork: Record<string, CardNetwork> = {
  amex: "amex",
  brim: "mastercard",
  "national-bank": "mastercard",
  tangerine: "mastercard",
};

function networkOf(name: string, bankId: string): CardNetwork {
  if (/visa/i.test(name)) return "visa";
  if (/mastercard/i.test(name)) return "mastercard";
  if (/american express/i.test(name)) return "amex";
  const usual = usualNetwork[bankId];
  if (!usual) throw new Error(`Which network is ${name}?`);
  return usual;
}

type Unfinished = Omit<BankCard, "shortName" | "network">;

function fromList(issuer: string): Unfinished[] {
  return list.cards
    .filter((card) => card.issuer === issuer && !/business|prepaid/i.test(card.name))
    .map((card) => {
      const name = tidyName(card.name);
      return {
        id: card.id,
        name,
        foreignFeePct: card.foreignFeePct,
        annualFee: card.annualFee,
        currency: card.currency,
        url: card.url,
        source: cardListSource,
        ...corrections[name],
      };
    });
}

function fromCompany(bankId: string): Unfinished[] {
  return (ownCards[bankId] ?? []).map((card) => ({
    id: card.name,
    name: card.name,
    foreignFeePct: card.fx,
    annualFee: card.annual,
    currency: card.currency ?? "CAD",
    note: card.note,
    noteSource: card.noteSource,
    url: card.url,
    source: card.source,
  }));
}

const canada: Bank[] = banks.map((bank) => {
  const seen = new Set<string>();
  const cards = [...(bank.listedAs ? fromList(bank.listedAs) : []), ...fromCompany(bank.id)]
    // Quebec versions, and charge and credit versions, of the same card at the same price.
    .filter((card) => {
      const key = [card.name, card.foreignFeePct, card.annualFee].join("|");
      return !seen.has(key) && seen.add(key);
    })
    .map((card) => ({
      ...card,
      shortName: shorten(card.name, bank),
      network: networkOf(card.name, bank.id),
      note:
        card.note ??
        (card.currency === "USD"
          ? "Billed in US dollars, so purchases in US dollars aren't converted."
          : undefined),
    }))
    .sort((a, b) => a.shortName.localeCompare(b.shortName, "en", { sensitivity: "base" }));
  return { id: bank.id, name: bank.name, brand: bankBrands[bank.id], cards };
});

/** Empty for countries whose banks we don't cover yet. */
export function getBanks(countryCode: string): Bank[] {
  return countryCode === "CA" ? canada : [];
}

const byId = new Map(canada.flatMap((bank) => bank.cards.map((card) => [card.id, card] as const)));

/** Undefined once a card has left the list. */
export function findBankCard(id: string): BankCard | undefined {
  return byId.get(id);
}

/** The annual fee on a date, and any change still to come. Dates are "2027-01-12". */
export function annualFeeOn(
  card: BankCard,
  today: string
): { fee: number | null; next: BankCard["nextAnnualFee"] } {
  const next = card.nextAnnualFee;
  return next && today >= next.from
    ? { fee: next.amount, next: undefined }
    : { fee: card.annualFee, next };
}
