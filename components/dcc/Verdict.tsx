"use client";

import { motion } from "framer-motion";
import { Check, Equal, TriangleAlert, X } from "lucide-react";
import Disclosure from "@/components/ui/Disclosure";
import Panel from "@/components/ui/Panel";
import type { DccResult } from "@/lib/costs";
import { formatMoney, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

interface VerdictProps {
  result: DccResult | null;
  home: string;
  local: string;
  cardFeePct: number;
  feeAppliesToDcc: boolean;
  waitingForRate: boolean;
}

export default function Verdict({
  result,
  home,
  local,
  cardFeePct,
  feeAppliesToDcc,
  waitingForRate,
}: VerdictProps) {
  if (!result) {
    return (
      <Panel className="py-8 text-center text-sm text-text-secondary sm:py-8">
        {waitingForRate
          ? `Getting the ${local} rate`
          : local
            ? "Enter the bill and what the terminal offers."
            : "Pick a country to start."}
      </Panel>
    );
  }

  const saving = formatMoney(result.saving, home);
  const markup = formatPercent(Math.abs(result.markupPct));
  const rateSentence =
    Math.abs(result.markupPct) < 0.05
      ? "The terminal's rate matches the market rate."
      : result.markupPct > 0
      ? `The terminal's rate is ${markup} worse than the market rate.`
      : `The terminal's rate is ${markup} better than the market rate.`;

  const view = {
    decline: {
      icon: X,
      heading: "Decline",
      action: `Pay in ${local}`,
      detail: `You save ${saving} by paying in ${local}.`,
      tone: "text-accent-green",
      box: "border-accent-green/40",
    },
    accept: {
      icon: Check,
      heading: "Accept",
      action: `Pay in ${home}`,
      detail: `You save ${saving} by paying in ${home}.`,
      tone: "text-accent-blue",
      box: "border-accent-blue/40",
    },
    same: {
      icon: Equal,
      heading: "About the same",
      action: `Pay in ${local}`,
      detail: "The difference is too small to call on a daily rate.",
      tone: "text-text-primary",
      box: "border-border-default",
    },
  }[result.verdict];
  const Icon = view.icon;

  return (
    <div className="space-y-4" aria-live="polite">
      {result.suspicious && (
        <p className="flex items-start gap-2 rounded-md border border-accent-amber/40 bg-bg-secondary p-4 text-sm text-text-primary">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent-amber" aria-hidden />
          These two amounts are far apart. Check both for typing mistakes before you decide.
        </p>
      )}
      <motion.div
        key={result.verdict}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className={cn("rounded-md border bg-bg-secondary p-5", view.box)}
      >
        <div className="flex items-center gap-4">
          <Icon className={cn("h-8 w-8 shrink-0", view.tone)} aria-hidden />
          <div>
            <h2 className={cn("text-3xl font-light tracking-tight", view.tone)}>{view.heading}</h2>
            <p className="text-lg text-text-primary">{view.action}</p>
          </div>
        </div>
        <p className="mt-4 text-base text-text-primary">{view.detail}</p>
        <p className="mt-1 text-sm leading-relaxed text-text-secondary">{rateSentence}</p>
      </motion.div>

      <Disclosure title="How we worked it out">
        <dl className="space-y-3 text-sm">
          <Line
            label={`Pay in ${local}`}
            note={`Market rate plus your card's ${formatPercent(cardFeePct)} fee`}
            value={formatMoney(result.localCost, home)}
          />
          <Line
            label={`Pay in ${home}`}
            note={
              feeAppliesToDcc
                ? `Terminal's amount plus your card's ${formatPercent(cardFeePct)} fee`
                : "Terminal's amount, no card fee"
            }
            value={formatMoney(result.dccCost, home)}
          />
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-text-secondary">
          Visa and Mastercard set their own daily rates, usually close to the market rate. Gaps
          under 0.5% of the bill count as the same.
        </p>
      </Disclosure>
    </div>
  );
}

function Line({ label, note, value }: { label: string; note: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt>
        <span className="block text-text-primary">{label}</span>
        <span className="block text-xs text-text-secondary">{note}</span>
      </dt>
      <dd className="font-mono tabular-nums text-text-primary">{value}</dd>
    </div>
  );
}
