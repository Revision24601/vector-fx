"use client";

import { useState } from "react";
import type { HistoryResponse } from "@/app/api/rates/history/route";
import CurrencySelect from "@/components/ui/CurrencySelect";
import Disclosure from "@/components/ui/Disclosure";
import PageHeader from "@/components/ui/PageHeader";
import Panel from "@/components/ui/Panel";
import { formatDate } from "@/lib/format";
import { useJson } from "@/lib/use-json";
import { useSettings } from "@/lib/use-settings";
import RateRow from "./RateRow";

export default function RatesTool() {
  const { settings } = useSettings();
  const [chosen, setChosen] = useState<string | null>(null);
  const base = chosen ?? settings.homeCurrency;
  const history = useJson<HistoryResponse>(`/api/rates/history?base=${base}`);

  const newest = history.data?.pairs
    .map((p) => p.latestDate)
    .reduce((a, b) => (a > b ? a : b));

  return (
    <>
      <PageHeader title="Exchange Rates">
        What your money buys today, against every day of the past year.
      </PageHeader>

      <Panel className="mb-4 py-2 sm:py-2">
        <CurrencySelect label="Your currency" value={base} onChange={setChosen} />
      </Panel>

      {history.status === "error" ? (
        <Panel role="alert">
          <p className="text-base text-text-primary">Rates unavailable</p>
          <p className="mt-1 text-sm text-text-secondary">
            We couldn&apos;t load the rate history, so there&apos;s nothing to compare.
          </p>
          <button
            type="button"
            onClick={history.retry}
            className="mt-3 min-h-11 rounded-md border border-border-default px-4 text-sm text-text-primary hover:bg-bg-hover"
          >
            Try again
          </button>
        </Panel>
      ) : (
        <div className="overflow-hidden rounded-md border border-border-default bg-bg-secondary">
          {history.data
            ? history.data.pairs.map((pair) => <RateRow key={pair.quote} base={base} pair={pair} />)
            : Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="border-b border-border-default px-4 py-5 last:border-0">
                  <div className="h-5 w-40 animate-pulse rounded bg-bg-hover" />
                </div>
              ))}
        </div>
      )}

      {history.data && newest && (
        <p className="mt-3 text-xs leading-relaxed text-text-secondary">
          Daily reference rates as of {formatDate(newest)}.{" "}
          <a
            href={history.data.source.url}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-text-primary"
          >
            {history.data.source.name}
          </a>
          . Your card or bank will add its own fee.
        </p>
      )}

      <div className="mt-4">
        <Disclosure title="What does “better than X% of days” mean?">
          <p className="text-sm leading-relaxed text-text-secondary">
            We take every daily rate from the past year and count the days when your money bought
            less than it does today. If that&apos;s 72 days in 100, today is better than 72% of
            days. It describes the past year only. It doesn&apos;t say where the rate goes next.
          </p>
        </Disclosure>
      </div>
    </>
  );
}
