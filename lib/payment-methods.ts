/**
 * Which card networks and local payment methods work in each country.
 *
 * Two layers: `checkedNetworks` holds entries confirmed against a source, and
 * `uncheckedPayments` holds older notes nobody has verified. The app never
 * shows the second kind without saying so.
 */
import type { Source } from "./country-facts";

/** "available" means it works there, but the source doesn't say how widely. */
export type Acceptance =
  | "widespread"
  | "common"
  | "available"
  | "limited"
  | "rare"
  | "unavailable";

export const acceptanceLabels: Record<Acceptance, string> = {
  widespread: "Widely accepted",
  common: "Common",
  available: "Available",
  limited: "Limited",
  rare: "Rare",
  unavailable: "Not accepted",
};

export interface PaymentNetwork {
  id: string;
  acceptance: Acceptance;
  note: string;
  /** Missing means not verified. */
  source?: Source;
}

export interface LocalPaymentMethod {
  name: string;
  description: string;
  /** Missing means not verified. */
  source?: Source;
}

export interface CountryPayments {
  networks: PaymentNetwork[];
  localMethods: LocalPaymentMethod[];
}

type UncheckedPayments = CountryPayments;

/**
 * NOT VERIFIED. Written from memory in March 2026 and shown with that label.
 * To verify a row, add it to `checkedNetworks` below with a source, or give a
 * local method its own `source`.
 */
