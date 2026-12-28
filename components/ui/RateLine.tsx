import { formatDate, formatPair } from "@/lib/format";
import type { PairRate } from "@/lib/rates";

export default function RateLine({ rate }: { rate: PairRate }) {
  return (
    <p className="text-xs leading-relaxed text-text-secondary">
      <span className="font-mono tabular-nums text-accent-cyan">
        {formatPair(rate.from, rate.to, rate.rate)}
      </span>
      , mid-market reference rate as of {formatDate(rate.asOf)}.{" "}
      <a
        href={rate.source.url}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-2 hover:text-text-primary"
      >
        {rate.source.name}
      </a>
    </p>
  );
}

export function RateProblem({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-md border border-accent-amber/40 bg-bg-secondary p-4 sm:p-5">
      <p className="text-base text-text-primary">Rate unavailable</p>
      <p className="mt-1 text-sm text-text-secondary">
        We couldn&apos;t get today&apos;s rate, so there&apos;s no answer to show. If you have to
        choose now, pay in the local currency.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 min-h-11 rounded-md border border-border-default px-4 text-sm text-text-primary transition-colors duration-150 hover:bg-bg-hover"
      >
        Try again
      </button>
    </div>
  );
}
