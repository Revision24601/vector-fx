"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Check, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface VerdictProps {
  shouldDecline: boolean;
  savings: number;
  markupPercent: number;
  homeCurrency: string;
  localCurrency: string;
  isReady: boolean;
}

function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(amount));
  } catch {
    return `${currency} ${Math.abs(amount).toFixed(2)}`;
  }
}

export default function Verdict({
  shouldDecline,
  savings,
  markupPercent,
  homeCurrency,
  localCurrency,
  isReady,
}: VerdictProps) {
  if (!isReady) {
    return (
      <div className="flex flex-col items-center justify-center rounded-md border border-border-default bg-bg-secondary px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-bg-primary">
          <ArrowRight className="h-5 w-5 text-text-tertiary" />
        </div>
        <p className="mt-4 text-sm text-text-tertiary">
          Pick your destination, enter the bill,
          <br />
          and what the terminal offered.
        </p>
      </div>
    );
  }

  const formattedSavings = formatMoney(savings, homeCurrency);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={shouldDecline ? "decline" : "accept"}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={cn(
          "rounded-md border px-6 py-8",
          shouldDecline
            ? "border-accent-green/20 bg-accent-green/[0.05]"
            : "border-accent-amber/20 bg-accent-amber/[0.05]"
        )}
      >
        {/* Icon + Verdict */}
        <div className="flex items-center gap-4">
          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-full",
              shouldDecline ? "bg-accent-green/15" : "bg-accent-amber/15"
            )}
          >
            {shouldDecline ? (
              <X className="h-6 w-6 text-accent-green" strokeWidth={2} />
            ) : (
              <Check className="h-6 w-6 text-accent-amber" strokeWidth={2} />
            )}
          </div>
          <div>
            <h2
              className={cn(
                "text-3xl font-light tracking-tight",
                shouldDecline ? "text-accent-green" : "text-accent-amber"
              )}
            >
              {shouldDecline ? "Decline" : "Accept"}
            </h2>
            <p className="text-sm text-text-secondary">
              Pay in{" "}
              <span className="font-medium text-text-primary">
                {shouldDecline ? localCurrency : homeCurrency}
              </span>
            </p>
          </div>
        </div>

        {/* Savings */}
        <div className="mt-6 flex items-baseline gap-2">
          <span className="text-xs font-medium uppercase tracking-widest text-text-secondary">
            {shouldDecline ? "You save" : "Extra cost"}
          </span>
          <span
            className={cn(
              "font-mono text-xl tabular-nums",
              shouldDecline ? "text-accent-green" : "text-accent-amber"
            )}
          >
            {formattedSavings}
          </span>
        </div>

        {/* Explanation */}
        <p className="mt-4 text-sm leading-relaxed text-text-secondary">
          {shouldDecline ? (
            <>
              The terminal is charging you a{" "}
              <span className="font-mono tabular-nums text-accent-red">
                {markupPercent.toFixed(1)}%
              </span>{" "}
              markup over the real exchange rate. Your card converts it cheaper —
              just decline and pay in {localCurrency}.
            </>
          ) : (
            <>
              The DCC markup is only{" "}
              <span className="font-mono tabular-nums text-text-primary">
                {markupPercent.toFixed(1)}%
              </span>
              , which is close to what your card charges anyway. Accepting gives
              you rate certainty at a small premium.
            </>
          )}
        </p>
      </motion.div>
    </AnimatePresence>
  );
}
