/**
 * What a visitor needs to know about paying in each country.
 *
 * Every sentence here was checked against the page it links to on the date in
 * CHECKED. When re-checking a country, update its text and give that source
 * its own date. If a fact can't be verified, leave it out: the app then says
 * "Not verified yet" instead of guessing.
 */

const CHECKED = "2026-12-27";

export interface Source {
  name: string;
  url: string;
  checked: string;
}

export interface Fact {
  text: string;
  source: Source;
}

export interface AtmFact extends Fact {
  /**
   * Starting value for the machine's own fee, in local currency. Zero where
   * the source says most bank machines are free, otherwise the most common fee
   * or the middle of the range. null when the source gives no usable figure.
   */
  fee: number | null;
}

export interface CountryFacts {
  /** Do foreign Visa and Mastercard cards work here at all? */
  foreignCardsWork: boolean;
  cards: Fact | null;
  atm: AtmFact | null;
  /** Anything that changes the maths, such as a second exchange rate. */
  rateNote: Fact | null;
}

const src = (name: string, url: string): Source => ({ name, url, checked: CHECKED });
const canada = (slug: string) =>
  src("Government of Canada travel advice", `https://travel.gc.ca/destinations/${slug}`);
const trade = (slug: string) =>
  src(
    "US Commercial Service",
    `https://www.trade.gov/country-commercial-guides/${slug}-business-travel`
  );
const atmPage = (path: string) => src("ATM Fee Saver", `https://atmfeesaver.com/${path}/`);
const atmPageX = (country: string) => atmPage(`cash-currency-exchange-atms-in-${country}`);
const atmIndex = src("Travel ATM Fee Index 2026", "https://atmfeesaver.com/travel-atm-fee-index-2026/");

type Entry = Partial<{
  cards: [string, Source];
  atm: [number | null, string, Source];
  rateNote: [string, Source];
  foreignCardsWork: false;
}>;

