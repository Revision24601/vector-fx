/**
 * Payment network acceptance data by country.
 * Editorial estimates based on general traveler knowledge.
 */

export type Acceptance = "widespread" | "common" | "limited" | "rare" | "unavailable";

export interface PaymentNetwork {
  id: string;
  acceptance: Acceptance;
  note: string;
}

export interface LocalPaymentMethod {
  name: string;
  description: string;
}

export interface CountryPayments {
  networks: PaymentNetwork[];
  localMethods: LocalPaymentMethod[];
  tip: string;
}

// Network display info (branding)
export interface NetworkBrand {
  id: string;
  name: string;
  // Gradient stops for card background
  gradientFrom: string;
  gradientTo: string;
  // Text/logo styling
  textColor: string;
  logoText: string; // Stylized logo text
  logoStyle: "uppercase" | "italic" | "normal";
}

export const networkBrands: Record<string, NetworkBrand> = {
  visa: {
    id: "visa",
    name: "Visa",
    gradientFrom: "#1a1f71",
    gradientTo: "#0d1352",
    textColor: "#ffffff",
    logoText: "VISA",
    logoStyle: "uppercase",
  },
  mastercard: {
    id: "mastercard",
    name: "Mastercard",
    gradientFrom: "#2b2b2b",
    gradientTo: "#1a1a1a",
    textColor: "#f79e1b",
    logoText: "mastercard",
    logoStyle: "normal",
  },
  amex: {
    id: "amex",
    name: "American Express",
    gradientFrom: "#2e77bb",
    gradientTo: "#1b4f7a",
    textColor: "#ffffff",
    logoText: "AMEX",
    logoStyle: "uppercase",
  },
  discover: {
    id: "discover",
    name: "Discover",
    gradientFrom: "#4a3728",
    gradientTo: "#2d2118",
    textColor: "#ff6b00",
    logoText: "DISCOVER",
    logoStyle: "uppercase",
  },
  jcb: {
    id: "jcb",
    name: "JCB",
    gradientFrom: "#0e4c92",
    gradientTo: "#003366",
    textColor: "#ffffff",
    logoText: "JCB",
    logoStyle: "uppercase",
  },
  unionpay: {
    id: "unionpay",
    name: "UnionPay",
    gradientFrom: "#1e3a5f",
    gradientTo: "#0f1f33",
    textColor: "#e21836",
    logoText: "UnionPay",
    logoStyle: "normal",
  },
  interac: {
    id: "interac",
    name: "Interac",
    gradientFrom: "#f5a623",
    gradientTo: "#c47f0a",
    textColor: "#1a1a1a",
    logoText: "INTERAC",
    logoStyle: "uppercase",
  },
  maestro: {
    id: "maestro",
    name: "Maestro",
    gradientFrom: "#2b2b2b",
    gradientTo: "#171717",
    textColor: "#cc0000",
    logoText: "maestro",
    logoStyle: "italic",
  },
  diners: {
    id: "diners",
    name: "Diners Club",
    gradientFrom: "#003d73",
    gradientTo: "#002244",
    textColor: "#ffffff",
    logoText: "Diners Club",
    logoStyle: "normal",
  },
  applepay: {
    id: "applepay",
    name: "Apple Pay",
    gradientFrom: "#1a1a1a",
    gradientTo: "#0a0a0a",
    textColor: "#ffffff",
    logoText: "Apple Pay",
    logoStyle: "normal",
  },
};

const acceptanceOrder: Record<Acceptance, number> = {
  widespread: 0,
  common: 1,
  limited: 2,
  rare: 3,
  unavailable: 4,
};

export function sortByAcceptance(networks: PaymentNetwork[]): PaymentNetwork[] {
  return [...networks].sort(
    (a, b) => acceptanceOrder[a.acceptance] - acceptanceOrder[b.acceptance]
  );
}

