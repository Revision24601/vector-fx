"use client";

import { motion } from "framer-motion";
import Sparkline from "./Sparkline";
import RangeBar from "./RangeBar";
import { cn } from "@/lib/utils";

interface RateRowProps {
  flag: string;
  pair: string;
  name: string;
  rate: number;
  change: number;
  percentile: number;
  seed: number;
  delay?: number;
}

export default function RateRow({
  flag,
  pair,
  name,
  rate,
  change,
  percentile,
  seed,
  delay = 0,
}: RateRowProps) {
  const isUp = change >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: "easeOut" }}
      className="flex items-center gap-4 border-b border-border-subtle px-5 py-4 transition-colors duration-150 hover:bg-bg-hover sm:gap-6"
    >
      {/* Flag + pair */}
      <div className="flex items-center gap-3 sm:w-44">
        <span className="text-xl">{flag}</span>
        <div>
          <p className="text-sm font-medium text-text-primary">{pair}</p>
          <p className="hidden text-[11px] text-text-tertiary sm:block">
            {name}
          </p>
        </div>
      </div>

      {/* Rate */}
      <div className="w-24 text-right sm:w-28">
        <span className="font-mono text-base tabular-nums text-accent-cyan sm:text-lg">
          {rate.toFixed(rate < 10 ? 4 : 2)}
        </span>
      </div>

      {/* 24h change */}
      <div className="w-16 text-right sm:w-20">
        <span
          className={cn(
            "font-mono text-xs tabular-nums",
            isUp ? "text-accent-green" : "text-accent-red"
          )}
        >
          {isUp ? "+" : ""}
          {change.toFixed(2)}%
        </span>
      </div>

      {/* Sparkline */}
      <div className="hidden md:block">
        <Sparkline
          currentRate={rate}
          seed={seed}
          color={
            isUp
              ? "var(--color-accent-green)"
              : "var(--color-accent-red)"
          }
        />
      </div>

      {/* Percentile / Range */}
      <div className="hidden flex-1 lg:block">
        <RangeBar percentile={percentile} />
      </div>
    </motion.div>
  );
}