const facts: Record<string, Entry> = {
  US: {
    cards: [
      "Credit and debit cards make up about two-thirds of all payments. About 1 in 7 is cash.",
      src(
        "Federal Reserve, 2026 Diary of Consumer Payment Choice",
        "https://www.frbservices.org/news/press-releases/2026-diary-consumer-payment-choice-consumer-habits-hold-steady-payment-options-grow/"
      ),
    ],
    atm: [
      4,
      "Bank machines charge 3 to 5 USD. Ones in shops and gas stations charge up to 6.95 USD.",
      atmPageX("the-us-united-states"),
    ],
  },
  MX: {
    cards: [
      "Cards are widely accepted in established businesses in most cities and tourist areas.",
      src(
        "US Commercial Service",
        "https://www.trade.gov/country-commercial-guides/mexico-business-travel-and-etiquette"
      ),
    ],
    atm: [
      110,
      "Bank machines charge from about 23 to 197 MXN, so compare the fee on screen before accepting.",
      atmPageX("mexico"),
    ],
  },
  IT: {
    cards: ["Major credit cards are accepted and ATMs are everywhere.", trade("italy")],
    atm: [
      0,
      "Many bank machines are free. Some charge 5 to 6 EUR, depending on your card.",
      atmPageX("italy"),
    ],
  },
  FR: {
    cards: [
      "Cards are accepted in a large number of shops, hotels and restaurants. Almost all ATMs take Visa and Mastercard.",
      src("France.fr", "https://www.france.fr/en/holiday-prep/money-france"),
    ],
    atm: [0, "Most bank machines are free for foreign cards.", atmPageX("france")],
  },
  ES: {
    cards: [
      "Credit cards are widely used. Visa and Mastercard are the most common.",
      trade("spain"),
    ],
    atm: [
      5,
      "Only two banks are free for everyone. Others charge non-EU cards 3 to 7 EUR.",
      atmPageX("spain"),
    ],
  },
  GB: {
    cards: [
      "Visa and Mastercard are accepted widely, Amex less so. Many businesses in major cities are cashless.",
      trade("united-kingdom"),
    ],
    atm: [0, "Machines at the major banks are free for foreign cards.", atmIndex],
  },
  JP: {
    cards: [
      "Most major hotels and restaurants take cards, but Japan still runs largely on cash.",
      canada("japan"),
    ],
    atm: [
      220,
      "Most machines charge 110 to 660 JPY. Some are free on weekdays during business hours. Many don't take foreign debit cards.",
      atmPageX("japan"),
    ],
  },
  TH: {
    cards: [
      "Visa and Mastercard work at malls, chains, hotels and most city restaurants. Amex is patchy.",
      src("The Thaiger", "https://thethaiger.com/money/cards/"),
    ],
    atm: [
      250,
      "Machines now charge about 250 THB with a Visa and up to 350 THB with a Mastercard.",
      src("Portail Asie", "https://portail-asie.com/en/withdraw-money-in-thailand/"),
    ],
  },
  CU: {
    foreignCardsWork: false,
    cards: [
      "Visa and Mastercard stopped working on June 6, 2026. US-issued cards don't work either. Bring enough cash for the whole trip.",
      canada("cuba"),
    ],
    atm: [
      null,
      "You can't withdraw cash with an international card.",
      src("UK government travel advice", "https://www.gov.uk/foreign-travel-advice/cuba"),
    ],
    rateNote: [
      "Published rates say 24 CUP per US dollar. Visitors get far more: the state exchange offices (CADECA) paid 977 CUP on December 1, 2026. Check the posted rate when you arrive.",
      src(
        "OnCuba News",
        "https://oncubanews.com/articulos-revista/diciembre-empieza-con-el-dolar-cada-vez-mas-cerca-de-los-1000-pesos-en-cuba/"
      ),
    ],
  },
  CH: {
    cards: ["Most hotels, businesses and shops accept credit cards.", trade("switzerland")],
    atm: [0, "Bank machines are free for foreign cards.", atmPage("cash-atms-in-switzerland")],
  },
  AU: {
    cards: [
      "Visa and Mastercard work everywhere cards are accepted. Some merchants add a surcharge.",
      src(
        "Tourism Australia",
        "https://www.australia.com/en-gb/facts-and-planning/about-australia/useful-tips.html"
      ),
    ],
    atm: [5, "Most bank machines charge 2 to 7.50 AUD.", atmPageX("australia")],
  },
  PT: {
    atm: [
      0,
      "Most bank machines, on the Multibanco network, are free. They may offer a conversion twice. Decline both times.",
      atmPageX("portugal"),
    ],
  },
  AE: {
    cards: [
      "Cards are widely accepted at main hotels, shops and restaurants. Smaller businesses may be cash only.",
      canada("united-arab-emirates"),
    ],
  },
  AR: {
    cards: [
      "Foreign cards are accepted in main cities. You may be asked for photo ID.",
      canada("argentina"),
    ],
    atm: [
      null,
      "Withdrawal limits are low and fees are high, about 10 to 13 USD each time.",
      src("Sol Salute", "https://solsalute.com/blog/money-in-argentina-currency-exchange/"),
    ],
    rateNote: [
      "The street (blue) rate and the card rate are now within a few percent, so carrying dollars no longer saves much. Which rate a foreign card gets can vary.",
      src("The Rio Times", "https://www.riotimesonline.com/argentina-blue-dollar-convergence-expats-2026/"),
    ],
  },
  AT: {
    cards: [
      "Cards are widely accepted at main hotels, shops and restaurants. Smaller places may be cash only.",
      canada("austria"),
    ],
    atm: [
      5,
      "Most bank machines charge 2 to 7.90 EUR. Two banks are free.",
      atmPage("cash-and-atms-in-austria"),
    ],
  },
  BD: {
    cards: ["Major credit and debit cards are widely accepted.", trade("bangladesh")],
    atm: [
      0,
      "Most bank machines are free. Some charge 35 to 345 BDT, and one bank charges 1,000 BDT.",
      src("ATM Fee Saver", "https://explore.atmfeesaver.com/blog/cash-and-atms-in-bangladesh/"),
    ],
  },
  BE: { atm: [0, "Most bank machines are free for foreign cards.", atmPageX("belgium")] },
  BR: {
    cards: [
      "Cards are widely accepted in cities, less so in rural areas and informal markets. Carry cash for small purchases.",
      canada("brazil"),
    ],
    atm: [
      16,
      "One bank is free. Others charge 12 to 24 BRL. Not every machine takes foreign cards.",
      atmPageX("brazil"),
    ],
  },
  CA: {
    cards: [
      "89% of small and medium-sized businesses take credit cards, and the same share take debit.",
      src(
        "Bank of Canada merchant survey",
        "https://www.bankofcanada.ca/banknotes/bank-notes-research-reports/merchant-acceptance-survey/"
      ),
    ],
    atm: [4, "Most bank machines charge 3 to 5 CAD.", atmPageX("canada")],
  },
  CL: {
    cards: ["Some small restaurants and shops outside Santiago may not take cards.", canada("chile")],
    atm: [7000, "Most bank machines charge 5,000 to 9,200 CLP.", atmPageX("chile")],
  },
  CN: {
    cards: [
      "Foreign cards work at many hotels and larger businesses, not everywhere. Link your card to a Chinese payment app to pay by QR code.",
      canada("china"),
    ],
  },
  CO: {
    cards: ["Credit and debit cards are widely accepted.", canada("colombia")],
    atm: [
      null,
      "Fees are among the highest in the world, and no bank is free. Check the fee on screen.",
      atmIndex,
    ],
  },
  CZ: {
    cards: ["Most businesses accept Visa and Mastercard.", trade("czech-republic")],
    atm: [
      160,
      "Some banks are free. Most charge 125 to 195 CZK.",
      atmPageX("czech-republic-czechia"),
    ],
  },
  DE: {
    cards: [
      "Cash is still the most common way to pay in shops. It covers 45% of all payments, so carry some.",
      src(
        "Bundesbank, payment behaviour in 2025",
        "https://www.bundesbank.de/en/press/press-releases/payment-behaviour-in-germany-in-2025-964738"
      ),
    ],
    atm: [0, "Machines at the major banks are free for foreign cards.", atmIndex],
  },
  DK: {
    cards: [
      "Major cards are widely accepted. Some places add a fee for foreign cards.",
      src("Visit Copenhagen", "https://www.visitcopenhagen.com/node/1300"),
    ],
    atm: [
      50,
      "Most bank machines charge 25 to 60 DKK, usually 50 DKK.",
      atmPage("cash-atms-in-denmark"),
    ],
  },
  EG: {
    cards: [
      "Larger stores take major cards. Many merchants take cash only or add a card fee.",
      canada("egypt"),
    ],
    atm: [
      0,
      "Most bank machines are free. Hotel and independent machines charge up to 200 EGP.",
      atmPage("cash-atms-in-egypt"),
    ],
  },
  ET: {
    cards: [
      "Few places take cards outside large hotels, travel agencies and some shops in Addis Ababa. Carry cash.",
      canada("ethiopia"),
    ],
    atm: [
      null,
      "Machines are scarce outside cities and may run out of cash.",
      canada("ethiopia"),
    ],
  },
  GH: {
    atm: [
      null,
      "One bank is free. Others charge anywhere from 15 to 190 GHS.",
      atmPage("cash-atms-in-ghana"),
    ],
    cards: [
      "Cash is still widely used, so always have some. ATMs are more likely to take Visa than Mastercard.",
      src(
        "Oxford Business Group",
        "https://oxfordbusinessgroup.com/reports/ghana/2024-report/he-guide/facts-for-visitors-useful-information-for-business-and-leisure-travellers-overview/"
      ),
    ],
  },
  GR: {
    cards: [
      "Carry some cash on small islands and in remote areas, where ATMs may be missing or empty.",
      canada("greece"),
    ],
    atm: [2, "Some banks are free. Others charge 1.50 to 2 EUR.", atmPageX("greece")],
  },
  HK: {
    atm: [0, "Many bank machines are free for foreign cards.", atmIndex],
  },
  HR: {
    atm: [4.5, "Most bank machines charge 3.95 to 5.49 EUR. One bank is free.", atmPageX("croatia")],
  },
  HU: {
    cards: [
      "Pay in forints. Some places take euros, but usually at a poor rate.",
      canada("hungary"),
    ],
    atm: [0, "Four banks are free. Three charge 1,200 to 1,999 HUF.", atmPageX("hungary")],
  },
  ID: {
    cards: [
      "Cards aren't widely accepted outside large cities and tourist areas. Carry cash elsewhere.",
      canada("indonesia"),
    ],
    atm: [
      0,
      "Many bank machines are free. Others charge 20,000 to 100,000 IDR.",
      atmPageX("indonesia"),
    ],
  },
  IE: {
    cards: [
      "Visa and Mastercard are widely accepted, Amex less so.",
      trade("ireland"),
    ],
    atm: [0, "Most bank machines are free for foreign cards.", atmPageX("ireland")],
  },
  IL: {
    cards: [
      "Local shops are more likely to take Visa and Mastercard than Amex or Discover.",
      trade("israel"),
    ],
    atm: [0, "Bank machines charge foreign cards nothing or close to it.", atmIndex],
  },
  IN: {
    cards: [
      "Shops, restaurants and hotels take Visa, Mastercard and Amex. Taxis, markets and small shops often want cash.",
      trade("india"),
    ],
    atm: [
      null,
      "Some banks are free and others charge up to about 3 USD. Not every machine takes foreign cards.",
      atmIndex,
    ],
  },
  IR: {
    foreignCardsWork: false,
    cards: [
      "Foreign cards don't work in Iran. Bring enough US dollars or euros in cash, in crisp notes.",
      canada("iran"),
    ],
    atm: [null, "ATMs only work with Iranian bank cards.", canada("iran")],
    rateNote: [
      "Published rates are the official ones. Exchange shops in Tehran quoted 2,867,000 IRR per US dollar, 39% more than the official rate, when we checked.",
      src("AlanChand", "https://alanchand.com/en/iran-official-exchange-rate"),
    ],
  },
  JO: {
    cards: [
      "Larger shops and restaurants in Amman and other tourist areas take cards.",
      canada("jordan"),
    ],
    atm: [
      4,
      "Some machines are free, depending on your card. Others charge 1 to 5 JOD.",
      atmPage("cash-atms-in-jordan"),
    ],
  },
  KE: {
    cards: [
      "Cards are widely accepted in major cities and tourist spots. National parks don't take cash.",
      canada("kenya"),
    ],
    atm: [
      0,
      "Many bank machines are free. Others charge 150 to 554 KES.",
      atmPageX("kenya"),
    ],
  },
  KH: {
    cards: [
      "Cards aren't widely accepted outside major cities. US dollars are used everywhere, but only undamaged notes.",
      canada("cambodia"),
    ],
    atm: [
      20000,
      "Machines charge 1.50 to 10 USD, usually 5 USD, which is about 20,000 KHR.",
      atmPageX("cambodia"),
    ],
  },
  KR: {
    cards: [
      "Cards with a Visa or Mastercard logo are the most widely accepted.",
      trade("south-korea"),
    ],
    atm: [
      null,
      "Only some major banks' machines take foreign cards. Limits can be low, so the fee adds up.",
      canada("south-korea"),
    ],
  },
  KW: {
    cards: ["Credit cards are widely accepted.", canada("kuwait")],
    atm: [0, "Bank machines are usually free for foreign cards.", atmPage("cash-atms-in-kuwait")],
  },
  LK: {
    cards: ["Cards are widely accepted in major cities and tourist centres.", canada("sri-lanka")],
    atm: [
      0,
      "Many bank machines are free. Others charge 150 to 1,000 LKR.",
      atmPage("cash-atms-in-sri-lanka"),
    ],
  },
  MA: {
    cards: [
      "Some shops and restaurants in cities take cards, and so do major hotels. Carry cash elsewhere.",
      canada("morocco"),
    ],
    atm: [
      35,
      "Every machine charges foreign cards 35 MAD.",
      src("Morocco Clarity", "https://moroccoclarity.com/currency-exchange-in-marrakech/"),
    ],
  },
  MM: {
    cards: [
      "Few places take cards, and slow internet makes them unreliable. Carry enough cash for the whole trip.",
      canada("myanmar"),
    ],
    atm: [
      null,
      "A few machines take foreign cards, but limits are low and they're often out of service.",
      canada("myanmar"),
    ],
  },
  MY: {
    cards: ["Some major hotels don't accept credit cards, so carry a backup.", canada("malaysia")],
    atm: [
      0,
      "Most bank machines are free. Some charge 10 to 12 MYR.",
      atmPageX("malaysia"),
    ],
  },
  NG: {
    cards: [
      "Nigeria runs on cash. Some major hotels in Abuja and Lagos take cards, but card fraud is common.",
      canada("nigeria"),
    ],
    atm: [
      35,
      "Some banks are free. Others charge 35 NGN, with a limit of about 20,000 NGN each time.",
      src("ATM Fee Saver", "https://explore.atmfeesaver.com/blog/cash-and-atms-in-nigeria/"),
    ],
  },
  NL: {
    cards: [
      "Credit cards aren't widely accepted. Bring a debit card and some cash too.",
      canada("netherlands"),
    ],
    atm: [7, "Machines charge non-European cards 4.50 to 10 EUR.", atmPageX("netherlands")],
  },
  NO: {
    cards: ["All major cards are accepted, with some limits on Amex.", trade("norway")],
    atm: [
      35,
      "Some machines are free. Others charge 10 to 60 NOK.",
      atmPage("cash-and-atms-in-norway"),
    ],
  },
  NZ: {
    cards: ["Visa and Mastercard are accepted nationwide.", trade("new-zealand")],
    atm: [5, "Most bank machines charge 3 to 7 NZD.", atmPageX("new-zealand")],
  },
  PE: {
    cards: [
      "Cards aren't commonly accepted outside major cities. You may be asked for your passport.",
      canada("peru"),
    ],
    atm: [28, "One bank is free. Others charge 18 to 38 PEN.", atmPageX("peru")],
  },
  PH: {
    cards: [
      "Cards are widely accepted in major cities and popular tourist spots. Bring cash to smaller islands.",
      src(
        "Capital One",
        "https://www.capitalone.com/learn-grow/money-management/can-i-use-my-credit-card-in-the-philippines/"
      ),
    ],
    atm: [250, "Most machines charge 250 to 300 PHP.", atmPageX("philippines")],
  },
  PK: {
    cards: [
      "Pakistan runs mainly on cash. Some larger businesses take cards.",
      canada("pakistan"),
    ],
    atm: [
      900,
      "Banks charge 600 to 1,200 PKR. Some machines don't take foreign cards.",
      atmPageX("pakistan"),
    ],
  },
  PL: {
    cards: [
      "Payment cards are commonly used. Shops and ATMs take Visa and Mastercard, Amex less often.",
      src("US Commercial Service", "https://www.trade.gov/country-commercial-guides/poland-trade-financing"),
    ],
    atm: [
      20,
      "Some banks are free. Others charge 15.90 to 25 PLN.",
      atmPage("cash-atms-in-poland"),
    ],
  },
  QA: {
    cards: ["Credit cards are widely accepted.", canada("qatar")],
    atm: [12, "Most bank machines charge 10 to 15 QAR.", atmPage("cash-atms-in-qatar")],
  },
  RU: {
    foreignCardsWork: false,
    cards: [
      "Cards issued outside Russia don't work in shops, banks or ATMs. Bring crisp US dollar notes to exchange.",
      canada("russia"),
    ],
    atm: [
      null,
      "Visa and Mastercard cards issued outside Russia don't work at ATMs.",
      src("UK government travel advice", "https://www.gov.uk/foreign-travel-advice/russia"),
    ],
  },
  SA: {
    atm: [
      0,
      "Most bank machines are free. One bank can charge 21 SAR.",
      atmPage("cash-atms-in-saudi-arabia"),
    ],
  },
  SE: {
    cards: ["Many shops and restaurants no longer accept cash.", canada("sweden")],
    atm: [
      0,
      "Bank machines are free. Independent ones charge 30 to 55 SEK.",
      atmPageX("sweden"),
    ],
  },
  SG: {
    cards: ["Hotels, restaurants and shops take international credit cards.", trade("singapore")],
    atm: [5, "Two banks are free. Most others charge 3 to 8 SGD.", atmPageX("singapore")],
  },
  TN: {
    cards: ["Many places in cities and tourist areas take cards.", canada("tunisia")],
    atm: [
      12,
      "Most banks charge 10 to 15 TND, and some don't show it on screen.",
      src("A Social Nomad", "https://asocialnomad.com/tunisia/atm-fees-in-tunisia/"),
    ],
  },
  TR: {
    cards: [
      "Many small vendors, taxi drivers and rural businesses prefer cash.",
      canada("turkiye"),
    ],
    atm: [
      null,
      "Some banks are free. Most charge 7% to 14% of what you withdraw, so check the screen and cancel if there's a fee.",
      atmPageX("turkey"),
    ],
  },
  TW: {
    cards: [
      "Most hotels and many restaurants and shops take international cards.",
      trade("taiwan"),
    ],
    atm: [0, "Many bank machines are free. Others charge 100 TWD.", atmPageX("taiwan")],
  },
  TZ: {
    cards: ["Cards aren't widely accepted in rural areas. Carry shillings.", canada("tanzania")],
    atm: [
      13000,
      "Two banks are free. Most others charge 10,000 to 16,000 TZS.",
      atmPageX("tanzania"),
    ],
  },
  VN: {
    cards: [
      "Most hotels, restaurants and shops take major cards. Use cash for small purchases and street vendors.",
      src("Vietnam Tourism", "https://vietnam.travel/things-to-do/currency-and-payments-vietnam"),
    ],
    atm: [
      100000,
      "Two banks are free. Others charge 50,000 to 165,000 VND, or 2% to 5%.",
      atmPage("cash-atms-in-vietnam"),
    ],
  },
  ZA: {
    cards: [
      "Most shops in cities and tourist towns take cards. Carry a little cash for less modernised areas.",
      src(
        "South African Tourism",
        "https://southafrica.net/gl/en/trade/welcome/tip/money-matters"
      ),
    ],
    atm: [60, "Most bank machines charge 50 to 75 ZAR.", atmPage("cash-atms-in-south-africa")],
  },
  RO: {
    cards: [
      "Cards are widely accepted in major cities. Elsewhere, Romania runs mostly on cash.",
      canada("romania"),
    ],
    atm: [0, "Most bank machines are free for foreign cards.", atmPageX("romania")],
  },
  FI: {
    cards: ["Visa, Mastercard and Amex are the most common cards.", trade("finland")],
    atm: [
      5,
      "No machines are free. The two main networks charge 5 EUR, or 2 EUR plus 1% of what you withdraw.",
      atmPage("cash-atms-in-finland"),
    ],
  },
  IS: {
    cards: [
      "Visa and Mastercard are widely accepted. Not every shop takes Amex or Discover.",
      trade("iceland"),
    ],
    atm: [
      400,
      "No machines are free. They charge 275 to 495 ISK, usually plus about 1% of what you withdraw.",
      atmPageX("iceland"),
    ],
  },
  BG: {
    cards: [
      "Bulgaria runs mostly on cash, though most businesses take major cards. It switched to the euro in January 2026, so don't accept old leva.",
      canada("bulgaria"),
    ],
    atm: [
      0,
      "Most bank machines are free. Some charge 3 to 5 EUR.",
      atmPage("cash-atms-in-bulgaria"),
    ],
  },
  SK: {
    cards: [
      "You can pay with Visa, Mastercard, Cirrus and Discover cards.",
      trade("slovakia"),
    ],
    atm: [
      0,
      "Many bank machines are free. Others charge 2.50 to 6 EUR.",
      atmPage("cash-atms-in-slovakia"),
    ],
  },
  SI: {
    cards: [
      "Most major cards are accepted, but carry a little cash. ATMs are rare in the mountains and small villages.",
      src("Wise", "https://wise.com/gb/blog/money-and-banks-in-slovenia"),
    ],
    atm: [
      4.5,
      "Some banks are free. Others charge 2.50 to 6.50 EUR.",
      atmPage("cash-atms-in-slovenia"),
    ],
  },
  MT: {
    cards: [
      "Shops, cafés and restaurants usually take cards, but many people still pay cash. Taxis take cards only through an app.",
      src("Wise", "https://www.wise.com/gb/blog/cash-or-card-in-malta"),
    ],
  },
  CY: {
    cards: [
      "Visa and Mastercard are widely used in hotels, shops, restaurants and gas stations. Amex is less common.",
      trade("cyprus"),
    ],
    atm: [0, "Most bank machines are free for foreign cards.", atmPage("cash-atms-in-cyprus")],
    rateNote: [
      "These totals are for the Republic of Cyprus, which uses the euro. The north uses the Turkish lira.",
      canada("cyprus"),
    ],
  },
  EE: {
    cards: ["Cards, mainly Visa and Mastercard, are widely accepted.", trade("estonia")],
    atm: [0, "Most bank machines are free for foreign cards.", atmPage("cash-atms-in-estonia")],
  },
  LV: {
    cards: [
      "Take out cash before you leave the cities. ATMs accept Visa and Mastercard.",
      src("Latvia Travel", "https://latvia.travel/en/currency-and-prices-latvia"),
    ],
    atm: [0, "Bank machines are free for foreign cards.", atmPage("cash-atms-in-latvia")],
  },
  LT: {
    cards: [
      "Visa and Mastercard are more widely accepted than Amex. Shops and ATMs don't take Discover. Carry cash in rural areas.",
      src("Wise", "https://wise.com/gb/blog/atms-in-lithuania"),
    ],
    atm: [
      0,
      "Most bank machines are free. One bank charges some cards 2 EUR.",
      atmPage("cash-atms-in-lithuania"),
    ],
  },
};