export function groupByAcceptance(
  networks: PaymentNetwork[]
): Record<string, PaymentNetwork[]> {
  const groups: Record<string, PaymentNetwork[]> = {
    "Widely Accepted": [],
    "Common": [],
    "Limited Acceptance": [],
    "Rare or Unavailable": [],
  };

  for (const n of networks) {
    if (n.acceptance === "widespread") groups["Widely Accepted"].push(n);
    else if (n.acceptance === "common") groups["Common"].push(n);
    else if (n.acceptance === "limited") groups["Limited Acceptance"].push(n);
    else groups["Rare or Unavailable"].push(n);
  }

  // Remove empty groups
  for (const key of Object.keys(groups)) {
    if (groups[key].length === 0) delete groups[key];
  }

  return groups;
}

// Per-country data
const countryPayments: Record<string, CountryPayments> = {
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada" },
    ],
    localMethods: [
      { name: "Bancomat", description: "Italian domestic debit — used everywhere locally" },
      { name: "Satispay", description: "Italian mobile payment app, growing rapidly" },
      { name: "PostePay", description: "Prepaid card by Italian Post, very common" },
    ],
    tip: "Contactless is widespread. Smaller trattorias and markets may prefer cash. Always carry some euros.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada" },
    ],
    localMethods: [
      { name: "Carte Bancaire (CB)", description: "France's national card network — ubiquitous" },
      { name: "Lydia", description: "Popular French P2P and mobile payment app" },
    ],
    tip: "France is very card-friendly. The CB network coexists with Visa/MC on most French cards.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada" },
    ],
    localMethods: [
      { name: "Bizum", description: "Spain's dominant mobile payment — used for splitting bills, small shops" },
    ],
    tip: "Spain is increasingly cashless, especially in cities. Beach vendors and small tapas bars may still want cash.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada" },
    ],
    localMethods: [
      { name: "Contactless Limit £100", description: "Tap-and-go up to £100, PIN over that" },
      { name: "Open Banking", description: "Pay by bank transfer at select merchants" },
    ],
    tip: "The UK is one of the most card-friendly countries. You can go weeks without cash. Apple Pay works on the Tube.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada" },
    ],
    localMethods: [
      { name: "Suica / PASMO", description: "Transit IC cards, also for vending machines and convenience stores" },
      { name: "PayPay", description: "Japan's dominant QR code payment app" },
      { name: "LINE Pay", description: "Integrated with LINE messenger, common at stores" },
    ],
    tip: "Japan is rapidly going cashless in cities, but rural areas, temples, and small ramen shops are still cash-heavy.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada" },
    ],
    localMethods: [
      { name: "PromptPay", description: "Thailand's real-time payment system — QR codes everywhere" },
      { name: "TrueMoney", description: "Popular mobile wallet, especially for online" },
      { name: "LINE Pay / Rabbit LINE Pay", description: "Common at convenience stores" },
    ],
    tip: "Street food, tuk-tuks, and night markets are cash-only. Hotels and malls take cards. 7-Elevens take everything.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada" },
    ],
    localMethods: [
      { name: "OXXO Pay", description: "Pay with cash at OXXO convenience stores for online orders" },
      { name: "CoDi", description: "Mexico's QR-based mobile payment system" },
      { name: "SPEI", description: "Instant bank transfers, often used for larger purchases" },
    ],
    tip: "Mexico is still quite cash-heavy. Small restaurants, taxis, and markets expect pesos. Cards work in tourist zones.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada" },
    ],
    localMethods: [
      { name: "PIX", description: "Brazil's instant payment system — QR codes everywhere, even street vendors" },
      { name: "Elo", description: "Brazilian domestic card network, very common locally" },
      { name: "Boleto", description: "Bank slip payment for online purchases" },
    ],
    tip: "PIX has revolutionized payments in Brazil. As a tourist, cards work in cities but carry cash for favelas and small towns.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada" },
    ],
    localMethods: [
      { name: "TWINT", description: "Switzerland's dominant mobile payment app" },
      { name: "PostFinance", description: "Swiss postal banking card, very common locally" },
    ],
    tip: "Switzerland is extremely card-friendly and expensive. TWINT is everywhere. Note: CHF not EUR.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada" },
    ],
    localMethods: [
      { name: "MobilePay", description: "Denmark's dominant mobile payment — used even at flea markets" },
      { name: "Dankort", description: "Danish national debit card, on almost every local card" },
    ],
    tip: "Denmark is essentially cashless. Many shops don't accept cash at all. MobilePay is as common as breathing.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada" },
    ],
    localMethods: [
      { name: "PayNow", description: "Singapore's instant transfer system via QR" },
      { name: "GrabPay", description: "Grab super-app payment, common at hawker centres" },
      { name: "NETS", description: "Singapore's domestic debit network" },
    ],
    tip: "Singapore is extremely cashless and card-friendly. Hawker centres increasingly accept GrabPay and NETS.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada" },
    ],
    localMethods: [
      { name: "eftpos", description: "Australia's domestic debit network — on every terminal" },
      { name: "Osko", description: "Instant bank transfer via PayID" },
    ],
    tip: "Australia is one of the most tap-and-go countries in the world. Some merchants are card-only, no cash.",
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
      { name: "Interac e-Transfer", description: "Canada's P2P transfer system — used for everything" },
      { name: "Interac Flash", description: "Contactless debit, works on every terminal" },
    ],
    tip: "Canada is extremely card-friendly. Interac debit is universal for Canadians. Tap is everywhere.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "MIR", description: "Russia's national payment system, now the primary card network domestically" },
      { name: "SBPay (СБП)", description: "Russia's instant payment system via QR codes, widely used" },
      { name: "Sberbank Online", description: "Russia's largest bank app, used for transfers and payments" },
    ],
    tip: "Due to Western sanctions, NO foreign Visa, Mastercard, or Amex cards work in Russia. You must bring cash (USD or EUR) and exchange locally. MIR is the domestic card system.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Alipay", description: "Dominant mobile payment. Since 2023, tourists can link foreign Visa/MC cards to Alipay for QR payments." },
      { name: "WeChat Pay", description: "Equally dominant. Also opened to foreign tourists via passport registration in 2023." },
      { name: "UnionPay", description: "China's national card network — the only card scheme with widespread domestic acceptance." },
    ],
    tip: "China is essentially cashless via QR codes, but foreign cards barely work. Download Alipay before your trip and link your Visa/MC — it's the only practical way for tourists to pay since 2023.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "UPI (PhonePe, GPay, Paytm)", description: "India's real-time payment rail — 10+ billion transactions/month. QR codes everywhere. Not yet available to foreign tourists." },
      { name: "RuPay", description: "India's domestic card network, on most local debit cards. Tourists won't have this." },
      { name: "Paytm Wallet", description: "Popular digital wallet for small merchants and auto-rickshaws." },
    ],
    tip: "India runs on UPI — but foreign tourists can't use it (yet). Your Visa/MC works at hotels and malls. Cash is essential for rickshaws, street food, markets, and smaller towns.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "SnapScan", description: "South Africa's popular QR code payment app" },
      { name: "Zapper", description: "Another widely used QR-based mobile payment" },
      { name: "FNB Pay", description: "First National Bank's contactless payment app" },
    ],
    tip: "Cards work well in cities. Cash is essential in townships, rural areas, and informal markets. FNB and Standard Bank ATMs are the most reliable for foreign cards.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Apple Pay / Samsung Pay", description: "Contactless wallets very widely accepted" },
      { name: "Emirates NBD Pay", description: "Major local bank payment app" },
      { name: "Careem Pay", description: "Ride-hailing app with integrated payments" },
    ],
    tip: "The UAE is extremely card-friendly. Dubai airport exchange is surprisingly competitive. Cards work everywhere including souks in tourist areas.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "mada", description: "Saudi Arabia's domestic debit network — on nearly every local card" },
      { name: "STC Pay", description: "Saudi telecom's mobile wallet, very popular" },
      { name: "Apple Pay", description: "Rapidly growing, supported by most Saudi banks" },
    ],
    tip: "Saudi Arabia is modernizing payments quickly under Vision 2030. Cards work in cities. Cash useful for souks and smaller shops. mada is the domestic standard.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Fawry", description: "Egypt's largest electronic payment network — kiosks and online" },
      { name: "Vodafone Cash", description: "Mobile money, widely used for bill payments and transfers" },
      { name: "InstaPay", description: "Egypt's instant bank-to-bank transfer system" },
    ],
    tip: "Egypt is very cash-heavy. Cards work at hotels and tourist sites but expect to use Egyptian pounds for taxis, restaurants, bazaars, and tips. ATMs are available in cities but can be unreliable.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "telebirr", description: "Ethiopia's dominant mobile money — run by Ethio Telecom, used by 30M+ people" },
      { name: "CBE Birr", description: "Commercial Bank of Ethiopia's mobile banking" },
      { name: "Amole", description: "Dashen Bank's digital wallet" },
    ],
    tip: "Ethiopia is almost entirely cash-based for tourists. Bring clean USD bills and exchange at banks. Mobile money (telebirr) is widespread locally but not accessible to visitors. ATMs exist in Addis but often run out of cash.",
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
      { id: "interac", acceptance: "unavailable", note: "Not operational." },
    ],
    localMethods: [
      { name: "Shetab", description: "Iran's domestic interbank network — the only electronic payment system in the country" },
      { name: "Asan Pardakht", description: "Iranian mobile payment app linked to Shetab" },
    ],
    tip: "NO foreign payment cards or apps work in Iran due to international sanctions. You must bring sufficient cash in USD or EUR and exchange at licensed exchange offices. This is non-negotiable — plan your cash needs carefully.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Girocard (EC-Karte)", description: "Germany's domestic debit card — more popular than Visa/MC for local purchases" },
      { name: "PayPal", description: "Very popular for online payments in Germany" },
    ],
    tip: "Germany is more cash-loving than you'd expect for a wealthy country. Many restaurants, bakeries, and small shops are cash-only. Always carry euros.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Multibanco (MB)", description: "Portugal's ubiquitous ATM and payment network — also used for bill payments" },
      { name: "MB Way", description: "Mobile payment app linked to Multibanco, very popular" },
    ],
    tip: "Multibanco ATMs are everywhere and reliable. MB Way is Portugal's answer to mobile payments. Always decline DCC when the ATM asks.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "iDEAL", description: "Netherlands' dominant online payment method — bank-based, used for 70%+ of e-commerce" },
      { name: "Tikkie", description: "Popular P2P payment app — the Dutch Venmo" },
    ],
    tip: "The Netherlands heavily favors debit (Maestro) over credit cards. Some shops refuse Visa/MC credit. iDEAL dominates online. Contactless works well.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Swish", description: "Sweden's dominant mobile payment — used for everything from flea markets to restaurants" },
      { name: "Klarna", description: "Swedish-born buy-now-pay-later, huge for online shopping" },
      { name: "BankID", description: "Digital identity used for authentication and payments" },
    ],
    tip: "Sweden is one of the world's most cashless societies. Many shops don't accept cash at all. Swish is everywhere but requires a Swedish bank account.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Vipps", description: "Norway's dominant mobile payment app — used by 4M+ Norwegians (80% of population)" },
      { name: "BankAxept", description: "Norwegian domestic debit network, on all local cards" },
    ],
    tip: "Norway is nearly cashless like Sweden. Vipps is the national mobile payment. Cards work everywhere, even in remote fjord villages.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "BLIK", description: "Poland's national mobile payment standard — 6-digit codes and QR, used by 15M+ Poles" },
      { name: "Przelewy24 (P24)", description: "Major online payment gateway" },
    ],
    tip: "Avoid Euronet ATMs — they push DCC with 8-12% markups. Use bank-branded ATMs (PKO, mBank, ING). Cards work well in cities. BLIK dominates mobile payments.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [],
    tip: "Prague exchange booths are notorious tourist traps — some advertise 0% commission but hide a 15% spread. Use bank ATMs only. Always pay in CZK, never accept EUR conversion.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Simple Pay", description: "Hungary's popular online payment platform" },
    ],
    tip: "Budapest is card-friendly. OTP Bank ATMs in the city offer fair rates. Airport exchange is very poor. Always pay in HUF.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Troy", description: "Turkey's domestic card network, on most local bank cards" },
      { name: "BKM Express", description: "Turkish online payment system" },
      { name: "Papara", description: "Popular Turkish fintech wallet, especially among younger users" },
    ],
    tip: "Istanbul is very card-friendly. The lira's volatility means rates change fast — check before you exchange. Cash is needed at Grand Bazaar and local markets.",
  },
  AR: {
    networks: [
      { id: "visa", acceptance: "common", note: "Accepted at hotels, restaurants, and shops. Charges at the official exchange rate (often unfavorable)." },
      { id: "mastercard", acceptance: "common", note: "Same as Visa — official rate applied, which may not reflect the real market rate." },
      { id: "amex", acceptance: "limited", note: "Hotels and upscale restaurants." },
      { id: "applepay", acceptance: "limited", note: "Growing in Buenos Aires." },
      { id: "discover", acceptance: "rare", note: "Almost never accepted." },
      { id: "unionpay", acceptance: "rare", note: "Very limited." },
      { id: "jcb", acceptance: "rare", note: "Not accepted." },
      { id: "maestro", acceptance: "rare", note: "Limited." },
      { id: "diners", acceptance: "rare", note: "Rare." },
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Mercado Pago", description: "Argentina's dominant digital wallet — owned by MercadoLibre, used everywhere" },
      { name: "DEBIN", description: "Bank debit transfer system" },
      { name: "USD Cash", description: "Many businesses prefer or offer discounts for US dollar cash" },
    ],
    tip: "Argentina has complex parallel exchange rates. Card transactions use the official rate, which can be 20-40% worse than the 'blue dollar' street rate. Many savvy travelers bring USD cash for better rates.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Samsung Pay", description: "Extremely popular — Samsung is Korean, and MST technology works on old terminals too" },
      { name: "KakaoPay", description: "Linked to KakaoTalk messenger, Korea's dominant chat app" },
      { name: "T-money", description: "Transit card that also works at convenience stores" },
      { name: "Naver Pay", description: "Integrated with Naver (Korea's Google equivalent)" },
    ],
    tip: "South Korea is very card-friendly. Samsung Pay works almost everywhere. Get a T-money card for transit and convenience stores. Cards accepted at nearly all restaurants.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Octopus Card", description: "Contactless stored-value card — transit, convenience stores, restaurants, vending machines" },
      { name: "PayMe (HSBC)", description: "Popular P2P and merchant payment app" },
      { name: "FPS (Faster Payment System)", description: "Hong Kong's instant transfer system" },
    ],
    tip: "Hong Kong is extremely card-friendly. Get an Octopus card — it works on the MTR, buses, 7-Elevens, and most chain restaurants. HSBC ATMs give excellent rates.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "eftpos NZ", description: "New Zealand's domestic debit network" },
      { name: "Paymark", description: "Processes most NZ electronic transactions" },
    ],
    tip: "New Zealand is very card-friendly. Tap-and-go works everywhere. Some remote hiking areas and small rural shops may be cash-only.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "GoPay (Gojek)", description: "Dominant mobile wallet, linked to ride-hailing super-app" },
      { name: "OVO", description: "Popular mobile wallet for retail and online" },
      { name: "DANA", description: "Another major mobile wallet" },
      { name: "QRIS", description: "Indonesia's unified QR payment standard — accepted at millions of merchants" },
    ],
    tip: "Bali is more card-friendly than mainland Indonesia. Cash is essential for warungs, street food, and local shops. GoPay and OVO dominate mobile payments but require an Indonesian phone number.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "DuitNow QR", description: "Malaysia's national QR payment system" },
      { name: "Touch 'n Go eWallet", description: "Dominant mobile wallet — also used for highway tolls" },
      { name: "GrabPay", description: "Grab super-app payment, common at restaurants" },
      { name: "Boost", description: "Popular mobile wallet" },
    ],
    tip: "Malaysia has a growing digital payment ecosystem. Cards work at malls and restaurants. Cash still needed for hawker stalls, night markets, and taxis.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "GCash", description: "Philippines' dominant mobile wallet — used by 80M+ Filipinos" },
      { name: "Maya (PayMaya)", description: "Second-largest digital wallet" },
      { name: "InstaPay", description: "Instant bank-to-bank transfer system" },
    ],
    tip: "Cash is king in the Philippines. ATM withdrawal limits are low (10,000-20,000 PHP). Cards work in Manila malls and resort areas. GCash dominates mobile payments.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "MoMo", description: "Vietnam's dominant mobile wallet — QR payments everywhere" },
      { name: "ZaloPay", description: "Linked to Zalo messenger, growing fast" },
      { name: "VNPay", description: "QR-based payment system, common at retail stores" },
    ],
    tip: "Vietnam is very cash-heavy despite growing mobile payments. ATMs are common but charge per withdrawal. Street food, markets, and taxis are cash-only.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Isracard", description: "Israel's domestic card network" },
      { name: "Bit", description: "Israel's dominant P2P payment app — like Venmo" },
      { name: "PayBox", description: "Another popular payment app" },
    ],
    tip: "Israel is very card-friendly. Contactless is widespread. Cards work everywhere including the shuk (market). Shabbat hours (Friday evening to Saturday evening) — some businesses close.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "PSE", description: "Colombia's online bank transfer system — standard for e-commerce" },
      { name: "Nequi", description: "Popular digital wallet by Bancolombia" },
      { name: "Daviplata", description: "Mobile wallet by Davivienda bank" },
    ],
    tip: "Cards work in cities but cash is essential for taxis, street food, and smaller shops. Bancolombia ATMs are the most reliable. Some merchants add a surcharge for credit cards.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "Verve", description: "Nigeria's domestic card network — on most local debit cards" },
      { name: "OPay", description: "Leading mobile money platform" },
      { name: "Flutterwave", description: "Payment infrastructure provider powering many Nigerian merchants" },
      { name: "Bank transfers (NIP)", description: "Instant bank transfers are extremely common for person-to-person payments" },
    ],
    tip: "Nigeria is largely cash-based for daily transactions. Cards work at hotels and malls in Lagos. Mobile money and bank transfers are how Nigerians pay. ATMs can be unreliable — withdraw at bank branches.",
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
      { id: "interac", acceptance: "unavailable", note: "Not available outside Canada." },
    ],
    localMethods: [
      { name: "M-Pesa", description: "Kenya's revolutionary mobile money system — used by 30M+ Kenyans for everything from groceries to rent" },
      { name: "Airtel Money", description: "Second mobile money provider" },
    ],
    tip: "Kenya pioneered mobile money. M-Pesa is used for nearly everything — even taxi drivers accept it. As a tourist, cards work at hotels and safaris. Cash (KES) needed for local markets and matatus (minibuses).",
  },
};

// Fallback for countries not in our detailed database
const defaultPayments: CountryPayments = {
  networks: [
    { id: "visa", acceptance: "widespread", note: "Usually the most widely accepted network" },
    { id: "mastercard", acceptance: "widespread", note: "Usually the most widely accepted network" },
    { id: "amex", acceptance: "limited", note: "Typically limited to hotels and upscale merchants" },
    { id: "applepay", acceptance: "limited", note: "Varies by country" },
    { id: "unionpay", acceptance: "limited", note: "Varies by country" },
    { id: "jcb", acceptance: "rare", note: "Limited outside Japan" },
    { id: "discover", acceptance: "rare", note: "Limited outside the US" },
    { id: "maestro", acceptance: "limited", note: "European debit network" },
    { id: "diners", acceptance: "rare", note: "Usually limited to luxury hotels" },
    { id: "interac", acceptance: "unavailable", note: "Canada only" },
  ],
  localMethods: [],
  tip: "Visa and Mastercard are your safest bet in most countries. Carry some local cash for small vendors.",
};

export function getCountryPayments(countryCode: string): CountryPayments {
  return countryPayments[countryCode] || defaultPayments;
}
