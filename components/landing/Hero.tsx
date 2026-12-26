"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Grid overlay */}
      <div className="grid-overlay pointer-events-none absolute inset-0" />

      {/* Subtle radial glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-blue/[0.03] blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-32 md:pb-32 md:pt-44">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-3xl"
        >
          {/* Status badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-secondary px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-green animate-pulse" />
            <span className="text-xs font-medium text-text-secondary">
              Live market data — 47 currency pairs
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl font-extralight leading-[1.1] tracking-tight text-text-primary md:text-7xl">
            Institutional-grade
            <br />
            <span className="text-text-secondary">FX intelligence</span>
          </h1>

          {/* Subheadline */}
          <p className="mt-6 max-w-xl text-base font-light leading-relaxed text-text-secondary md:text-lg">
            Real-time exposure analytics, automated hedging strategy, and
            intelligent payments routing — built for finance operators, payments
            leaders, and CFOs.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex items-center gap-4">
            <Link
              href="#"
              className="rounded-md border border-accent-blue/40 bg-accent-blue/10 px-6 py-2.5 text-sm font-medium text-accent-blue transition-all duration-150 hover:border-accent-blue/60 hover:bg-accent-blue/20"
            >
              Request Access
            </Link>
            <Link
              href="/dashboard"
              className="group flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors duration-150 hover:text-text-primary"
            >
              View Platform
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </motion.div>

        {/* Decorative data points */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
          className="mt-20 grid grid-cols-2 gap-px border border-border-default rounded-md overflow-hidden md:grid-cols-4"
        >
          {[
            { label: "Daily Volume", value: "$4.2B", sub: "processed" },
            { label: "Currency Pairs", value: "47", sub: "monitored" },
            { label: "Avg Latency", value: "12ms", sub: "execution" },
            { label: "Uptime", value: "99.97%", sub: "last 365 days" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-bg-secondary/50 px-6 py-5 text-center"
            >
              <p className="text-xs font-medium uppercase tracking-widest text-text-tertiary">
                {stat.label}
              </p>
              <p className="mt-2 font-mono text-2xl font-light tabular-nums text-text-primary">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-text-secondary">{stat.sub}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
