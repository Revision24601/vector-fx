/**
 * Country-specific fee defaults for the Cash vs Card vs ATM calculator.
 *
 * These are editorial estimates based on typical traveler experiences,
 * published ATM network fees, and airport exchange operator pricing.
 * They are NOT real-time data. Actual fees vary by provider, location,
 * and time. Users can override via the customize sliders.
 */

export interface CountryFees {
  airportMarkup: number; // % markup over mid-market at airport exchange booths
  atmFee: number; // Flat fee in USD for a typical ATM withdrawal
  cardFee: number; // % foreign transaction fee (user-specific, but we default)
  tip: string; // One-line travel tip for this country
}

const countryFees: Record<string, CountryFees> = {
  // Europe — Eurozone
  IT: {
    airportMarkup: 8,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "Cards accepted almost everywhere. Avoid exchange booths near tourist sites — they have the worst rates.",
  },
  FR: {
    airportMarkup: 9,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "CDG airport exchange is notoriously expensive. Use bank ATMs in the city. Cards work at most restaurants.",
  },
  ES: {
    airportMarkup: 8,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Euronet ATMs charge high fees — use bank-branded ATMs instead. Cards widely accepted in cities.",
  },
  GR: {
    airportMarkup: 9,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "Smaller islands and tavernas may be cash-only. Withdraw in Athens before island-hopping.",
  },
  AT: {
    airportMarkup: 7,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "Cards widely accepted. Bank ATMs in the city have better fees than airport exchange.",
  },
  IE: {
    airportMarkup: 7,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Contactless is everywhere — even pubs. Very little need for cash.",
  },
  BE: {
    airportMarkup: 8,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "Cards accepted in most places. Brussels airport exchange rates are poor.",
  },
  HR: {
    airportMarkup: 8,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "Croatia switched to EUR in 2023. Cards work in cities; bring cash for coastal villages.",
  },

  // Europe — Non-Euro
  GB: {
    airportMarkup: 7,
    atmFee: 0,
    cardFee: 1.0,
    tip: "UK ATMs are free to use. Card is almost always the best option. Heathrow exchange is terrible.",
  },
  CH: {
    airportMarkup: 10,
    atmFee: 5.0,
    cardFee: 1.0,
    tip: "Everything is expensive, including exchange fees. Cards accepted everywhere. Use your card.",
  },
  DK: {
    airportMarkup: 7,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Copenhagen is essentially cashless. You can go the entire trip on card.",
  },
  TR: {
    airportMarkup: 6,
    atmFee: 4.0,
    cardFee: 1.0,
    tip: "Lira volatility means rates change fast. ATMs give good rates. Cash needed at bazaars.",
  },

  // Asia-Pacific
  JP: {
    airportMarkup: 5,
    atmFee: 2.5,
    cardFee: 1.0,
    tip: "7-Eleven and Japan Post ATMs are the most reliable for foreign cards. Cash still needed for small shops and temples.",
  },
  TH: {
    airportMarkup: 6,
    atmFee: 6.5,
    cardFee: 1.0,
    tip: "Thai ATMs charge 220 THB (~$6.50) flat per withdrawal. Withdraw larger amounts less often. Street food is cash-only.",
  },
  SG: {
    airportMarkup: 5,
    atmFee: 2.0,
    cardFee: 1.0,
    tip: "Cards and contactless accepted everywhere. Changi airport exchange rates are actually decent.",
  },
  AU: {
    airportMarkup: 7,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Very card-friendly country. Tap-and-go is universal. Skip airport exchange entirely.",
  },
  NZ: {
    airportMarkup: 7,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Cards accepted widely. ATMs at ANZ and Westpac are reliable. Some rural areas prefer cash.",
  },
  HK: {
    airportMarkup: 4,
    atmFee: 2.0,
    cardFee: 1.0,
    tip: "Octopus card covers transit and convenience stores. HSBC ATMs give great rates.",
  },
  KR: {
    airportMarkup: 5,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Cards accepted everywhere in cities. Airport exchange is OK but ATMs are better. T-money card for transit.",
  },
  IN: {
    airportMarkup: 7,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "Cash is essential for street vendors and rickshaws. SBI and HDFC ATMs are the most reliable.",
  },
  MY: {
    airportMarkup: 5,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Maybank ATMs are everywhere. Cards accepted at malls and restaurants. Cash for markets.",
  },
  ID: {
    airportMarkup: 6,
    atmFee: 4.0,
    cardFee: 1.0,
    tip: "Bali is more card-friendly than the rest. BCA and Mandiri ATMs are reliable. Cash for local warungs.",
  },
  PH: {
    airportMarkup: 7,
    atmFee: 5.0,
    cardFee: 1.0,
    tip: "ATM withdrawal limits can be low (10,000 PHP). Cash is king outside Manila and resort areas.",
  },
  VN: {
    airportMarkup: 6,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "Very cash-heavy country. ATMs are common but charge per withdrawal. Withdraw larger amounts.",
  },
  TW: {
    airportMarkup: 4,
    atmFee: 2.0,
    cardFee: 1.0,
    tip: "Mega Bank and CTBC ATMs work well. Night markets are cash-only. EasyCard for transit.",
  },

  // Americas
  MX: {
    airportMarkup: 12,
    atmFee: 2.0,
    cardFee: 1.0,
    tip: "Airport exchange is very poor (10-15% markup). Citibanamex ATMs give fair rates. Always decline DCC.",
  },
  BR: {
    airportMarkup: 10,
    atmFee: 5.0,
    cardFee: 1.0,
    tip: "Banco do Brasil and Bradesco ATMs work best. Card acceptance improving but cash still needed in smaller cities.",
  },
  CA: {
    airportMarkup: 5,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Extremely card-friendly. Contactless everywhere. Skip currency exchange entirely — just use your card.",
  },
  CO: {
    airportMarkup: 8,
    atmFee: 4.0,
    cardFee: 1.0,
    tip: "Bancolombia ATMs are the most reliable. Cash needed for taxis and small shops. Cards work in malls and restaurants.",
  },
  PE: {
    airportMarkup: 8,
    atmFee: 5.0,
    cardFee: 1.0,
    tip: "BCP and Interbank ATMs are reliable. Cash essential for markets and smaller towns.",
  },
  AR: {
    airportMarkup: 15,
    atmFee: 7.0,
    cardFee: 1.0,
    tip: "Argentina has complex parallel exchange rates. Official rate may not reflect reality. Research 'blue dollar' before going.",
  },
  CL: {
    airportMarkup: 7,
    atmFee: 4.0,
    cardFee: 1.0,
    tip: "BancoEstado ATMs are widely available. Cards accepted in Santiago; cash preferred in rural areas.",
  },

  // Middle East & Africa
  AE: {
    airportMarkup: 3,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Dubai airport exchange is surprisingly competitive. Cards accepted everywhere in the UAE.",
  },
  IL: {
    airportMarkup: 6,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "Cards widely accepted. ATMs at Bank Leumi and Bank Hapoalim work well with foreign cards.",
  },
  ZA: {
    airportMarkup: 8,
    atmFee: 4.0,
    cardFee: 1.0,
    tip: "FNB and Standard Bank ATMs are reliable. Cards accepted in cities. Cash for townships and markets.",
  },

  // BRICS core
  RU: {
    airportMarkup: 10,
    atmFee: 5.0,
    cardFee: 1.0,
    tip: "Foreign Visa/Mastercard do NOT work in Russia due to sanctions. Bring USD or EUR cash and exchange locally.",
  },
  CN: {
    airportMarkup: 5,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Download Alipay and link your foreign card before arriving. Direct card swipes rarely work outside international hotels.",
  },

  // BRICS expansion
  SA: {
    airportMarkup: 5,
    atmFee: 4.0,
    cardFee: 1.0,
    tip: "Cards work well in cities. Al Rajhi and NCB ATMs are reliable. Cash useful for souks and smaller shops.",
  },
  EG: {
    airportMarkup: 10,
    atmFee: 4.0,
    cardFee: 1.0,
    tip: "Cash-heavy economy. Cards work at tourist sites and hotels. Bring USD for exchange. ATMs can be unreliable outside Cairo.",
  },
  ET: {
    airportMarkup: 8,
    atmFee: 5.0,
    cardFee: 1.0,
    tip: "Almost entirely cash-based for tourists. Bring clean USD bills. ATMs in Addis exist but often run out of cash.",
  },
  IR: {
    airportMarkup: 15,
    atmFee: 0,
    cardFee: 1.0,
    tip: "NO foreign cards work in Iran due to sanctions. Bring enough USD/EUR cash for your entire trip. Exchange at licensed offices.",
  },

  // Additional countries
  DE: {
    airportMarkup: 7,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "More cash-heavy than expected. Many restaurants are cash-only. Always carry euros. Sparkasse ATMs are everywhere.",
  },
  PT: {
    airportMarkup: 8,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Multibanco ATMs are everywhere and reliable. Always decline DCC. MB Way for mobile payments.",
  },
  NL: {
    airportMarkup: 7,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "The Dutch prefer debit over credit. Some shops refuse Visa/MC credit cards. iDEAL dominates online.",
  },
  SE: {
    airportMarkup: 7,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Nearly cashless — many shops don't accept cash. Your card is all you need. Swish requires a Swedish bank account.",
  },
  NO: {
    airportMarkup: 8,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "Nearly cashless like Sweden. Cards work everywhere. Very expensive country — be prepared.",
  },
  PL: {
    airportMarkup: 10,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Avoid Euronet ATMs (8-12% DCC markup). Use bank ATMs: PKO, mBank, ING. Cards work in cities.",
  },
  CZ: {
    airportMarkup: 11,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "Prague exchange booths are tourist traps. Use bank ATMs only. Always pay in CZK, never accept EUR conversion.",
  },
  HU: {
    airportMarkup: 10,
    atmFee: 3.5,
    cardFee: 1.0,
    tip: "Budapest airport exchange is poor. OTP Bank ATMs offer fair rates. Cards work in restaurants and shops.",
  },
  NG: {
    airportMarkup: 10,
    atmFee: 5.0,
    cardFee: 1.0,
    tip: "Cash-heavy economy. Cards work at hotels and malls in Lagos. ATMs can be unreliable — withdraw at bank branches.",
  },
  KE: {
    airportMarkup: 8,
    atmFee: 4.0,
    cardFee: 1.0,
    tip: "M-Pesa dominates. Cards work at hotels and safari lodges. Cash needed for local markets and matatus.",
  },
  QA: {
    airportMarkup: 4,
    atmFee: 3.0,
    cardFee: 1.0,
    tip: "Very card-friendly. Qatar's banking infrastructure is excellent. Cash only needed at older souks.",
  },
};

// Fallback for countries not in our database
const defaultFees: CountryFees = {
  airportMarkup: 8,
  atmFee: 5.0,
  cardFee: 1.0,
  tip: "When in doubt: use your card for larger purchases, ATM for cash needs, and avoid airport exchange booths.",
};

export function getCountryFees(countryCode: string): CountryFees {
  return countryFees[countryCode] || defaultFees;
}
