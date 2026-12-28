import type { CardView } from "@/components/cards/CardSheet";
import { annualFeeOn, type Bank, type BankCard } from "@/lib/bank-cards";
import { cardBrand, localBrand, networkBrands } from "@/lib/card-brands";
import { formatDate, formatMoney, formatPercent } from "@/lib/format";
import {
  acceptanceLabels,
  type LocalPaymentMethod,
  type PaymentNetwork,
} from "@/lib/payment-methods";

export function networkView(network: PaymentNetwork, country: string): CardView {
  const brand = networkBrands[network.id];
  return {
    id: network.id,
    heading: `${brand.name} in ${country}`,
    face: {
      brand,
      title: brand.wordmark,
      titleStyle: brand.style,
      note: network.note,
      kind: network.id === "applepay" ? "app" : "card",
      acceptance: network.acceptance,
      unchecked: !network.source,
    },
    facts: [{ label: "Acceptance", value: acceptanceLabels[network.acceptance] }],
    note: network.note,
    source: network.source ?? null,
  };
}

export function localMethodView(method: LocalPaymentMethod, country: string): CardView {
  return {
    id: method.name,
    heading: `${method.name} in ${country}`,
    face: {
      brand: localBrand(method.name),
      title: method.name,
      note: method.description,
      kind: "app",
      unchecked: !method.source,
    },
    facts: [],
    note: method.description,
    source: method.source ?? null,
  };
}

const networkNames = { visa: "Visa", mastercard: "Mastercard", amex: "American Express" };

const amount = (value: number | null, format: (value: number) => string) =>
  value === null ? "Not checked" : value === 0 ? "None" : format(value);

export function bankCardView(card: BankCard, bank: Bank): CardView {
  const dollars = (value: number) => `${formatMoney(value, card.currency)} ${card.currency}`;
  const { fee, next } = annualFeeOn(card, new Date().toLocaleDateString("en-CA"));
  const change = next && `The annual fee goes up to ${dollars(next.amount)} on ${formatDate(next.from)}.`;
  return {
    id: card.id,
    heading: card.name,
    face: { brand: cardBrand(bank.brand, card.name), issuer: bank.name, title: card.shortName },
    facts: [
      { label: "Foreign fee", value: amount(card.foreignFeePct, formatPercent) },
      { label: "Annual fee", value: amount(fee, dollars) },
      { label: "Network", value: networkNames[card.network] },
    ],
    note: [change, card.note].filter(Boolean).join(" ") || undefined,
    link: { text: `See it on ${new URL(card.url).hostname.replace(/^www\./, "")}`, url: card.url },
    source: card.source,
    noteSource: card.noteSource,
  };
}