const uncheckedPayments: Record<string, UncheckedPayments> = {
  IT: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted at nearly all merchants" },
      { id: "mastercard", acceptance: "widespread", note: "Accepted at nearly all merchants" },
      { id: "amex", acceptance: "common", note: "Major hotels and restaurants; gaps at small shops" },
      { id: "applepay", acceptance: "common", note: "Growing quickly, most POS terminals support it" },
      { id: "maestro", acceptance: "common", note: "European debit network, widely accepted" },
      { id: "jcb", acceptance: "limited", note: "Tourist areas and luxury shops only" },
      { id: "unionpay", acceptance: "limited", note: "Select ATMs and luxury retailers" },
      { id: "discover", acceptance: "rare", note: "Very few merchants accept Discover" },
      { id: "diners", acceptance: "rare", note: "Upscale hotels only" },
    ],
    localMethods: [
      { name: "Bancomat", description: "Italian domestic debit — used everywhere locally" },
      { name: "Satispay", description: "Italian mobile payment app, growing rapidly" },
      { name: "PostePay", description: "Prepaid card by Italian Post, very common" },
    ],
  },
  FR: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere" },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere" },
      { id: "applepay", acceptance: "widespread", note: "Widely supported at POS terminals" },
      { id: "amex", acceptance: "common", note: "Major chains and restaurants; smaller shops may decline" },
      { id: "maestro", acceptance: "common", note: "Works at most terminals" },
      { id: "jcb", acceptance: "limited", note: "Limited to tourist areas in Paris" },
      { id: "unionpay", acceptance: "limited", note: "Galeries Lafayette, luxury stores, some ATMs" },
      { id: "discover", acceptance: "rare", note: "Very limited" },
      { id: "diners", acceptance: "rare", note: "Rare outside luxury hotels" },
    ],
    localMethods: [
      { name: "Carte Bancaire (CB)", description: "France's national card network — ubiquitous" },
      { name: "Lydia", description: "Popular French P2P and mobile payment app" },
    ],
  },
  ES: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere" },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere" },
      { id: "applepay", acceptance: "common", note: "Supported at most modern terminals" },
      { id: "amex", acceptance: "common", note: "Hotels and larger restaurants accept it" },
      { id: "maestro", acceptance: "common", note: "European debit accepted widely" },
      { id: "jcb", acceptance: "limited", note: "Tourist areas in Barcelona and Madrid" },
      { id: "unionpay", acceptance: "limited", note: "Some ATMs and luxury retailers" },
      { id: "discover", acceptance: "rare", note: "Very rarely accepted" },
      { id: "diners", acceptance: "rare", note: "High-end hotels only" },
    ],
    localMethods: [
      { name: "Bizum", description: "Spain's dominant mobile payment — used for splitting bills, small shops" },
    ],
  },
  GB: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Universal acceptance" },
      { id: "mastercard", acceptance: "widespread", note: "Universal acceptance" },
      { id: "applepay", acceptance: "widespread", note: "Extremely widely accepted, even on transit" },
      { id: "amex", acceptance: "common", note: "Most larger merchants; some small shops decline" },
      { id: "maestro", acceptance: "common", note: "Being phased out but still works" },
      { id: "discover", acceptance: "limited", note: "Works via Diners Club network at some merchants" },
      { id: "diners", acceptance: "limited", note: "Hotels and high-end restaurants" },
      { id: "unionpay", acceptance: "limited", note: "Harrods, Selfridges, some ATMs" },
      { id: "jcb", acceptance: "limited", note: "Limited to tourist areas" },
    ],
    localMethods: [
      { name: "Open Banking", description: "Pay by bank transfer at select merchants" },
    ],
  },
  JP: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted at most merchants in cities" },
      { id: "mastercard", acceptance: "widespread", note: "Accepted at most merchants in cities" },
      { id: "jcb", acceptance: "widespread", note: "Japan's domestic network — accepted everywhere" },
      { id: "amex", acceptance: "common", note: "Major hotels, department stores, restaurants" },
      { id: "unionpay", acceptance: "common", note: "Good acceptance, growing due to Chinese tourism" },
      { id: "applepay", acceptance: "common", note: "Works via Suica/PASMO integration" },
      { id: "discover", acceptance: "limited", note: "Works via JCB network at some merchants" },
      { id: "diners", acceptance: "limited", note: "High-end establishments" },
      { id: "maestro", acceptance: "rare", note: "Very limited acceptance" },
    ],
    localMethods: [
      { name: "Suica / PASMO", description: "Transit IC cards, also for vending machines and convenience stores" },
      { name: "PayPay", description: "Japan's dominant QR code payment app" },
    ],
  },
  TH: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted at malls, hotels, restaurants" },
      { id: "mastercard", acceptance: "widespread", note: "Accepted at malls, hotels, restaurants" },
      { id: "unionpay", acceptance: "common", note: "Good acceptance due to Chinese tourism" },
      { id: "amex", acceptance: "limited", note: "Upscale hotels and department stores only" },
      { id: "jcb", acceptance: "limited", note: "Tourist areas, mainly Bangkok" },
      { id: "applepay", acceptance: "limited", note: "Growing but not yet widespread" },
      { id: "discover", acceptance: "rare", note: "Almost never accepted" },
      { id: "maestro", acceptance: "rare", note: "Very limited" },
      { id: "diners", acceptance: "rare", note: "Luxury hotels only" },
    ],
    localMethods: [
      { name: "PromptPay", description: "Thailand's real-time payment system — QR codes everywhere" },
      { name: "TrueMoney", description: "Popular mobile wallet, especially for online" },
    ],
  },
  MX: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted at most businesses in cities" },
      { id: "mastercard", acceptance: "widespread", note: "Accepted at most businesses in cities" },
      { id: "amex", acceptance: "common", note: "Hotels, upscale restaurants, chains" },
      { id: "applepay", acceptance: "limited", note: "Growing in Mexico City, limited elsewhere" },
      { id: "discover", acceptance: "limited", note: "Some merchants accept it" },
      { id: "unionpay", acceptance: "rare", note: "Very limited outside Cancún luxury resorts" },
      { id: "jcb", acceptance: "rare", note: "Almost never accepted" },
      { id: "maestro", acceptance: "rare", note: "Very limited" },
      { id: "diners", acceptance: "rare", note: "Rare" },
    ],
    localMethods: [
      { name: "OXXO Pay", description: "Pay with cash at OXXO convenience stores for online orders" },
      { name: "CoDi", description: "Mexico's QR-based mobile payment system" },
      { name: "SPEI", description: "Instant bank transfers, often used for larger purchases" },
    ],
  },
  BR: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted widely in cities" },
      { id: "mastercard", acceptance: "widespread", note: "Accepted widely in cities" },
      { id: "amex", acceptance: "common", note: "Major hotels and restaurants" },
      { id: "applepay", acceptance: "common", note: "Supported by major Brazilian banks" },
      { id: "discover", acceptance: "limited", note: "Some acceptance via Elo partnership" },
      { id: "unionpay", acceptance: "rare", note: "Very limited" },
      { id: "jcb", acceptance: "rare", note: "Almost never accepted" },
      { id: "maestro", acceptance: "rare", note: "Limited" },
      { id: "diners", acceptance: "limited", note: "Some acceptance at hotels" },
    ],
    localMethods: [
      { name: "PIX", description: "Brazil's instant payment system — QR codes everywhere, even street vendors" },
      { name: "Elo", description: "Brazilian domestic card network, very common locally" },
      { name: "Boleto", description: "Bank slip payment for online purchases" },
    ],
  },
  CH: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere" },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere" },
      { id: "applepay", acceptance: "widespread", note: "Very well supported" },
      { id: "amex", acceptance: "common", note: "Hotels and larger merchants" },
      { id: "maestro", acceptance: "common", note: "European debit accepted" },
      { id: "unionpay", acceptance: "limited", note: "Luxury watch shops and hotels" },
      { id: "jcb", acceptance: "limited", note: "Tourist areas in Zurich and Geneva" },
      { id: "diners", acceptance: "limited", note: "Hotels and upscale restaurants" },
      { id: "discover", acceptance: "rare", note: "Very limited" },
    ],
    localMethods: [
      { name: "TWINT", description: "Switzerland's dominant mobile payment app" },
      { name: "PostFinance", description: "Swiss postal banking card, very common locally" },
    ],
  },
  DK: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere" },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere" },
      { id: "applepay", acceptance: "widespread", note: "Extremely well supported" },
      { id: "amex", acceptance: "limited", note: "Some merchants decline it" },
      { id: "maestro", acceptance: "common", note: "Works at most terminals" },
      { id: "jcb", acceptance: "rare", note: "Almost never accepted" },
      { id: "unionpay", acceptance: "rare", note: "Very limited" },
      { id: "discover", acceptance: "rare", note: "Almost never accepted" },
      { id: "diners", acceptance: "rare", note: "Rare" },
    ],
    localMethods: [
      { name: "MobilePay", description: "Denmark's dominant mobile payment — used even at flea markets" },
      { name: "Dankort", description: "Danish national debit card, on almost every local card" },
    ],
  },
  SG: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere" },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere" },
      { id: "applepay", acceptance: "widespread", note: "Widely supported including transit" },
      { id: "amex", acceptance: "common", note: "Good acceptance at most merchants" },
      { id: "unionpay", acceptance: "common", note: "Strong acceptance due to Chinese visitors" },
      { id: "jcb", acceptance: "common", note: "Good acceptance, especially in Orchard Road" },
      { id: "diners", acceptance: "limited", note: "Hotels and upscale dining" },
      { id: "discover", acceptance: "limited", note: "Some merchants" },
      { id: "maestro", acceptance: "limited", note: "Limited" },
    ],
    localMethods: [
      { name: "PayNow", description: "Singapore's instant transfer system via QR" },
      { name: "GrabPay", description: "Grab super-app payment, common at hawker centres" },
      { name: "NETS", description: "Singapore's domestic debit network" },
    ],
  },
  AU: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Universal acceptance" },
      { id: "mastercard", acceptance: "widespread", note: "Universal acceptance" },
      { id: "applepay", acceptance: "widespread", note: "Ubiquitous, works everywhere" },
      { id: "amex", acceptance: "common", note: "Most merchants, some surcharge" },
      { id: "unionpay", acceptance: "common", note: "Good acceptance, growing fast" },
      { id: "jcb", acceptance: "limited", note: "Limited to tourist areas" },
      { id: "diners", acceptance: "limited", note: "Hotels and restaurants" },
      { id: "discover", acceptance: "rare", note: "Very limited" },
      { id: "maestro", acceptance: "rare", note: "Uncommon" },
    ],
    localMethods: [
      { name: "eftpos", description: "Australia's domestic debit network — on every terminal" },
      { name: "Osko", description: "Instant bank transfer via PayID" },
    ],
  },
  CA: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere" },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere" },
      { id: "interac", acceptance: "widespread", note: "Canada's domestic debit — universal" },
      { id: "applepay", acceptance: "widespread", note: "Very well supported" },
      { id: "amex", acceptance: "common", note: "Most merchants, some small shops decline" },
      { id: "discover", acceptance: "limited", note: "Some acceptance" },
      { id: "unionpay", acceptance: "limited", note: "Growing, Vancouver especially" },
      { id: "jcb", acceptance: "limited", note: "Tourist areas in Vancouver and Toronto" },
      { id: "maestro", acceptance: "rare", note: "Uncommon" },
      { id: "diners", acceptance: "rare", note: "Rare" },
    ],
    localMethods: [
      {
        name: "Interac e-Transfer",
        description:
          "Bank transfer by email or phone number. 63% of small and medium-sized businesses took it in 2023.",
        source: {
          name: "Bank of Canada merchant survey",
          url: "https://www.bankofcanada.ca/banknotes/bank-notes-research-reports/merchant-acceptance-survey/",
          checked: "2026-12-28",
        },
      },
      {
        name: "Interac Flash",
        description: "Tap to pay with a Canadian debit card. Over 240,000 merchants take it.",
        source: {
          name: "Interac",
          url: "https://www.interac.ca/en/content/business/five-things-you-need-to-know-about-debit/",
          checked: "2026-12-28",
        },
      },
    ],
  },

  // ========================================
  // BRICS Core
  // ========================================

  RU: {
    networks: [
      { id: "visa", acceptance: "unavailable", note: "Visa suspended operations in Russia in March 2022. Foreign-issued Visa cards do not work." },
      { id: "mastercard", acceptance: "unavailable", note: "Mastercard suspended operations in March 2022. Foreign cards do not work." },
      { id: "amex", acceptance: "unavailable", note: "Suspended. No international card networks operate in Russia." },
      { id: "unionpay", acceptance: "limited", note: "Chinese-issued UnionPay cards work at some merchants and ATMs." },
      { id: "applepay", acceptance: "unavailable", note: "Apple Pay does not work in Russia for foreign cards." },
      { id: "jcb", acceptance: "unavailable", note: "Not operational in Russia." },
      { id: "discover", acceptance: "unavailable", note: "Not operational in Russia." },
      { id: "maestro", acceptance: "unavailable", note: "Suspended along with Mastercard." },
      { id: "diners", acceptance: "unavailable", note: "Not operational." },
    ],
    localMethods: [
      { name: "MIR", description: "Russia's national payment system, now the primary card network domestically" },
      { name: "SBPay (СБП)", description: "Russia's instant payment system via QR codes, widely used" },
      { name: "Sberbank Online", description: "Russia's largest bank app, used for transfers and payments" },
    ],
  },
  CN: {
    networks: [
      { id: "visa", acceptance: "limited", note: "Works at international hotels, airports, and some luxury retailers. Not accepted at most local shops." },
      { id: "mastercard", acceptance: "limited", note: "Same as Visa — limited to international-facing businesses." },
      { id: "unionpay", acceptance: "widespread", note: "China's domestic network. Accepted everywhere cards are taken." },
      { id: "amex", acceptance: "rare", note: "Very limited. Some five-star hotels only." },
      { id: "jcb", acceptance: "limited", note: "Some acceptance in major cities, especially areas with Japanese tourists." },
      { id: "applepay", acceptance: "limited", note: "Works if linked to a Chinese bank account. Foreign Apple Pay generally does not work." },
      { id: "discover", acceptance: "rare", note: "May work via UnionPay partnership at select ATMs." },
      { id: "maestro", acceptance: "unavailable", note: "Not accepted." },
      { id: "diners", acceptance: "rare", note: "Very rare." },
    ],
    localMethods: [
      { name: "Alipay", description: "Dominant mobile payment. Since 2023, tourists can link foreign Visa/MC cards to Alipay for QR payments." },
      { name: "WeChat Pay", description: "Equally dominant. Also opened to foreign tourists via passport registration in 2023." },
      { name: "UnionPay", description: "China's national card network — the only card scheme with widespread domestic acceptance." },
    ],
  },
  IN: {
    networks: [
      { id: "visa", acceptance: "common", note: "Accepted at hotels, malls, chain restaurants, and online. Not at street vendors." },
      { id: "mastercard", acceptance: "common", note: "Same acceptance as Visa — urban retail and hospitality." },
      { id: "amex", acceptance: "limited", note: "Five-star hotels and premium restaurants only." },
      { id: "applepay", acceptance: "rare", note: "Very limited adoption in India." },
      { id: "discover", acceptance: "rare", note: "Almost never accepted." },
      { id: "unionpay", acceptance: "rare", note: "Very limited." },
      { id: "jcb", acceptance: "rare", note: "Almost never accepted." },
      { id: "maestro", acceptance: "limited", note: "Some acceptance at bank ATMs." },
      { id: "diners", acceptance: "rare", note: "Very rare outside luxury hotels." },
    ],
    localMethods: [
      {
        name: "UPI One World",
        description: "Prepaid wallet that lets visitors pay shops by UPI QR code. Sign up with your passport and visa at places such as airports and hotels.",
        source: { name: "Wise", url: "https://wise.com/in/blog/upi-one-world", checked: "2026-12-27" },
      },
      { name: "UPI", description: "India's bank-to-bank QR payment system. Used through UPI One World by visitors." },
      { name: "RuPay", description: "India's domestic card network, on most local debit cards. Tourists won't have this." },
      { name: "Paytm Wallet", description: "Popular digital wallet for small merchants and auto-rickshaws." },
    ],
  },
  ZA: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted at most merchants in cities and towns." },
      { id: "mastercard", acceptance: "widespread", note: "Equally well accepted as Visa." },
      { id: "amex", acceptance: "common", note: "Hotels, restaurants, and chain retailers." },
      { id: "applepay", acceptance: "common", note: "Supported by major South African banks." },
      { id: "discover", acceptance: "rare", note: "Very limited." },
      { id: "unionpay", acceptance: "limited", note: "Some acceptance at tourist-facing businesses." },
      { id: "jcb", acceptance: "rare", note: "Almost never accepted." },
      { id: "maestro", acceptance: "limited", note: "Works at some ATMs and terminals." },
      { id: "diners", acceptance: "limited", note: "Hotels and high-end restaurants." },
    ],
    localMethods: [
      { name: "SnapScan", description: "South Africa's popular QR code payment app" },
      { name: "Zapper", description: "Another widely used QR-based mobile payment" },
      { name: "FNB Pay", description: "First National Bank's contactless payment app" },
    ],
  },

  // ========================================
  // BRICS Expansion (2024)
  // ========================================

  AE: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere in the UAE." },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere." },
      { id: "amex", acceptance: "common", note: "Good acceptance at hotels, malls, and restaurants." },
      { id: "applepay", acceptance: "widespread", note: "Very well supported, including Dubai Metro." },
      { id: "unionpay", acceptance: "common", note: "Good acceptance due to Chinese visitors." },
      { id: "jcb", acceptance: "limited", note: "Some acceptance at malls." },
      { id: "discover", acceptance: "limited", note: "Limited acceptance." },
      { id: "maestro", acceptance: "limited", note: "Some terminals accept it." },
      { id: "diners", acceptance: "limited", note: "Hotels and upscale dining." },
    ],
    localMethods: [
      { name: "Apple Pay / Samsung Pay", description: "Contactless wallets very widely accepted" },
      { name: "Emirates NBD Pay", description: "Major local bank payment app" },
      { name: "Careem Pay", description: "Ride-hailing app with integrated payments" },
    ],
  },
  SA: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted at most merchants in cities." },
      { id: "mastercard", acceptance: "widespread", note: "Equally well accepted." },
      { id: "amex", acceptance: "common", note: "Hotels and major retailers." },
      { id: "applepay", acceptance: "common", note: "Growing rapidly, supported by Saudi banks." },
      { id: "unionpay", acceptance: "limited", note: "Limited acceptance." },
      { id: "jcb", acceptance: "rare", note: "Almost never accepted." },
      { id: "discover", acceptance: "rare", note: "Very limited." },
      { id: "maestro", acceptance: "rare", note: "Uncommon." },
      { id: "diners", acceptance: "rare", note: "Rare outside luxury hotels." },
    ],
    localMethods: [
      { name: "mada", description: "Saudi Arabia's domestic debit network — on nearly every local card" },
      { name: "STC Pay", description: "Saudi telecom's mobile wallet, very popular" },
      { name: "Apple Pay", description: "Rapidly growing, supported by most Saudi banks" },
    ],
  },
  EG: {
    networks: [
      { id: "visa", acceptance: "common", note: "Accepted at hotels, tourist shops, and chain restaurants. Not at most local shops." },
      { id: "mastercard", acceptance: "common", note: "Same acceptance as Visa — tourist-facing businesses." },
      { id: "amex", acceptance: "limited", note: "Five-star hotels and select tourist merchants." },
      { id: "applepay", acceptance: "rare", note: "Very limited adoption." },
      { id: "unionpay", acceptance: "rare", note: "Very limited." },
      { id: "jcb", acceptance: "rare", note: "Almost never accepted." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "maestro", acceptance: "rare", note: "Very limited." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "Fawry", description: "Egypt's largest electronic payment network — kiosks and online" },
      { name: "Vodafone Cash", description: "Mobile money, widely used for bill payments and transfers" },
      { name: "InstaPay", description: "Egypt's instant bank-to-bank transfer system" },
    ],
  },
  ET: {
    networks: [
      { id: "visa", acceptance: "rare", note: "Only at select international hotels in Addis Ababa." },
      { id: "mastercard", acceptance: "rare", note: "Very limited — a few hotels and the airport." },
      { id: "amex", acceptance: "unavailable", note: "Not accepted anywhere." },
      { id: "applepay", acceptance: "unavailable", note: "Not available." },
      { id: "unionpay", acceptance: "rare", note: "Some Chinese-built ATMs may accept it." },
      { id: "jcb", acceptance: "unavailable", note: "Not accepted." },
      { id: "discover", acceptance: "unavailable", note: "Not accepted." },
      { id: "maestro", acceptance: "unavailable", note: "Not accepted." },
      { id: "diners", acceptance: "unavailable", note: "Not accepted." },
    ],
    localMethods: [
      { name: "telebirr", description: "Ethiopia's dominant mobile money — run by Ethio Telecom, used by 30M+ people" },
      { name: "CBE Birr", description: "Commercial Bank of Ethiopia's mobile banking" },
      { name: "Amole", description: "Dashen Bank's digital wallet" },
    ],
  },
  IR: {
    networks: [
      { id: "visa", acceptance: "unavailable", note: "Not operational due to international sanctions. No foreign cards work." },
      { id: "mastercard", acceptance: "unavailable", note: "Not operational. Sanctions block all international card networks." },
      { id: "amex", acceptance: "unavailable", note: "Not operational." },
      { id: "unionpay", acceptance: "unavailable", note: "Not operational." },
      { id: "applepay", acceptance: "unavailable", note: "Not available." },
      { id: "jcb", acceptance: "unavailable", note: "Not operational." },
      { id: "discover", acceptance: "unavailable", note: "Not operational." },
      { id: "maestro", acceptance: "unavailable", note: "Not operational." },
      { id: "diners", acceptance: "unavailable", note: "Not operational." },
    ],
    localMethods: [
      { name: "Shetab", description: "Iran's domestic interbank network — the only electronic payment system in the country" },
      { name: "Asan Pardakht", description: "Iranian mobile payment app linked to Shetab" },
    ],
  },

  // ========================================
  // BRICS-adjacent / Grid countries
  // ========================================

  DE: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted at most merchants." },
      { id: "mastercard", acceptance: "widespread", note: "Accepted at most merchants." },
      { id: "applepay", acceptance: "common", note: "Growing but not yet ubiquitous." },
      { id: "amex", acceptance: "limited", note: "Many shops and restaurants decline Amex." },
      { id: "maestro", acceptance: "widespread", note: "Very well accepted — standard European debit." },
      { id: "unionpay", acceptance: "limited", note: "Some tourist-facing retailers." },
      { id: "jcb", acceptance: "rare", note: "Very limited." },
      { id: "discover", acceptance: "rare", note: "Almost never accepted." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "Girocard (EC-Karte)", description: "Germany's domestic debit card — more popular than Visa/MC for local purchases" },
      { name: "PayPal", description: "Very popular for online payments in Germany" },
    ],
  },
  PT: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere." },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere." },
      { id: "applepay", acceptance: "common", note: "Well supported." },
      { id: "amex", acceptance: "limited", note: "Hotels and larger restaurants. Many small businesses decline." },
      { id: "maestro", acceptance: "common", note: "Works at most terminals." },
      { id: "jcb", acceptance: "rare", note: "Limited." },
      { id: "unionpay", acceptance: "rare", note: "Very limited." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "Multibanco (MB)", description: "Portugal's ubiquitous ATM and payment network — also used for bill payments" },
      { name: "MB Way", description: "Mobile payment app linked to Multibanco, very popular" },
    ],
  },
  NL: {
    networks: [
      { id: "visa", acceptance: "common", note: "Accepted at most merchants, but not universally." },
      { id: "mastercard", acceptance: "common", note: "Good acceptance but some small shops prefer debit only." },
      { id: "amex", acceptance: "limited", note: "Hotels and larger merchants." },
      { id: "applepay", acceptance: "widespread", note: "Very well supported via iDEAL integration." },
      { id: "maestro", acceptance: "widespread", note: "The standard payment card in the Netherlands." },
      { id: "unionpay", acceptance: "limited", note: "Tourist shops." },
      { id: "jcb", acceptance: "rare", note: "Very limited." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "iDEAL", description: "Netherlands' dominant online payment method — bank-based, used for 70%+ of e-commerce" },
      { name: "Tikkie", description: "Popular P2P payment app — the Dutch Venmo" },
    ],
  },
  SE: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere." },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere." },
      { id: "applepay", acceptance: "widespread", note: "Ubiquitous." },
      { id: "amex", acceptance: "limited", note: "Many merchants decline Amex." },
      { id: "maestro", acceptance: "common", note: "Works at most terminals." },
      { id: "jcb", acceptance: "rare", note: "Very limited." },
      { id: "unionpay", acceptance: "rare", note: "Limited." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "Swish", description: "Sweden's dominant mobile payment — used for everything from flea markets to restaurants" },
      { name: "Klarna", description: "Swedish-born buy-now-pay-later, huge for online shopping" },
      { name: "BankID", description: "Digital identity used for authentication and payments" },
    ],
  },
  NO: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere." },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere." },
      { id: "applepay", acceptance: "widespread", note: "Very well supported." },
      { id: "amex", acceptance: "limited", note: "Hotels and some restaurants." },
      { id: "maestro", acceptance: "common", note: "Works at most terminals." },
      { id: "jcb", acceptance: "rare", note: "Very limited." },
      { id: "unionpay", acceptance: "rare", note: "Limited." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "Vipps", description: "Norway's dominant mobile payment app — used by 4M+ Norwegians (80% of population)" },
      { name: "BankAxept", description: "Norwegian domestic debit network, on all local cards" },
    ],
  },
  PL: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted at most merchants." },
      { id: "mastercard", acceptance: "widespread", note: "Accepted at most merchants." },
      { id: "applepay", acceptance: "common", note: "Growing quickly." },
      { id: "amex", acceptance: "limited", note: "Hotels and upscale restaurants." },
      { id: "maestro", acceptance: "common", note: "Common at terminals." },
      { id: "unionpay", acceptance: "rare", note: "Very limited." },
      { id: "jcb", acceptance: "rare", note: "Almost never accepted." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "BLIK", description: "Poland's national mobile payment standard — 6-digit codes and QR, used by 15M+ Poles" },
      { name: "Przelewy24 (P24)", description: "Major online payment gateway" },
    ],
  },
  CZ: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted at most merchants." },
      { id: "mastercard", acceptance: "widespread", note: "Accepted at most merchants." },
      { id: "applepay", acceptance: "common", note: "Well supported." },
      { id: "amex", acceptance: "limited", note: "Hotels and larger restaurants." },
      { id: "maestro", acceptance: "common", note: "Works at most terminals." },
      { id: "unionpay", acceptance: "limited", note: "Some tourist areas in Prague." },
      { id: "jcb", acceptance: "rare", note: "Very limited." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [],
  },
  HU: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted at most merchants." },
      { id: "mastercard", acceptance: "widespread", note: "Accepted at most merchants." },
      { id: "applepay", acceptance: "common", note: "Growing." },
      { id: "amex", acceptance: "limited", note: "Hotels and upscale venues." },
      { id: "maestro", acceptance: "common", note: "Common." },
      { id: "unionpay", acceptance: "rare", note: "Very limited." },
      { id: "jcb", acceptance: "rare", note: "Almost never accepted." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "Simple Pay", description: "Hungary's popular online payment platform" },
    ],
  },
  TR: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted at most merchants in cities." },
      { id: "mastercard", acceptance: "widespread", note: "Equally well accepted." },
      { id: "amex", acceptance: "limited", note: "Hotels and upscale restaurants." },
      { id: "applepay", acceptance: "limited", note: "Growing but limited merchant adoption." },
      { id: "unionpay", acceptance: "limited", note: "Some tourist merchants." },
      { id: "jcb", acceptance: "rare", note: "Very limited." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "maestro", acceptance: "common", note: "Works at many terminals." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "Troy", description: "Turkey's domestic card network, on most local bank cards" },
      { name: "BKM Express", description: "Turkish online payment system" },
      { name: "Papara", description: "Popular Turkish fintech wallet, especially among younger users" },
    ],
  },
  AR: {
    networks: [
      { id: "visa", acceptance: "common", note: "Accepted at hotels, restaurants, and shops." },
      { id: "mastercard", acceptance: "common", note: "Same acceptance as Visa." },
      { id: "amex", acceptance: "limited", note: "Hotels and upscale restaurants." },
      { id: "applepay", acceptance: "limited", note: "Growing in Buenos Aires." },
      { id: "discover", acceptance: "rare", note: "Almost never accepted." },
      { id: "unionpay", acceptance: "rare", note: "Very limited." },
      { id: "jcb", acceptance: "rare", note: "Not accepted." },
      { id: "maestro", acceptance: "rare", note: "Limited." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "Mercado Pago", description: "Argentina's dominant digital wallet — owned by MercadoLibre, used everywhere" },
      { name: "DEBIN", description: "Bank debit transfer system" },
      { name: "USD Cash", description: "Many businesses prefer or offer discounts for US dollar cash" },
    ],
  },
  KR: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere in cities." },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere in cities." },
      { id: "amex", acceptance: "common", note: "Good acceptance at most merchants." },
      { id: "jcb", acceptance: "common", note: "Good acceptance due to proximity to Japan." },
      { id: "unionpay", acceptance: "common", note: "Good acceptance due to Chinese tourism." },
      { id: "applepay", acceptance: "common", note: "Growing, now supported by major banks." },
      { id: "discover", acceptance: "limited", note: "Some acceptance." },
      { id: "maestro", acceptance: "rare", note: "Uncommon." },
      { id: "diners", acceptance: "limited", note: "Some acceptance at hotels." },
    ],
    localMethods: [
      { name: "Samsung Pay", description: "Extremely popular — Samsung is Korean, and MST technology works on old terminals too" },
      { name: "KakaoPay", description: "Linked to KakaoTalk messenger, Korea's dominant chat app" },
      { name: "T-money", description: "Transit card that also works at convenience stores" },
      { name: "Naver Pay", description: "Integrated with Naver (Korea's Google equivalent)" },
    ],
  },
  HK: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere." },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere." },
      { id: "amex", acceptance: "common", note: "Good acceptance." },
      { id: "unionpay", acceptance: "widespread", note: "Extremely well accepted — Hong Kong is a gateway to China." },
      { id: "jcb", acceptance: "common", note: "Good acceptance." },
      { id: "applepay", acceptance: "widespread", note: "Very well supported including transit." },
      { id: "discover", acceptance: "limited", note: "Some merchants." },
      { id: "maestro", acceptance: "limited", note: "Some terminals." },
      { id: "diners", acceptance: "limited", note: "Hotels and restaurants." },
    ],
    localMethods: [
      { name: "Octopus Card", description: "Contactless stored-value card — transit, convenience stores, restaurants, vending machines" },
      { name: "PayMe (HSBC)", description: "Popular P2P and merchant payment app" },
      { name: "FPS (Faster Payment System)", description: "Hong Kong's instant transfer system" },
    ],
  },
  NZ: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Universal acceptance." },
      { id: "mastercard", acceptance: "widespread", note: "Universal acceptance." },
      { id: "applepay", acceptance: "widespread", note: "Widely supported." },
      { id: "amex", acceptance: "common", note: "Most merchants, some may surcharge." },
      { id: "unionpay", acceptance: "limited", note: "Some tourist-facing businesses." },
      { id: "jcb", acceptance: "rare", note: "Very limited." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "maestro", acceptance: "rare", note: "Uncommon." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "eftpos NZ", description: "New Zealand's domestic debit network" },
      { name: "Paymark", description: "Processes most NZ electronic transactions" },
    ],
  },
  ID: {
    networks: [
      { id: "visa", acceptance: "common", note: "Accepted at hotels, malls, and restaurants in major cities and Bali." },
      { id: "mastercard", acceptance: "common", note: "Same acceptance as Visa." },
      { id: "amex", acceptance: "limited", note: "Five-star hotels and high-end restaurants." },
      { id: "jcb", acceptance: "limited", note: "Some acceptance, especially Japanese-influenced businesses." },
      { id: "unionpay", acceptance: "limited", note: "Growing due to Chinese tourism in Bali." },
      { id: "applepay", acceptance: "rare", note: "Very limited adoption." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "maestro", acceptance: "rare", note: "Limited." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "GoPay (Gojek)", description: "Dominant mobile wallet, linked to ride-hailing super-app" },
      { name: "OVO", description: "Popular mobile wallet for retail and online" },
      { name: "DANA", description: "Another major mobile wallet" },
      { name: "QRIS", description: "Indonesia's unified QR payment standard — accepted at millions of merchants" },
    ],
  },
  MY: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted at most merchants." },
      { id: "mastercard", acceptance: "widespread", note: "Accepted at most merchants." },
      { id: "amex", acceptance: "limited", note: "Hotels and larger merchants." },
      { id: "unionpay", acceptance: "common", note: "Good acceptance due to Chinese tourism." },
      { id: "jcb", acceptance: "limited", note: "Some acceptance." },
      { id: "applepay", acceptance: "common", note: "Well supported by Malaysian banks." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "maestro", acceptance: "rare", note: "Limited." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "DuitNow QR", description: "Malaysia's national QR payment system" },
      { name: "Touch 'n Go eWallet", description: "Dominant mobile wallet — also used for highway tolls" },
      { name: "GrabPay", description: "Grab super-app payment, common at restaurants" },
      { name: "Boost", description: "Popular mobile wallet" },
    ],
  },
  PH: {
    networks: [
      { id: "visa", acceptance: "common", note: "Hotels, malls, and chain restaurants in Manila and tourist areas." },
      { id: "mastercard", acceptance: "common", note: "Same acceptance as Visa." },
      { id: "amex", acceptance: "limited", note: "Hotels and high-end restaurants." },
      { id: "jcb", acceptance: "limited", note: "Some acceptance in Manila." },
      { id: "unionpay", acceptance: "rare", note: "Very limited." },
      { id: "applepay", acceptance: "rare", note: "Very limited." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "maestro", acceptance: "rare", note: "Limited." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "GCash", description: "Philippines' dominant mobile wallet — used by 80M+ Filipinos" },
      { name: "Maya (PayMaya)", description: "Second-largest digital wallet" },
      { name: "InstaPay", description: "Instant bank-to-bank transfer system" },
    ],
  },
  VN: {
    networks: [
      { id: "visa", acceptance: "common", note: "Accepted at hotels, restaurants, and shops in major cities." },
      { id: "mastercard", acceptance: "common", note: "Same acceptance as Visa." },
      { id: "jcb", acceptance: "limited", note: "Some acceptance, growing due to Japanese investment." },
      { id: "amex", acceptance: "limited", note: "Five-star hotels only." },
      { id: "unionpay", acceptance: "limited", note: "Some acceptance due to Chinese tourism." },
      { id: "applepay", acceptance: "rare", note: "Very limited." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "maestro", acceptance: "rare", note: "Limited." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "MoMo", description: "Vietnam's dominant mobile wallet — QR payments everywhere" },
      { name: "ZaloPay", description: "Linked to Zalo messenger, growing fast" },
      { name: "VNPay", description: "QR-based payment system, common at retail stores" },
    ],
  },
  IL: {
    networks: [
      { id: "visa", acceptance: "widespread", note: "Accepted everywhere." },
      { id: "mastercard", acceptance: "widespread", note: "Accepted everywhere." },
      { id: "amex", acceptance: "common", note: "Good acceptance." },
      { id: "applepay", acceptance: "common", note: "Well supported." },
      { id: "diners", acceptance: "limited", note: "Some acceptance." },
      { id: "unionpay", acceptance: "rare", note: "Very limited." },
      { id: "jcb", acceptance: "rare", note: "Very limited." },
      { id: "discover", acceptance: "rare", note: "Not accepted." },
      { id: "maestro", acceptance: "limited", note: "Some terminals." },
    ],
    localMethods: [
      { name: "Isracard", description: "Israel's domestic card network" },
      { name: "Bit", description: "Israel's dominant P2P payment app — like Venmo" },
      { name: "PayBox", description: "Another popular payment app" },
    ],
  },
  CO: {
    networks: [
      { id: "visa", acceptance: "common", note: "Accepted at hotels, restaurants, and malls in cities." },
      { id: "mastercard", acceptance: "common", note: "Same acceptance as Visa." },
      { id: "amex", acceptance: "limited", note: "Hotels and upscale restaurants." },
      { id: "applepay", acceptance: "limited", note: "Growing in Bogotá." },
      { id: "discover", acceptance: "rare", note: "Very limited." },
      { id: "unionpay", acceptance: "rare", note: "Not accepted." },
      { id: "jcb", acceptance: "rare", note: "Not accepted." },
      { id: "maestro", acceptance: "rare", note: "Limited." },
      { id: "diners", acceptance: "limited", note: "Some acceptance at hotels." },
    ],
    localMethods: [
      { name: "PSE", description: "Colombia's online bank transfer system — standard for e-commerce" },
      { name: "Nequi", description: "Popular digital wallet by Bancolombia" },
      { name: "Daviplata", description: "Mobile wallet by Davivienda bank" },
    ],
  },
  NG: {
    networks: [
      { id: "visa", acceptance: "common", note: "Accepted at hotels, malls, and larger restaurants in Lagos and Abuja." },
      { id: "mastercard", acceptance: "common", note: "Same acceptance as Visa." },
      { id: "amex", acceptance: "rare", note: "Very limited — some international hotels." },
      { id: "applepay", acceptance: "rare", note: "Very limited." },
      { id: "unionpay", acceptance: "rare", note: "Limited." },
      { id: "jcb", acceptance: "unavailable", note: "Not accepted." },
      { id: "discover", acceptance: "unavailable", note: "Not accepted." },
      { id: "maestro", acceptance: "rare", note: "Some ATMs." },
      { id: "diners", acceptance: "unavailable", note: "Not accepted." },
    ],
    localMethods: [
      { name: "Verve", description: "Nigeria's domestic card network — on most local debit cards" },
      { name: "OPay", description: "Leading mobile money platform" },
      { name: "Flutterwave", description: "Payment infrastructure provider powering many Nigerian merchants" },
      { name: "Bank transfers (NIP)", description: "Instant bank transfers are extremely common for person-to-person payments" },
    ],
  },
  KE: {
    networks: [
      { id: "visa", acceptance: "common", note: "Hotels, malls, and tourist-facing businesses." },
      { id: "mastercard", acceptance: "common", note: "Same acceptance as Visa." },
      { id: "amex", acceptance: "limited", note: "High-end hotels only." },
      { id: "applepay", acceptance: "rare", note: "Very limited." },
      { id: "unionpay", acceptance: "rare", note: "Very limited." },
      { id: "jcb", acceptance: "unavailable", note: "Not accepted." },
      { id: "discover", acceptance: "unavailable", note: "Not accepted." },
      { id: "maestro", acceptance: "rare", note: "Some ATMs." },
      { id: "diners", acceptance: "rare", note: "Rare." },
    ],
    localMethods: [
      { name: "M-Pesa", description: "Kenya's revolutionary mobile money system — used by 30M+ Kenyans for everything from groceries to rent" },
      { name: "Airtel Money", description: "Second mobile money provider" },
    ],
  },
};

