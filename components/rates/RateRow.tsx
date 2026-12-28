import { getCurrency } from "@/lib/currencies";
import { formatDate, formatRate, quoteUnits } from "@/lib/format";
import type { PairSummary } from "@/lib/rates";
import Sparkline from "./Sparkline";

export default function RateRow({ base, pair }: { base: string; pair: PairSummary }) {
  const { quote, latest, change, daysBeatenPct: beaten } = pair;
  const units = quoteUnits(latest);
  const currency = getCurrency(quote);

  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 border-b border-border-default px-4 py-3 last:border-0 md:grid-cols-[13rem_9rem_1fr_12rem]">
      <div className="flex items-center gap-3">
        <span className="text-xl" aria-hidden>
          {currency?.flag}
        </span>
        <div>
          <p className="text-sm font-medium text-text-primary">{quote}</p>
          <p className="text-xs text-text-secondary">{currency?.name}</p>
        </div>
      </div>

      <div className="text-right">
        <p className="font-mono text-lg tabular-nums text-accent-cyan">{formatRate(latest * units)}</p>
        <p className="text-xs text-text-secondary">
          for {units.toLocaleString("en-CA")} {base}
        </p>
      </div>

      <Sparkline
        rates={pair.chart}
        label={`${base} to ${quote}, daily, ${formatDate(pair.firstDate)} to ${formatDate(pair.latestDate)}`}
      />

      <div className="text-right md:text-left">
        <p className="text-sm text-text-primary">
          {beaten === null ? "Not enough history" : `Better than ${Math.round(beaten)}% of days`}
        </p>
        {change !== null && pair.previousDate && (
          <p className="font-mono text-xs tabular-nums text-text-secondary">
            {change > 0 ? "+" : ""}
            {change.toFixed(2)}% since {formatDate(pair.previousDate).replace(/ \d{4}$/, "")}
          </p>
        )}
      </div>
    </div>
  );
}