export function getCountryFacts(code: string): CountryFacts {
  const entry = facts[code] ?? {};
  const fact = (f?: [string, Source]): Fact | null => (f ? { text: f[0], source: f[1] } : null);
  return {
    foreignCardsWork: entry.foreignCardsWork ?? true,
    cards: fact(entry.cards),
    atm: entry.atm ? { fee: entry.atm[0], text: entry.atm[1], source: entry.atm[2] } : null,
    rateNote: fact(entry.rateNote),
  };
}

/**
 * Airport and booth markups, in percent. NOT VERIFIED: these are rough
 * estimates carried over from March 2026 and the app labels them that way.
 * Countries that aren't listed have no estimate, and the app asks for one.
 */
const boothEstimates: Record<string, number> = {
  IT: 8, FR: 9, ES: 8, GR: 9, AT: 7, IE: 7, BE: 8, HR: 8, GB: 7, CH: 10, DK: 7, TR: 6,
  JP: 5, TH: 6, SG: 5, AU: 7, NZ: 7, HK: 4, KR: 5, IN: 7, MY: 5, ID: 6, PH: 7, VN: 6,
  TW: 4, MX: 12, BR: 10, CA: 5, CO: 8, PE: 8, CL: 7, AE: 3, IL: 6, ZA: 8,
  RU: 10, CN: 5, SA: 5, EG: 10, ET: 8, DE: 7, PT: 8, NL: 7, SE: 7, NO: 8, PL: 10,
  CZ: 11, HU: 10, NG: 10, KE: 8, QA: 4,
};

export function getBoothEstimate(code: string): number | null {
  return boothEstimates[code] ?? null;
}