const CHECKED = "2026-12-27";
const trade = (path: string): Source => ({
  name: "US Commercial Service",
  url: `https://www.trade.gov/country-commercial-guides/${path}`,
  checked: CHECKED,
});
const canada = (slug: string): Source => ({
  name: "Government of Canada travel advice",
  url: `https://travel.gc.ca/destinations/${slug}`,
  checked: CHECKED,
});
const tourismAustralia: Source = {
  name: "Tourism Australia",
  url: "https://www.australia.com/en-gb/facts-and-planning/about-australia/useful-tips.html",
  checked: CHECKED,
};
const thaiger: Source = { name: "The Thaiger", url: "https://thethaiger.com/money/cards/", checked: CHECKED };

type Row = [id: string, acceptance: Acceptance, note: string];
const checked = (source: Source, ...rows: Row[]): PaymentNetwork[] =>
  rows.map(([id, acceptance, note]) => ({ id, acceptance, note, source }));

const wiseCanada: Source = {
  name: "Wise guide to money in Canada",
  url: "https://wise.com/us/blog/money-and-banks-in-canada",
  checked: "2026-12-28",
};
const interac: Source = {
  name: "Interac",
  url: "https://www.interac.ca/en/content/business/who-are-we-learn-how-interac-powers-daily-transactions-for-canadians/",
  checked: "2026-12-28",
};

