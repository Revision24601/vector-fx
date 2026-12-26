"use client";

import { cn } from "@/lib/utils";

interface RangeBarProps {
  percentile: number;
}

export default function RangeBar({ percentile }: RangeBarProps) {
  const rounded = Math.round(percentile);

  // Color based on how favorable
  const color =
    rounded >= 70
      ? "text-accent-green"
      : rounded >= 40
      ? "text-accent-blue"
      : "text-accent-amber";

  const dotColor =
    rounded >= 70
      ? "bg-accent-green"
      : rounded >= 40
      ? "bg-accent-blue"
      : "bg-accent-amber";

  return (
    <div className="flex items-center gap-3">
      {/* Mini range bar */}
      <div className="relative h-1 w-16 rounded-full bg-bg-primary">
        <div
          className={cn("absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full", dotColor)}
          style={{ left: `${Math.max(0, Math.min(100, rounded)) * 0.85}%` }}
        />
      </div>

      {/* Percentile text */}
      <span className={cn("text-xs", color)}>
        Better than {rounded}% of last 12 months
      </span>
    </div>
  );
}
