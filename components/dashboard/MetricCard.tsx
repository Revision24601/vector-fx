"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  delay?: number;
}

export default function MetricCard({
  label,
  value,
  change,
  isPositive,
  delay = 0,
}: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: "easeOut" }}
      className="rounded-md border border-border-default bg-bg-secondary p-5"
    >
      <p className="text-xs font-medium uppercase tracking-widest text-text-secondary">
        {label}
      </p>
      <p className="mt-2 font-mono text-2xl font-light tabular-nums text-text-primary">
        {value}
      </p>
      <div className="mt-2 flex items-center gap-1.5">
        <span
          className={cn(
            "inline-flex items-center rounded-full px-1.5 py-0.5 font-mono text-xs tabular-nums",
            isPositive
              ? "bg-accent-green/10 text-accent-green"
              : "bg-accent-red/10 text-accent-red"
          )}
        >
          {change}
        </span>
        <span className="text-xs text-text-tertiary">vs last period</span>
      </div>
    </motion.div>
  );
}
