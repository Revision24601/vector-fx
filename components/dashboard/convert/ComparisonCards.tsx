"use client";

import MethodCard, { type Rank } from "./MethodCard";

interface ComparisonCardsProps {
  homeCurrency: string;
  localCurrency: string;
  localAmount: number;
  midRate: number | null;
  airportMarkup: number;
  atmFee: number;
  cardFee: number;
  isReady: boolean;
}

export default function ComparisonCards({
  homeCurrency,
  localCurrency,
  localAmount,
  midRate,
  airportMarkup,
  atmFee,
  cardFee,
  isReady,
}: ComparisonCardsProps) {
  const rate = midRate ?? 0;

  // Airport: mid-market rate + markup %
  const airportRate = rate * (1 + airportMarkup / 100);
  const airportTotal = localAmount * airportRate;

  // ATM: mid-market rate + flat fee
  const atmTotal = localAmount * rate + atmFee;
  const atmEffectiveRate = localAmount > 0 ? atmTotal / localAmount : 0;

  // Card: mid-market rate + % fee
  const cardRate = rate * (1 + cardFee / 100);
  const cardTotal = localAmount * cardRate;

  // Rank them
  const methods = [
    { key: "airport", total: airportTotal },
    { key: "atm", total: atmTotal },
    { key: "card", total: cardTotal },
  ].sort((a, b) => a.total - b.total);

  const ranks: Record<string, Rank> = {};
  methods.forEach((m, i) => {
    ranks[m.key] = i === 0 ? "best" : i === 1 ? "good" : "worst";
  });

  const bestTotal = methods[0]?.total ?? 0;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <MethodCard
        icon="🏦"
        title="Airport Exchange"
        subtitle="Currency booth"
        youPay={airportTotal}
        homeCurrency={homeCurrency}
        localCurrency={localCurrency}
        localAmount={localAmount}
        feeLabel={`~${airportMarkup}% markup`}
        effectiveRate={airportRate}
        rank={ranks.airport ?? "worst"}
        costVsBest={airportTotal - bestTotal}
        delay={0}
        isReady={isReady}
      />
      <MethodCard
        icon="🏧"
        title="Local ATM"
        subtitle="Withdraw abroad"
        youPay={atmTotal}
        homeCurrency={homeCurrency}
        localCurrency={localCurrency}
        localAmount={localAmount}
        feeLabel={`$${atmFee.toFixed(2)} flat`}
        effectiveRate={atmEffectiveRate}
        rank={ranks.atm ?? "good"}
        costVsBest={atmTotal - bestTotal}
        delay={0.05}
        isReady={isReady}
      />
      <MethodCard
        icon="💳"
        title="Card Payment"
        subtitle="Tap or chip"
        youPay={cardTotal}
        homeCurrency={homeCurrency}
        localCurrency={localCurrency}
        localAmount={localAmount}
        feeLabel={`${cardFee}% foreign tx`}
        effectiveRate={cardRate}
        rank={ranks.card ?? "best"}
        costVsBest={cardTotal - bestTotal}
        delay={0.1}
        isReady={isReady}
      />
    </div>
  );
}
