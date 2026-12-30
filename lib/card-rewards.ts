/**
 * What each Canadian card gives back, from each company's own page.
 *
 * Bonus rates often stop at a yearly or monthly limit, which isn't tracked.
 *
 * Most banks tie a bonus to the kind of shop, wherever it is. Amex and some of
 * BMO's cards only pay theirs in Canada. Where we couldn't tell, the bonus is
 * left out abroad, so an alert never promises too much.
 */
import type { PlaceKind } from "./alerts/check-in";
import { getBanks } from "./bank-cards";
import type { Source } from "./country-facts";

const CHECKED = "2026-12-28";
const src = (name: string, url: string, checked = CHECKED): Source => ({ name, url, checked });

/** For each dollar spent. `other` is the everyday rate, which a missing kind earns. */
export type Earns = { other: number } & Partial<Record<PlaceKind, number>>;

export interface Points {
  name: string;
  /** Rough value of one point, in Canadian cents. */
  cents: number;
  /** Where that comes from, in words. */
  basis: string;
  source: Source;
  note?: string;
}

export interface CardRewards {
  /** Percent for cash back, points for points cards. */
  earns: Earns;
  /** Missing for cash back. */
  points?: Points;
  /** Bonuses that stop at the border: all of them, or only these kinds. */
  canadaOnly?: true | PlaceKind[];
  /** What any purchase in another currency earns, when that's a rate of its own. */
  foreign?: number;
  usd?: number;
  note?: string;
  source: Source;
}

/** Points with a fixed price: this many points for this many dollars. */
const fixed = (
  name: string,
  points: number,
  dollars: number,
  as: string,
  source: Source,
  note?: string
): Points => ({
  name,
  cents: (dollars * 100) / points,
  basis: `${points.toLocaleString("en-CA")} points get you $${dollars} ${as}`,
  source,
  note,
});

/** Airline and hotel points have no fixed price, so these use one published estimate. */
const estimate = (name: string, cents: number): Points => ({
  name,
  cents,
  basis: "Prince of Travel's estimate for December 2026",
  source: src("Prince of Travel", "https://princeoftravel.com/points-valuations/"),
});

const rbc = (page: string) => src("RBC", `https://www.rbcroyalbank.com/credit-cards/${page}.html`);
const cardList = src(
  "Credit Card Comparison Tool, Financial Consumer Agency of Canada",
  "https://itools-ioutils.fcac-acfc.gc.ca/CCCT-OCCC/SearchFilter-eng.aspx"
);
const pcRates = src(
  "PC Financial",
  "https://www.pcfinancial.ca/en/legal-stuff/pc-optimum-points-earning-rates-2023/"
);
const brimCards = src("Brim Financial", "https://brimfinancial.com/credit-cards");
const triangleCards = src("Canadian Tire Bank", "https://www.ctfs.com/content/ctfs3/en/cards.html");
const movable = "Prince of Travel counts them as about 2 cents if you move them to an airline.";

