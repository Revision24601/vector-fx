"use client";

import { motion } from "framer-motion";

export default function ChartPlaceholder() {
  // Mock bezier curve for EUR/USD
  const curvePath =
    "M 40 160 C 80 150, 120 100, 180 120 S 280 60, 340 80 S 440 40, 520 70 S 600 50, 660 45 S 720 55, 760 35";

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.15, ease: "easeOut" }}
      className="rounded-md border border-border-default bg-bg-secondary p-5"
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-text-primary">
            EUR/USD Rate
          </h3>
          <p className="mt-0.5 text-xs text-text-secondary">
            30-day historical
          </p>
        </div>
        <div className="flex items-center gap-3">
          {["1D", "1W", "1M", "3M"].map((period, i) => (
            <button
              key={period}
              className={`text-xs font-medium transition-colors duration-150 ${
                i === 2
                  ? "text-accent-blue"
                  : "text-text-tertiary hover:text-text-secondary"
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {/* Chart SVG */}
      <div className="relative h-48 w-full overflow-hidden rounded">
        <svg
          viewBox="0 0 800 200"
          className="h-full w-full"
          preserveAspectRatio="none"
        >
          {/* Horizontal gridlines */}
          {[40, 80, 120, 160].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="800"
              y2={y}
              stroke="var(--color-border-subtle)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          ))}

          {/* Vertical gridlines */}
          {[160, 320, 480, 640].map((x) => (
            <line
              key={x}
              x1={x}
              y1="0"
              x2={x}
              y2="200"
              stroke="var(--color-border-subtle)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          ))}

          {/* Area fill */}
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent-cyan)" stopOpacity="0.12" />
              <stop offset="100%" stopColor="var(--color-accent-cyan)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path
            d={`${curvePath} L 760 200 L 40 200 Z`}
            fill="url(#areaGrad)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          />

          {/* Data line */}
          <motion.path
            d={curvePath}
            fill="none"
            stroke="var(--color-accent-cyan)"
            strokeWidth="1.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
          />

          {/* Current price dot */}
          <motion.circle
            cx="760"
            cy="35"
            r="3"
            fill="var(--color-accent-cyan)"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 1.2 }}
          />
          <motion.circle
            cx="760"
            cy="35"
            r="6"
            fill="none"
            stroke="var(--color-accent-cyan)"
            strokeWidth="1"
            opacity="0.3"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.3, scale: 1 }}
            transition={{ duration: 0.3, delay: 1.2 }}
          />
        </svg>

        {/* Y-axis labels */}
        <div className="absolute left-2 top-0 flex h-full flex-col justify-between py-2">
          {["1.0900", "1.0870", "1.0840", "1.0810"].map((label) => (
            <span
              key={label}
              className="font-mono text-[10px] text-text-tertiary"
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom axis labels */}
      <div className="mt-2 flex justify-between px-6">
        {["Feb 1", "Feb 8", "Feb 15", "Feb 22", "Feb 28"].map((label) => (
          <span
            key={label}
            className="font-mono text-[10px] text-text-tertiary"
          >
            {label}
          </span>
        ))}
      </div>
    </motion.div>
  );
}
