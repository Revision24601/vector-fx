"use client";

import { motion } from "framer-motion";
import MetricCard from "@/components/dashboard/MetricCard";
import ChartPlaceholder from "@/components/dashboard/ChartPlaceholder";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import DataTable from "@/components/dashboard/DataTable";

const metrics = [
  {
    label: "Total Exposure",
    value: "$12.4M",
    change: "+3.2%",
    isPositive: true,
  },
  {
    label: "Active Hedges",
    value: "14",
    change: "+2",
    isPositive: true,
  },
  {
    label: "Unrealized P&L",
    value: "-$43.2K",
    change: "-0.3%",
    isPositive: false,
  },
  {
    label: "Pending Payments",
    value: "$1.18M",
    change: "-12.4%",
    isPositive: true,
  },
];

export default function DashboardPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-7xl space-y-6"
    >
      {/* Page header */}
      <div>
        <h1 className="text-xl font-light tracking-tight text-text-primary">
          Overview
        </h1>
        <p className="mt-1 text-xs text-text-secondary">
          Real-time FX exposure and activity — as of{" "}
          <span className="font-mono tabular-nums">14:32 UTC</span>
        </p>
      </div>

      {/* Metric cards row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m, i) => (
          <MetricCard key={m.label} {...m} delay={i * 0.05} />
        ))}
      </div>

      {/* Chart + Activity Feed */}
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartPlaceholder />
        </div>
        <div className="lg:col-span-2">
          <ActivityFeed />
        </div>
      </div>

      {/* Data table */}
      <DataTable />
    </motion.div>
  );
}