const membership = fixed(
  "Membership Rewards points",
  1000,
  10,
  "as a statement credit",
  src("American Express", "https://www.americanexpress.com/canada/greencard"),
  movable
);
const avion = fixed("Avion points", 100, 1, "of travel", rbc("travel/rbc-avion-visa-infinite"), movable);
const avionBasic = fixed("Avion points", 1400, 10, "in gift cards", rbc("rewards/rbc-ion-plus-visa"));
const moi = fixed("Moi points", 500, 4, "in stores", rbc("moi"));
const more = fixed(
  "More Rewards points",
  10000,
  15,
  "of groceries",
  src("Milesopedia", "https://milesopedia.com/en/loyalty-program/more-rewards/")
);
const westjet = fixed("WestJet points", 55000, 550, "of travel", rbc("all-credit-cards"));
const td = fixed(
  "TD Rewards points",
  200,
  1,
  "of travel on Expedia for TD",
  src(
    "TD",
    "https://www.td.com/ca/en/personal-banking/products/credit-cards/travel-rewards/first-class-travel-visa-infinite-card"
  )
);
const scene = fixed(
  "Scene+ points",
  10000,
  100,
  "of travel, groceries or dining",
  src("Scotiabank", "https://www.scotiabank.com/ca/en/personal/credit-cards/visa/scotiagold-passport-card.html")
);
const bmo = fixed(
  "BMO Rewards points",
  150,
  1,
  "of travel",
  src("BMO", "https://www.bmo.com/en-ca/main/personal/credit-cards/bmo-eclipse-visa-infinite-privilege/")
);
const blue = fixed("Blue Points", 1500, 10, "in stores", src("BMO", "https://www.bmo.com/bluerewardsworldelite"));
const adapta = fixed(
  "Adapta Points",
  1500,
  10,
  "off your balance",
  src("CIBC", "https://www.cibc.com/en/personal-banking/credit-cards/all-credit-cards/adapta-mastercard.html")
);
const nationalBank = fixed(
  "National Bank points",
  10000,
  83,
  "in travel discounts",
  src("National Bank", "https://www.nbc.ca/personal/mastercard-credit-cards/world-elite.html")
);
const mbna = fixed(
  "MBNA points",
  20000,
  165,
  "cash back, roughly",
  src("MBNA", "https://www.mbna.ca/en/credit-cards/rewards/mbna-rewards-world-elite-mastercard")
);
const mbnaBasic = fixed(
  "MBNA points",
  5000,
  25,
  "cash back",
  src("MBNA", "https://www.mbna.ca/en/credit-cards/rewards/mbna-rewards-mastercard")
);
const flex = fixed(
  "Flex Rewards points",
  100,
  1,
  "as a statement credit",
  src(
    "Cornerstone Credit Union",
    "https://www.cornerstonecu.com/en/borrowing/credit-cards/personal-credit-cards",
    "2026-12-30"
  )
);
const optimum = fixed("PC Optimum points", 10000, 10, "of groceries", pcRates);
const brim = fixed("Brim points", 100, 1, "off your balance", brimCards);
const amazon = fixed("Amazon points", 2000, 20, "on Amazon.ca", cardList);
const aventura = estimate("Aventura Points", 1);
const aeroplan = estimate("Aeroplan points", 2);
const avios = estimate("Avios", 2);
const viporter = estimate("VIPorter points", 1.5);
const marriott = estimate("Marriott Bonvoy points", 0.8);
const hilton = estimate("Hilton Honors points", 0.7);
const asiaMiles = estimate("Asia Miles", 1.5);
const united = estimate("United miles", 1.6);

/** Without a source, it's the card's own page. */
type Entry = Omit<CardRewards, "source"> & { source?: Source };
type Extra = Omit<Entry, "earns" | "points">;
const cash = (earns: Earns, extra: Extra = {}): Entry => ({ earns, ...extra });
const pts = (points: Points, earns: Earns, extra: Extra = {}): Entry => ({ earns, points, ...extra });
const none = cash({ other: 0 }, { note: "This card has no rewards." });

const unclear = "We couldn't tell if the higher rates count abroad, so alerts there leave them out.";
const bonusDollars = "Paid in BONUSDOLLARS, worth $1 each.";
const rogers = "2% if you have a Rogers, Fido, Comwave or Shaw service.";
const chosen = (rate: string) =>
  `Earns ${rate} in the categories you picked with Tangerine. We can't see which, so alerts leave them out unless you change these.`;
const loblaw = (points: number) =>
  pts(
    optimum,
    { other: 10 },
    { source: pcRates, note: `Earns ${points} at Loblaw stores, such as No Frills and Real Canadian Superstore.` }
  );

const cibcAdapta = pts(
  adapta,
  { other: 1 },
  { note: "Earns 1.5 in the three categories you spend the most in each month." }
);
const cibcAeroplan = pts(aeroplan, { groceries: 1, gas: 1, other: 0.67 }, { note: "Earns 1 on Air Canada." });
const cibcAventura = pts(aventura, { groceries: 1, gas: 1, other: 0.5 });
const cibcAventuraGold = pts(
  aventura,
  { groceries: 1.5, gas: 1.5, other: 1 },
  { note: "Earns 2 on travel booked through CIBC." }
);
const cibcDividend = cash(
  { groceries: 2, gas: 1, transit: 1, dining: 1, other: 0.5 },
  { canadaOnly: ["transit"] }
);
const momentum = cash({ groceries: 2, gas: 2, transit: 2, other: 1 });
const momentumNoFee = cash({ groceries: 1, gas: 1, transit: 1, other: 0.5 });
const sceneVisa = pts(
  scene,
  { other: 1 },
  { note: "Earns 2 at Sobeys, Safeway, Foodland and other partners." }
);
const scotiaAmex = pts(
  scene,
  { groceries: 2, dining: 2, gas: 2, transit: 2, other: 1 },
  { note: "Earns 3 at Sobeys, Safeway, FreshCo and Foodland." }
);
const wealthsimple = cash(
  { other: 2 },
  { foreign: 0, note: "Only purchases in Canadian dollars earn cash back." }
);

