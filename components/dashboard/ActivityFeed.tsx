"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const activities = [
  {
    time: "14:32",
    event: "EUR/USD hedge executed",
    detail: "$1.2M @ 1.0842",
    type: "trade",
  },
  {
    time: "14:28",
    event: "GBP exposure alert",
    detail: "Threshold exceeded: £2.4M",
    type: "alert",
  },
  {
    time: "14:15",
    event: "Payment settled",
    detail: "TXN-4821 — $2.45M",
    type: "settlement",
  },
  {
    time: "13:58",
    event: "Rate alert triggered",
    detail: "USD/JPY crossed 149.50",
    type: "alert",
  },
  {
    time: "13:42",
    event: "New hedge recommendation",
    detail: "AUD/USD forward — 90 day",
    type: "recommendation",
  },
  {
    time: "13:30",
    event: "Netting calculation complete",
    detail: "3 entities — net: $840K",
    type: "settlement",
  },
];

const typeColors: Record<string, string> = {
  trade: "bg-accent-blue",
  alert: "bg-accent-amber",
  settlement: "bg-accent-green",
  recommendation: "bg-accent-cyan",
};

export default function ActivityFeed() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2, ease: "easeOut" }}
      className="rounded-md border border-border-default bg-bg-secondary"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border-default px-5 py-4">
        <h3 className="text-sm font-medium text-text-primary">
          Activity Feed
        </h3>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-green animate-pulse" />
          <span className="text-xs text-text-secondary">Live</span>
        </span>
      </div>

      {/* Items */}
      <div className="divide-y divide-border-subtle">
        {activities.map((item, i) => (
          <div
            key={i}
            className="flex items-start gap-3 px-5 py-3 transition-colors duration-150 hover:bg-bg-hover"
          >
            <div className="mt-1.5 flex flex-col items-center">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  typeColors[item.type] || "bg-text-tertiary"
                )}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-text-primary">
                {item.event}
              </p>
              <p className="mt-0.5 font-mono text-xs text-text-secondary truncate">
                {item.detail}
              </p>
            </div>
            <span className="shrink-0 font-mono text-[10px] tabular-nums text-text-tertiary">
              {item.time}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