const checkedNetworks: Record<string, PaymentNetwork[]> = {
  CA: [
    ...checked(
      wiseCanada,
      ["visa", "widespread", "One of the two most popular networks"],
      ["mastercard", "widespread", "One of the two most popular networks"],
      ["amex", "common", "Used slightly less than Visa and Mastercard"]
    ),
    ...checked(interac, ["interac", "widespread", "Nearly half a million merchants take it"]),
  ],
  US: checked(
    {
      name: "Interac",
      url: "https://www.interac.ca/consumers/products/interac-debit/",
      checked: CHECKED,
    },
    ["interac", "limited", "Works at selected US retailers through the NYCE network"]
  ),
  CU: checked(
    canada("cuba"),
    ["visa", "unavailable", "Stopped working on June 6, 2026"],
    ["mastercard", "unavailable", "Stopped working on June 6, 2026"]
  ),
  RU: checked(
    canada("russia"),
    ["visa", "unavailable", "Cards from outside Russia don't work"],
    ["mastercard", "unavailable", "Cards from outside Russia don't work"],
    ["amex", "unavailable", "Cards from outside Russia don't work"]
  ),
  IR: checked(
    canada("iran"),
    ["visa", "unavailable", "Credit cards aren't accepted in Iran"],
    ["mastercard", "unavailable", "Credit cards aren't accepted in Iran"],
    ["amex", "unavailable", "Credit cards aren't accepted in Iran"]
  ),
  GB: checked(
    trade("united-kingdom-business-travel"),
    ["visa", "widespread", "Accepted widely throughout the UK"],
    ["mastercard", "widespread", "Accepted widely throughout the UK"],
    ["amex", "common", "Less widely accepted than Visa and Mastercard"]
  ),
  ES: checked(
    trade("spain-business-travel"),
    ["visa", "widespread", "One of the two most used networks"],
    ["mastercard", "widespread", "One of the two most used networks"]
  ),
  IE: checked(
    trade("ireland-business-travel"),
    ["visa", "widespread", "Widely accepted"],
    ["mastercard", "widespread", "Widely accepted"],
    ["amex", "common", "Not as readily accepted as Visa or Mastercard"]
  ),
  CZ: checked(
    trade("czech-republic-business-travel"),
    ["visa", "widespread", "Accepted by most businesses"],
    ["mastercard", "widespread", "Accepted by most businesses"]
  ),
  PL: checked(
    trade("poland-trade-financing"),
    ["visa", "widespread", "Taken by shops and ATMs"],
    ["mastercard", "widespread", "Taken by shops and ATMs"],
    ["amex", "limited", "Less popular"]
  ),
  NZ: checked(
    trade("new-zealand-business-travel"),
    ["visa", "widespread", "Accepted nationwide"],
    ["mastercard", "widespread", "Accepted nationwide"]
  ),
  AU: checked(
    tourismAustralia,
    ["visa", "widespread", "Works everywhere credit cards are accepted"],
    ["mastercard", "widespread", "Works everywhere credit cards are accepted"],
    ["amex", "common", "Major supermarkets, department stores and tourist spots"],
    ["diners", "common", "Major supermarkets, department stores and tourist spots"]
  ),
  KR: checked(
    trade("south-korea-business-travel"),
    ["visa", "widespread", "One of the most widely accepted networks"],
    ["mastercard", "widespread", "One of the most widely accepted networks"]
  ),
  IN: checked(
    trade("india-business-travel"),
    ["visa", "common", "Shops, restaurants and hotels"],
    ["mastercard", "common", "Shops, restaurants and hotels"],
    ["amex", "common", "Shops, restaurants and hotels"]
  ),
  TH: checked(
    thaiger,
    ["visa", "common", "Malls, chains, hotels and most city restaurants"],
    ["mastercard", "common", "Malls, chains, hotels and most city restaurants"],
    ["amex", "limited", "Patchy. Bring a backup card"]
  ),
  FI: checked(
    trade("finland-business-travel"),
    ["visa", "common", "One of the most common cards"],
    ["mastercard", "common", "One of the most common cards"],
    ["amex", "common", "One of the most common cards"]
  ),
  IS: checked(
    trade("iceland-business-travel"),
    ["visa", "widespread", "Widely accepted"],
    ["mastercard", "widespread", "Widely accepted"],
    ["amex", "limited", "Not accepted in all stores"],
    ["discover", "limited", "Not accepted in all stores"]
  ),
  CY: checked(
    trade("cyprus-business-travel"),
    ["visa", "widespread", "Hotels, shops, restaurants and gas stations"],
    ["mastercard", "widespread", "Hotels, shops, restaurants and gas stations"],
    ["amex", "limited", "Less commonly accepted"],
    ["diners", "limited", "Less commonly accepted"]
  ),
  EE: checked(
    trade("estonia-business-travel"),
    ["visa", "widespread", "Widely accepted"],
    ["mastercard", "widespread", "Widely accepted"]
  ),
};

