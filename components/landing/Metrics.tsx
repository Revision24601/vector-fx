"use client";

import { motion } from "framer-motion";

const fxPairs = [
  { pair: "EUR/USD", rate: "1.0842", change: "+0.12%", up: true },
  { pair: "GBP/USD", rate: "1.2651", change: "+0.08%", up: true },
  { pair: "USD/JPY", rate: "149.32", change: "-0.24%", up: false },
  { pair: "AUD/USD", rate: "0.6534", change: "+0.03%", up: true },
  { pair: "USD/CAD", rate: "1.3587", change: "-0.11%", up: false },
  { pair: "USD/CHF", rate: "0.8812", change: "+0.06%", up: true },
  { pair: "NZD/USD", rate: "0.6098", change: "-0.15%", up: false },
  { pair: "EUR/GBP", rate: "0.8572", change: "+0.04%", up: true },
];

export default function Metrics() {
  return (
    <section className="border-y border-border-default bg-bg-secondary/30">
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-7xl overflow-hidden"
      >
        <div className="flex items-center gap-0 overflow-x-auto scrollbar-none">
          {fxPairs.map((fx, i) => (
            <div
              key={fx.pair}
              className={`flex shrink-0 items-center gap-4 px-6 py-4 ${
                i < fxPairs.length - 1 ? "border-r border-border-default" : ""
              }`}
            >
              <span className="text-xs font-medium uppercase tracking-widest text-text-secondary">
                {fx.pair}
              </span>
              <span className="font-mono text-sm tabular-nums text-text-primary">
                {fx.rate}
              </span>
              <span
                className={`font-mono text-xs tabular-nums ${
                  fx.up ? "text-accent-green" : "text-accent-red"
                }`}
              >
                {fx.change}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
