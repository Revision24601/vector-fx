"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface MarkupBarProps {
  dccMarkup: number;
  cardMarkup: number;
}

export default function MarkupBar({ dccMarkup, cardMarkup }: MarkupBarProps) {
  const maxMarkup = Math.max(dccMarkup, cardMarkup, 0.5);
  const dccWidth = Math.min((dccMarkup / maxMarkup) * 100, 100);
  const cardWidth = Math.min((cardMarkup / maxMarkup) * 100, 100);

  return (
    <div className="space-y-3">
      {/* DCC bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs text-text-secondary">DCC cost</span>
          <span
            className={cn(
              "font-mono text-xs tabular-nums",
              dccMarkup > 3 ? "text-accent-red" : dccMarkup > 1.5 ? "text-accent-amber" : "text-text-primary"
            )}
          >
            {dccMarkup.toFixed(2)}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-primary">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${dccWidth}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className={cn(
              "h-full rounded-full",
              dccMarkup > 3 ? "bg-accent-red" : dccMarkup > 1.5 ? "bg-accent-amber" : "bg-accent-cyan"
            )}
          />
        </div>
      </div>

      {/* Card bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs text-text-secondary">Card network cost</span>
          <span className="font-mono text-xs tabular-nums text-text-primary">
            {cardMarkup.toFixed(2)}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-primary">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${cardWidth}%` }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}
            className="h-full rounded-full bg-accent-blue"
          />
        </div>
      </div>
    </div>
  );
}
