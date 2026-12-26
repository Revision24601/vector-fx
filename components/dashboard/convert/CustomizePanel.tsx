"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp, Info, RotateCcw } from "lucide-react";

interface CustomizePanelProps {
  airportMarkup: number;
  setAirportMarkup: (v: number) => void;
  atmFee: number;
  setAtmFee: (v: number) => void;
  cardFee: number;
  setCardFee: (v: number) => void;
  countryTip: string;
  countryName: string;
  onReset: () => void;
}

export default function CustomizePanel({
  airportMarkup,
  setAirportMarkup,
  atmFee,
  setAtmFee,
  cardFee,
  setCardFee,
  countryTip,
  countryName,
  onReset,
}: CustomizePanelProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-3">
      {/* Country-specific travel tip */}
      {countryTip && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex items-start gap-3 rounded-md border border-accent-blue/15 bg-accent-blue/[0.04] px-4 py-3"
        >
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-blue" />
          <div>
            <p className="text-xs font-medium text-text-secondary">
              {countryName} tip
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
              {countryTip}
            </p>
          </div>
        </motion.div>
      )}

      {/* Customize fees panel */}
      <div className="rounded-md border border-border-default bg-bg-secondary">
        <button
          onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between px-5 py-3 transition-colors duration-150 hover:bg-bg-hover"
        >
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-widest text-text-secondary">
              Customize Fees
            </span>
            {countryName && (
              <span className="text-[10px] text-text-tertiary">
                Defaults for {countryName}
              </span>
            )}
          </div>
          {open ? (
            <ChevronUp className="h-3.5 w-3.5 text-text-tertiary" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-text-tertiary" />
          )}
        </button>

        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15 }}
            className="space-y-5 border-t border-border-default px-5 pb-5 pt-4"
          >
            {/* Airport markup */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-text-secondary">
                  Airport booth markup
                </label>
                <span className="font-mono text-xs tabular-nums text-text-primary">
                  {airportMarkup.toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="3"
                max="15"
                step="0.5"
                value={airportMarkup}
                onChange={(e) => setAirportMarkup(parseFloat(e.target.value))}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-bg-primary accent-accent-blue [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-blue"
              />
              <p className="text-[11px] text-text-tertiary">
                Airport booths usually charge 5–12%. Hotel desks are similar.
              </p>
            </div>

            {/* ATM fee */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-text-secondary">
                  ATM withdrawal fee
                </label>
                <span className="font-mono text-xs tabular-nums text-text-primary">
                  ${atmFee.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={atmFee}
                onChange={(e) => setAtmFee(parseFloat(e.target.value))}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-bg-primary accent-accent-blue [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-blue"
              />
              <p className="text-[11px] text-text-tertiary">
                Most ATMs charge $3–7 per withdrawal. Some banks reimburse this.
              </p>
            </div>

            {/* Card fee */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-text-secondary">
                  Card foreign transaction fee
                </label>
                <span className="font-mono text-xs tabular-nums text-text-primary">
                  {cardFee.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="3"
                step="0.1"
                value={cardFee}
                onChange={(e) => setCardFee(parseFloat(e.target.value))}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-bg-primary accent-accent-blue [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-blue"
              />
              <p className="text-[11px] text-text-tertiary">
                Check your card. Chase Sapphire, Amex Gold = 0%. Basic bank
                cards are often 2–3%.
              </p>
            </div>

            {/* Reset button */}
            {countryName && (
              <button
                onClick={onReset}
                className="flex items-center gap-1.5 text-[11px] text-text-tertiary transition-colors duration-150 hover:text-text-secondary"
              >
                <RotateCcw className="h-3 w-3" />
                Reset to {countryName} defaults
              </button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