/** The same six cards, sold by four credit unions. */
const collabria: Record<string, Entry> = {
  "Cash Back Mastercard": pts(flex, { groceries: 1, gas: 1, transit: 1, other: 0.5 }),
  "Cash Back World Elite Mastercard": pts(flex, { groceries: 4, transit: 4, dining: 2, other: 1 }),
  "Centra Gold Mastercard": pts(flex, { other: 1 }),
  "Classic Mastercard": none,
  "US Dollar Mastercard": pts(
    flex,
    { other: 0.35 },
    {
      note: "Earns half a point for each US dollar, which is about 0.35 for each Canadian dollar. This card can't swap points for a statement credit, so they may be worth less.",
    }
  ),
  "World Mastercard": pts(flex, { groceries: 3, dining: 2, other: 1 }),
};

/** By bank, then by the card's name in lib/bank-cards.ts. */
export const cardRewards: Record<string, Record<string, Entry>> = {
  rbc: {
    "RBC Avion Visa Infinite": pts(avion, { travel: 1.25, other: 1 }),
    "RBC Avion Visa Infinite Privilege": pts(avion, { other: 1.25 }),
    "RBC Avion Visa Platinum": pts(avion, { other: 1 }),
    "RBC British Airways Visa Infinite": pts(
      avios,
      { dining: 2, other: 1 },
      { note: "Earns 3 on British Airways flights." }
    ),
    "RBC Cash Back Mastercard": cash(
      { groceries: 2, gas: 1, transit: 1, other: 0.5 },
      { source: rbc("all-credit-cards") }
    ),
    "RBC Cash Back Preferred World Elite Mastercard": cash({
      groceries: 3,
      dining: 3,
      gas: 3,
      transit: 3,
      other: 1,
    }),
    "RBC ION Visa": pts(avionBasic, { groceries: 1.5, gas: 1.5, transit: 1.5, other: 1 }),
    "RBC ION+ Visa": pts(avionBasic, { groceries: 3, dining: 3, gas: 3, transit: 3, other: 1 }),
    "moi RBC Visa": pts(
      moi,
      { dining: 2, gas: 2, other: 1 },
      { note: "Earns 1 more at Metro, Jean Coutu, Brunet and Première Moisson in Quebec if you also scan your Moi card." }
    ),
    "More Rewards RBC Visa": pts(
      more,
      { dining: 5, gas: 5, other: 3 },
      { note: "Earns 5 at More Rewards partners, such as Save-On-Foods." }
    ),
    "More Rewards RBC Visa Infinite": pts(
      more,
      { dining: 8, gas: 8, other: 4 },
      { note: "Earns 8 at More Rewards partners, such as Save-On-Foods." }
    ),
    "RBC U.S. Dollar Visa Gold": pts(
      avionBasic,
      { other: 0.7 },
      { note: "Earns 1 point for each US dollar, which is about 0.7 for each Canadian dollar." }
    ),
    "RBC Visa Classic Low Rate Option": none,
    "RBC Visa Platinum": none,
    "WestJet RBC Mastercard": pts(
      westjet,
      { dining: 1.5, other: 1 },
      { source: rbc("all-credit-cards"), note: "Earns 1.5 on WestJet flights." }
    ),
    "WestJet RBC World Elite Mastercard": pts(
      westjet,
      { groceries: 2, gas: 2, transit: 2, other: 1.5 },
      { source: rbc("all-credit-cards"), note: "Earns 2 on WestJet flights." }
    ),
  },
  td: {
    "TD Aeroplan Visa Infinite": pts(
      aeroplan,
      { groceries: 1.5, gas: 1.5, other: 1 },
      { note: "Earns 1.5 on Air Canada and at Hyatt." }
    ),
    "TD Aeroplan Visa Infinite Privilege": pts(
      aeroplan,
      { groceries: 1.5, gas: 1.5, transit: 1.5, dining: 1.5, travel: 1.5, other: 1.25 },
      { note: "Earns 2 on Air Canada and at Hyatt." }
    ),
    "TD Aeroplan Visa Platinum": pts(
      aeroplan,
      { groceries: 1, gas: 1, other: 0.67 },
      { note: "Earns 1 on Air Canada." }
    ),
    "TD Cash Back Visa": cash({ groceries: 1, gas: 1, transit: 1, other: 0.5 }),
    "TD Cash Back Visa Infinite": cash({ groceries: 3, gas: 3, transit: 3, other: 1 }),
    "TD First Class Travel Visa Infinite": pts(
      td,
      { groceries: 6, dining: 6, transit: 6, other: 2 },
      { note: "Earns 8 on travel booked through Expedia for TD." }
    ),
    "TD Platinum Travel Visa": pts(
      td,
      { groceries: 4.5, dining: 4.5, transit: 4.5, other: 1.5 },
      { note: "Earns 6 on travel booked through Expedia for TD." }
    ),
    "TD Rewards Visa": pts(
      td,
      { groceries: 3, dining: 3, transit: 3, other: 1 },
      { note: "Earns 4 on travel booked through Expedia for TD." }
    ),
    "TD Low Rate Visa": none,
    "TD U.S. Dollar Visa": none,
  },
  scotiabank: {
    "Scotiabank Passport Visa Infinite +": pts(
      scene,
      { groceries: 2, dining: 2, transit: 2, other: 1 },
      { note: "Earns 3 at Sobeys, Safeway, Foodland and other partners." }
    ),
    "Scotiabank Passport Visa Infinite Privilege": pts(scene, { travel: 3, dining: 2, other: 1 }),
    "Scotiabank Gold American Express": pts(
      scene,
      { groceries: 5, dining: 5, gas: 3, transit: 3, other: 1 },
      { canadaOnly: true, note: "Earns 6 at Sobeys, Safeway, FreshCo and Foodland." }
    ),
    "Scotiabank Platinum American Express": pts(scene, { other: 2 }),
    "Scotiabank American Express": scotiaAmex,
    "Scotiabank American Express for Students": scotiaAmex,
    "Scotia Momentum Visa Infinite +": cash({ groceries: 4, gas: 2, transit: 2, other: 1 }),
    "Scotia Momentum Visa": momentum,
    "Scotia Momentum Visa for Students": momentum,
    "Scotia Momentum No-Fee Visa": momentumNoFee,
    "Scotia Momentum No-Fee Visa for Students": momentumNoFee,
    "Scotia Momentum Mastercard": cash({ groceries: 1, gas: 1, other: 0.5 }),
    "Scotiabank Scene+ Visa": sceneVisa,
    "Scotiabank Scene+ Visa for Students": sceneVisa,
    "ScotiaGold Passport Visa": pts(scene, { other: 1 }),
    "Scotiabank Value Visa": none,
    "Scotiabank Value Visa for Students": none,
    "Scotiabank U.S. Dollar Visa": none,
  },
  bmo: {
    "BMO Ascend World Elite Mastercard": pts(bmo, { travel: 5, dining: 3, other: 1 }),
    "BMO Blue Rewards Mastercard": pts(
      blue,
      { groceries: 1, gas: 1, other: 0.5 },
      { canadaOnly: true, note: `Earns 5 at Blue Rewards partners. ${unclear}` }
    ),
    "BMO Blue Rewards World Elite Mastercard": pts(
      blue,
      { groceries: 2, gas: 2, other: 1 },
      { canadaOnly: true, note: `Earns 10 at Blue Rewards partners. ${unclear}` }
    ),
    "BMO CashBack Mastercard": cash({ groceries: 3, other: 0.5 }, { canadaOnly: true }),
    "BMO CashBack World Elite Mastercard": cash(
      { groceries: 5, transit: 4, gas: 3, other: 1 },
      { canadaOnly: true }
    ),
    "BMO eclipse rise Visa": pts(bmo, { groceries: 2.5, dining: 2.5, other: 0.5 }, { canadaOnly: true }),
    "BMO eclipse Visa Infinite": pts(
      bmo,
      { groceries: 5, dining: 5, gas: 5, transit: 5, other: 1 },
      { canadaOnly: true, note: unclear }
    ),
    "BMO eclipse Visa Infinite Privilege": pts(
      bmo,
      { groceries: 5, dining: 5, gas: 5, travel: 5, other: 1 },
      { canadaOnly: true, note: unclear }
    ),
    "BMO Preferred Rate Mastercard": none,
    "BMO U.S. Dollar Mastercard": none,
    "BMO VIPorter Mastercard": pts(
      viporter,
      { groceries: 1, dining: 1, gas: 1, transit: 1, travel: 1, other: 0.5 },
      { note: "Earns 2 on Porter." }
    ),
    "BMO VIPorter World Elite Mastercard": pts(
      viporter,
      { groceries: 2, dining: 2, gas: 2, transit: 2, travel: 2, other: 1 },
      { note: "Earns 3 on Porter." }
    ),
  },
  cibc: {
    "CIBC Adapta Mastercard": cibcAdapta,
    "CIBC Adapta Mastercard for Students": cibcAdapta,
    "CIBC Aeroplan Visa": cibcAeroplan,
    "CIBC Aeroplan Visa for Students": cibcAeroplan,
    "CIBC Aeroplan Visa Infinite": pts(
      aeroplan,
      { groceries: 1.5, gas: 1.5, other: 1 },
      { note: "Earns 1.5 on Air Canada and at Hyatt." }
    ),
    "CIBC Aeroplan Visa Infinite Privilege": pts(
      aeroplan,
      { groceries: 1.5, gas: 1.5, transit: 1.5, dining: 1.5, travel: 1.5, other: 1.25 },
      { note: "Earns 2 on Air Canada and at Hyatt." }
    ),
    "CIBC Aventura Visa": cibcAventura,
    "CIBC Aventura Visa for Students": cibcAventura,
    "CIBC Aventura Gold Visa": cibcAventuraGold,
    "CIBC Aventura Visa Infinite": cibcAventuraGold,
    "CIBC Aventura Visa Infinite Privilege": pts(
      aventura,
      { groceries: 2, gas: 2, dining: 2, transit: 2, other: 1.25 },
      { canadaOnly: ["transit"], note: "Earns 3 on travel booked through CIBC." }
    ),
    "CIBC U.S. Dollar Aventura Gold Visa": pts(
      aventura,
      { other: 0.35 },
      { note: "Earns half a point for each US dollar, which is about 0.35 for each Canadian dollar." }
    ),
    "CIBC Classic Visa": none,
    "CIBC Classic Visa for Students": none,
    "CIBC Select Visa (Low Rate)": none,
    "CIBC Costco Mastercard": cash(
      { dining: 3, gas: 2, other: 1 },
      { note: "Earns 3% on Costco gas and 2% on Costco.ca." }
    ),
    "CIBC Dividend Platinum Visa": cash(
      { groceries: 3, gas: 3, transit: 2, dining: 2, other: 1 },
      { canadaOnly: ["transit"] }
    ),
    "CIBC Dividend Visa": cibcDividend,
    "CIBC Dividend Visa for Students": cibcDividend,
    "CIBC Dividend Visa Infinite": cash(
      { groceries: 4, gas: 4, transit: 2, dining: 2, other: 1 },
      { canadaOnly: ["transit"] }
    ),
  },
  "national-bank": {
    "Allure Mastercard": cash(
      { other: 0.5 },
      { note: "National Bank also advertises up to 1% on gas and groceries, but its rules only show 0.5%." }
    ),
    "ECHO Cashback Mastercard": cash(
      { groceries: 1.5, gas: 1.5, other: 1 },
      { canadaOnly: true, note: unclear }
    ),
    "mycredit Mastercard": cash({ dining: 1, other: 0.5 }, { canadaOnly: true, note: unclear }),
    "Platinum Mastercard": pts(nationalBank, { groceries: 2, dining: 2, gas: 1.5, other: 0.67 }),
    Syncro: none,
    "World Elite Mastercard": pts(nationalBank, { groceries: 5, dining: 5, gas: 2, other: 1 }),
    "World Mastercard": pts(
      nationalBank,
      { other: 1.25 },
      { note: "Earns 2 on what you spend between $20,001 and $30,000 in a year." }
    ),
  },
  amex: {
    "American Express Aeroplan": pts(
      aeroplan,
      { dining: 1.5, other: 1 },
      { canadaOnly: true, note: "Earns 2 on Air Canada." }
    ),
    "American Express Aeroplan Reserve": pts(
      aeroplan,
      { dining: 2, other: 1.25 },
      { canadaOnly: true, note: "Earns 3 on Air Canada." }
    ),
    "American Express Cobalt": pts(
      membership,
      { dining: 5, groceries: 5, gas: 2, transit: 2, other: 1 },
      {
        canadaOnly: true,
        source: src(
          "Membership Rewards terms",
          "https://www.americanexpress.com/content/dam/amex/en-ca/benefits/rewards/membership-rewards/membership-rewards-terms-and-conditions.pdf"
        ),
      }
    ),
    "American Express Essential": none,
    "American Express Gold Rewards": pts(
      membership,
      { travel: 2, groceries: 2, gas: 2, other: 1 },
      { canadaOnly: ["groceries", "gas"] }
    ),
    "American Express Green": pts(membership, { other: 1 }),
    "Hilton Honors American Express": pts(
      hilton,
      { groceries: 4, dining: 4, gas: 4, other: 2 },
      { canadaOnly: true, note: "Earns 6 at Hilton." }
    ),
    "Marriott Bonvoy American Express": pts(
      marriott,
      { other: 2 },
      { note: "Earns 5 at Marriott Bonvoy hotels." }
    ),
    SimplyCash: cash({ groceries: 2, gas: 2, other: 1.25 }, { canadaOnly: true }),
    "SimplyCash Preferred": cash({ groceries: 4, gas: 4, other: 2 }, { canadaOnly: true }),
    "The Platinum Card": pts(
      membership,
      { dining: 2, travel: 2, other: 1 },
      { canadaOnly: ["dining"] }
    ),
  },
  brim: {
    "Brim Standard": pts(brim, { other: 0.5 }),
    "Brim World Elite": pts(brim, { other: 1 }),
  },
  "canadian-tire": {
    "Triangle Mastercard": cash(
      { groceries: 1.5, other: 0.5 },
      {
        source: triangleCards,
        note: "Paid in Canadian Tire Money. Earns 4% at Canadian Tire's own stores, and 5 cents a litre at Gas+ and Petro-Canada.",
      }
    ),
    "Triangle World Elite Mastercard": cash(
      { groceries: 3, other: 1 },
      {
        source: triangleCards,
        note: "Paid in Canadian Tire Money. Earns 4% at Canadian Tire's own stores.",
      }
    ),
  },
  "capital-one": {
    "Capital One Guaranteed Mastercard": none,
    "Capital One Guaranteed Secured Mastercard": none,
    "Capital One Quicksilver World Elite Mastercard": cash({ groceries: 3, gas: 3, other: 1 }),
    "Capital One Quicksilver World Mastercard": cash({ groceries: 3, gas: 3, other: 1 }),
  },
  "coast-capital": Object.fromEntries(
    Object.entries(collabria).map(([name, entry]) => [`Coast Capital Collabria ${name}`, entry])
  ),
  desjardins: {
    "Desjardins Bonus Visa": cash({ dining: 2, transit: 2, other: 0.5 }, { note: bonusDollars }),
    "Desjardins Cash Back Mastercard": cash({ dining: 2, transit: 2, other: 0.5 }),
    "Desjardins Cash Back Visa": cash({ dining: 2, transit: 2, other: 0.5 }),
    "Desjardins Cash Back World Elite Mastercard": cash({ groceries: 4, dining: 3, transit: 3, other: 1 }),
    "Desjardins Flexi Visa": none,
    "Desjardins Odyssey Gold Visa": cash(
      { dining: 2, transit: 2, travel: 2, other: 0.65 },
      { note: bonusDollars }
    ),
    "Desjardins Odyssey Visa Infinite Privilege": cash(
      { dining: 4, transit: 4, groceries: 3, travel: 3, other: 1.5 },
      { note: bonusDollars }
    ),
    "Desjardins Odyssey World Elite Mastercard": cash(
      { groceries: 3, dining: 3, transit: 2, travel: 2, other: 1 },
      { note: bonusDollars }
    ),
  },
  envision: collabria,
  "home-trust": {
    "Home Trust Preferred Visa": cash(
      { other: 1 },
      { foreign: 0, note: "Foreign purchases earn no cash back." }
    ),
  },
  "island-savings": collabria,
  mbna: {
    "Amazon.ca Rewards Mastercard": pts(
      amazon,
      { other: 1 },
      { source: cardList, note: "With Prime, earns 2.5 in other currencies, at Amazon.ca and at Whole Foods." }
    ),
    "MBNA Rewards Platinum Plus Mastercard": pts(mbnaBasic, { groceries: 2, dining: 2, other: 1 }),
    "MBNA Rewards World Elite Mastercard": pts(mbna, { groceries: 5, dining: 5, other: 1 }),
    "MBNA True Line Gold Mastercard": none,
    "MBNA True Line Mastercard": none,
  },
  neo: {
    "Neo Mastercard": cash({ other: 0 }, { note: "Only earns cash back at Neo's partner shops." }),
    "Neo World Mastercard": cash(
      { groceries: 2, gas: 2, other: 0.5 },
      {
        note: "This is the Gas & Grocery version. Shop & Dine earns 2% on food and drink, and Everywhere earns 1% on it all.",
      }
    ),
    "Neo World Elite Mastercard": cash(
      { groceries: 5, gas: 3, other: 1 },
      {
        note: "This is the Gas & Grocery version. Shop & Dine earns 5% on food and drink, and Everywhere earns 2% on it all.",
      }
    ),
    "Cathay World Elite Mastercard": pts(
      asiaMiles,
      { other: 1 },
      { foreign: 2, note: "Earns 4 on Cathay Pacific." }
    ),
    "United Neo World Elite Mastercard": pts(
      united,
      { groceries: 1, dining: 1, other: 0.75 },
      { note: "Earns 1.25 on United and Star Alliance flights." }
    ),
  },
  "pc-financial": {
    "PC Mastercard": loblaw(10),
    "PC World Mastercard": loblaw(20),
    "PC World Elite Mastercard": loblaw(30),
    "PC Insiders World Elite Mastercard": loblaw(40),
  },
  rogers: {
    "Rogers Red Mastercard": cash({ other: 1 }, { usd: 2, note: rogers }),
    "Rogers Red World Mastercard": cash({ other: 1 }, { usd: 2, note: rogers }),
    "Rogers Red World Elite Mastercard": cash({ other: 1.5 }, { usd: 3, note: rogers }),
    "Rogers Red World Legend Mastercard": cash({ other: 2 }),
  },
  tangerine: {
    "Tangerine Money-Back": cash({ other: 0.5 }, { note: chosen("2%") }),
    "Tangerine Money-Back World Mastercard": cash({ other: 0.5 }, { note: chosen("2%") }),
    "Tangerine Rewards World Elite Mastercard": pts(scene, { other: 1 }, { note: chosen("1.5") }),
  },
  "valley-first": collabria,
  wealthsimple: {
    "Wealthsimple Visa Infinite +": wealthsimple,
    "Wealthsimple Visa Infinite Privilege": wealthsimple,
  },
};

/** Capital One doesn't say what a point is worth, and Home Trust's page doesn't mention rewards. */
export const unknownRewards = ["Capital One Smart Rewards Mastercard", "Home Trust Secured Visa"];

/** Four credit unions send you to the same company for their cards. */
const collabriaBanks = ["coast-capital", "envision", "island-savings", "valley-first"];

const byId = new Map(
  getBanks("CA").flatMap((bank) =>
    bank.cards.flatMap((card): [string, CardRewards][] => {
      const entry = cardRewards[bank.id]?.[card.name];
      if (!entry) return [];
      const publisher = collabriaBanks.includes(bank.id) ? "Collabria" : bank.name;
      return [[card.id, { ...entry, source: entry.source ?? src(publisher, card.url) }]];
    })
  )
);

/** Undefined when we couldn't confirm what a card gives back. */
export function rewardsOf(cardId: string): CardRewards | undefined {
  return byId.get(cardId);
}
