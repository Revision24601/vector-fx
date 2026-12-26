"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import MarkupBar from "./MarkupBar";
import Verdict from "./Verdict";

interface AnalysisPanelProps {
  homeCurrency: string;
  localCurrency: string;
  billAmount: number;
  terminalOffer: number;
  midRate: number | null;
  cardFee: number;
  rateSource: string;
  rateTimestamp: string;
  isLive: boolean;
  isLoading: boolean;
  onCardFeeChange: (fee: number) => void;
}

export default function AnalysisPanel({
  homeCurrency,
  localCurrency,
  billAmount,
  terminalOffer,
  midRate,
  cardFee,
  rateSource,
  rateTimestamp,
  isLive,
  isLoading,
  onCardFeeChange,
}: AnalysisPanelProps) {
  const [mathOpen, setMathOpen] = useState(false);
  const [feeEditing, setFeeEditing] = useState(false);

  // Derived values
  const hasRate = midRate !== null && midRate > 0;
  const hasOffer = terminalOffer > 0;
  const hasBill = billAmount > 0;
  const isReady = hasRate && hasOffer && hasBill;

  // Implied DCC rate: terminalOffer / billAmount (local -> home)
  const impliedRate = hasBill && hasOffer ? terminalOffer / billAmount : 0;
  // DCC markup vs mid-market
  const dccMarkup = hasRate && impliedRate > 0 ? ((impliedRate - midRate) / midRate) * 100 : 0;
  // What your card would charge
  const cardTotal = hasRate && hasBill ? billAmount * midRate * (1 + cardFee / 100) : 0;
  // Savings = DCC total minus card total
  const savings = isReady ? terminalOffer - cardTotal : 0;
  const shouldDecline = savings > 0;

  const formattedTime = rateTimestamp
    ? new Date(rateTimestamp).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZoneName: "short",
      })
    : "—";

  return (
    <div className="space-y-4">
      {/* Verdict - the main event */}
      <Verdict
        shouldDecline={shouldDecline}
        savings={savings}
        markupPercent={Math.max(dccMarkup, 0)}
        homeCurrency={homeCurrency}
        localCurrency={localCurrency}
        isReady={isReady}
      />

      {/* The Math - collapsible */}
      {isReady && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.1 }}
          className="rounded-md border border-border-default bg-bg-secondary"
        >
          <button
            onClick={() => setMathOpen(!mathOpen)}
            className="flex w-full items-center justify-between px-5 py-3 transition-colors duration-150 hover:bg-bg-hover"
          >
            <span className="text-xs font-medium uppercase tracking-widest text-text-secondary">
              The Math
            </span>
            {mathOpen ? (
              <ChevronUp className="h-3.5 w-3.5 text-text-tertiary" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-text-tertiary" />
            )}
          </button>

          {mathOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.2 }}
              className="border-t border-border-default px-5 pb-5 pt-4"
            >
              {/* Rate comparison */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">
                    Mid-market rate
                  </span>
                  <div className="flex items-center gap-2">
                    {isLoading ? (
                      <div className="h-4 w-20 animate-pulse rounded bg-bg-hover" />
                    ) : (
                      <span className="font-mono text-sm tabular-nums text-accent-cyan">
                        1 {localCurrency} = {midRate!.toFixed(midRate! < 10 ? 4 : 2)}{" "}
                        {homeCurrency}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">
                    Terminal rate
                  </span>
                  <span className="font-mono text-sm tabular-nums text-text-primary">
                    1 {localCurrency} = {impliedRate.toFixed(impliedRate < 10 ? 4 : 2)}{" "}
                    {homeCurrency}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">
                    Terminal markup
                  </span>
                  <span className="font-mono text-sm tabular-nums text-accent-red">
                    {dccMarkup.toFixed(1)}%
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">
                    Your card would charge
                  </span>
                  <span className="font-mono text-sm tabular-nums text-text-primary">
                    ~
                    {cardTotal.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    {homeCurrency}
                  </span>
                </div>
              </div>

              {/* Markup bar */}
              <div className="mt-5 border-t border-border-subtle pt-4">
                <MarkupBar
                  dccMarkup={Math.max(dccMarkup, 0)}
                  cardMarkup={cardFee}
                />
              </div>

              {/* Source */}
              <div className="mt-4 flex items-center gap-2 text-[11px] text-text-tertiary">
                <span>{rateSource}</span>
                <span className="text-border-default">·</span>
                <span className="font-mono tabular-nums">{formattedTime}</span>
                {isLive && (
                  <>
                    <span className="text-border-default">·</span>
                    <span className="flex items-center gap-1">
                      <span className="h-1 w-1 rounded-full bg-accent-green animate-pulse" />
                      Live
                    </span>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Card fee - de-emphasized */}
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] text-text-tertiary">Card foreign tx fee</span>
        {feeEditing ? (
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="0"
              max="3"
              step="0.1"
              value={cardFee}
              onChange={(e) => onCardFeeChange(parseFloat(e.target.value))}
              className="h-1 w-24 cursor-pointer appearance-none rounded-full bg-bg-secondary accent-accent-blue [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-blue"
            />
            <button
              onClick={() => setFeeEditing(false)}
              className="font-mono text-[11px] tabular-nums text-accent-blue"
            >
              {cardFee.toFixed(1)}%
            </button>
          </div>
        ) : (
          <button
            onClick={() => setFeeEditing(true)}
            className="font-mono text-[11px] tabular-nums text-text-tertiary underline decoration-dotted underline-offset-2 transition-colors duration-150 hover:text-text-secondary"
          >
            {cardFee.toFixed(1)}%
          </button>
        )}
      </div>

      {/* Fine print */}
      <p className="px-1 text-[11px] leading-relaxed text-text-tertiary">
        Rates are indicative mid-market estimates. Your card&apos;s actual conversion
        rate may vary slightly. This is not financial advice.
      </p>
    </div>
  );
}
