"use client";

import { useMemo } from "react";

interface SparklineProps {
  currentRate: number;
  points?: number;
  width?: number;
  height?: number;
  color?: string;
  seed?: number;
}

// Seeded pseudo-random for deterministic sparklines per pair
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export default function Sparkline({
  currentRate,
  points = 30,
  width = 96,
  height = 32,
  color = "var(--color-accent-cyan)",
  seed = 42,
}: SparklineProps) {
  const pathData = useMemo(() => {
    const rng = seededRandom(seed);
    const values: number[] = [];

    // Generate synthetic walk ending at current rate
    // Walk backwards from current rate with small random steps
    const volatility = currentRate * 0.003; // 0.3% daily moves
    let val = currentRate;
    values.push(val);
    for (let i = 1; i < points; i++) {
      val = val + (rng() - 0.48) * volatility; // slight upward bias
      values.unshift(val);
    }

    // Normalize to SVG coordinates
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const padding = 2;

    const coords = values.map((v, i) => ({
      x: (i / (points - 1)) * width,
      y: padding + ((max - v) / range) * (height - padding * 2),
    }));

    // Build smooth path
    const d = coords
      .map((c, i) => (i === 0 ? `M ${c.x} ${c.y}` : `L ${c.x} ${c.y}`))
      .join(" ");

    return d;
  }, [currentRate, points, width, height, seed]);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
    >
      <path
        d={pathData}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
