"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type Rank = "best" | "good" | "worst";

interface MethodCardProps {
  icon: string;
  title: string;
  subtitle: string;
  youPay: number;
  homeCurrency: string;
  localCurrency: string;
  localAmount: number;
  feeLabel: string;
  effectiveRate: number;
  rank: Rank;
  costVsBest: number;
  delay?: number;
  isReady: boolean;
}

const rankConfig: Record<Rank, { label: string; border: string; badge: string; badgeText: string }> = {
  best: {
    label: "Best",
    border: "border-accent-green/30",
    badge: "bg-accent-green/10 text-accent-green",
    badgeText: "★ BEST",
  },
  good: {
    label: "Good",
    border: "border-accent-blue/20",
    badge: "bg-accent-blue/10 text-accent-blue",
    badgeText: "GOOD",
  },
  worst: {
    label: "Worst",
    border: "border-accent-red/20",
    badge: "bg-accent-red/10 text-accent-red",
    badgeText: "WORST",
  },
};

export default function MethodCard({
  icon,
  title,
  subtitle,
  youPay,
  homeCurrency,
  feeLabel,
  effectiveRate,
  rank,
  costVsBest,
  delay = 0,
  isReady,
}: MethodCardProps) {
  const config = rankConfig[rank];

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: "easeOut" }}
      className={cn(
        "flex flex-col rounded-md border bg-bg-secondary p-5 transition-colors duration-200",
        isReady ? config.border : "border-border-default"
      )}
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-lg">{icon}</span>
          <div>
            <p className="text-sm font-medium text-text-primary">{title}</p>
            <p className="text-[11px] text-text-tertiary">{subtitle}</p>
          </div>
        </div>
        {isReady && (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest",
              config.badge
            )}
          >
            {config.badgeText}
          </span>
        )}
      </div>

      {/* Amount */}
      {isReady ? (
        <div className="flex-1">
          <p className="text-xs text-text-secondary">You pay</p>
          <p className="mt-1 font-mono text-2xl font-light tabular-nums text-text-primary">
            {youPay.toLocaleString("en-US", {
              style: "currency",
              currency: homeCurrency,
              minimumFractionDigits: 2,
            })}
          </p>

          <div className="mt-4 space-y-2 border-t border-border-subtle pt-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-text-tertiary">Fee</span>
              <span className="font-mono text-xs tabular-nums text-text-secondary">
                {feeLabel}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-text-tertiary">
                Effective rate
              </span>
              <span className="font-mono text-xs tabular-nums text-text-secondary">
                {effectiveRate.toFixed(effectiveRate < 10 ? 4 : 2)}
              </span>
            </div>
          </div>

          {/* Cost vs best */}
          <div className="mt-3 border-t border-border-subtle pt-3">
            <p
              className={cn(
                "font-mono text-sm tabular-nums",
                rank === "best"
                  ? "text-accent-green"
                  : rank === "good"
                  ? "text-accent-blue"
                  : "text-accent-red"
              )}
            >
              {rank === "best"
                ? "Cheapest option"
                : `+${costVsBest.toLocaleString("en-US", {
                    style: "currency",
                    currency: homeCurrency,
                    minimumFractionDigits: 2,
                  })} more`}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center py-8">
          <p className="text-xs text-text-tertiary">
            Enter trip details to compare
          </p>
        </div>
      )}
    </motion.div>
  );
}