/**
 * Countries on Apple's own list, published on 8 December 2026. It says where
 * banks support Apple Pay, not how many shops take it.
 */
const applePayCountries = new Set(
  (
    "EG MA ZA AU CN HK JP KR MY NZ PH SG TW VN AT BE BG CH CY CZ DE DK EE ES FI FR GB GR HR HU " +
    "IE IS IT LT LV MT NL NO PL PT RO SE SI SK AR BR CL CO MX PE AE IL IN JO KW PK QA SA CA US"
  ).split(" ")
);
const applePay = checked(
  {
    name: "Apple Support",
    url: "https://support.apple.com/en-ca/102775",
    checked: "2026-12-28",
  },
  ["applepay", "available", "Supported here. Look for the tap symbol."]
);

/** Null when nothing is known about the country, checked or not. */
export function getCountryPayments(code: string): CountryPayments | null {
  const known = [
    ...(checkedNetworks[code] ?? []),
    ...(applePayCountries.has(code) ? applePay : []),
  ];
  const older = uncheckedPayments[code];
  if (known.length === 0 && !older) return null;
  const ids = new Set(known.map((n) => n.id));
  return {
    networks: [...known, ...(older?.networks.filter((n) => !ids.has(n.id)) ?? [])],
    localMethods: older?.localMethods ?? [],
  };
}

const groupLabels: [string, Acceptance[]][] = [
  ["Widely accepted", ["widespread"]],
  ["Common", ["common"]],
  ["Available", ["available"]],
  ["Limited", ["limited"]],
  ["Rare or not accepted", ["rare", "unavailable"]],
];

export function groupByAcceptance(
  networks: PaymentNetwork[]
): { label: string; networks: PaymentNetwork[] }[] {
  return groupLabels
    .map(([label, levels]) => ({
      label,
      networks: networks.filter((n) => levels.includes(n.acceptance)),
    }))
    .filter((group) => group.networks.length > 0);
}
