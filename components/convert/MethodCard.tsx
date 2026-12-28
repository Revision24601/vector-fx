import { Banknote, CreditCard, Landmark } from "lucide-react";
import type { MethodResult } from "@/lib/costs";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface MethodView extends MethodResult {
  title: string;
  /** What's included in the total, or why there isn't one. */
  detail: string;
}

const icons = { card: CreditCard, atm: Landmark, booth: Banknote };

export default function MethodCard({ view, home }: { view: MethodView; home: string }) {
  const Icon = icons[view.method];
  return (
    <div
      className={cn(
        "rounded-md border bg-bg-secondary p-4",
        view.best ? "border-accent-green/50" : "border-border-default"
      )}
    >
      <div className="flex items-center gap-2.5">
        <Icon className="h-4 w-4 text-text-secondary" aria-hidden />
        <h3 className="flex-1 text-sm font-medium text-text-primary">{view.title}</h3>
        {view.best && <span className="text-xs font-medium text-accent-green">Cheapest</span>}
      </div>
      {view.total !== null && (
        <p className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-mono text-2xl font-light tabular-nums text-text-primary">
            {formatMoney(view.total, home)}
          </span>
          {!view.best && (
            <span className="text-sm text-text-secondary">
              {view.nearBest ? "about the same" : `${formatMoney(view.extra!, home)} more`}
            </span>
          )}
        </p>
      )}
      <p className="mt-2 text-xs leading-relaxed text-text-secondary">{view.detail}</p>
    </div>
  );
}
