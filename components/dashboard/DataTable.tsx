"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const transactions = [
  {
    id: "TXN-4821",
    date: "2026-02-28",
    pair: "EUR/USD",
    amount: "$2,450,000",
    rate: "1.0842",
    status: "Settled",
    statusColor: "accent-green",
  },
  {
    id: "TXN-4820",
    date: "2026-02-28",
    pair: "GBP/USD",
    amount: "$1,180,000",
    rate: "1.2651",
    status: "Pending",
    statusColor: "accent-amber",
  },
  {
    id: "TXN-4819",
    date: "2026-02-27",
    pair: "USD/JPY",
    amount: "$3,720,000",
    rate: "149.32",
    status: "Settled",
    statusColor: "accent-green",
  },
  {
    id: "TXN-4818",
    date: "2026-02-27",
    pair: "AUD/USD",
    amount: "$890,000",
    rate: "0.6534",
    status: "Failed",
    statusColor: "accent-red",
  },
  {
    id: "TXN-4817",
    date: "2026-02-26",
    pair: "USD/CAD",
    amount: "$1,560,000",
    rate: "1.3587",
    status: "Settled",
    statusColor: "accent-green",
  },
];

const columns = ["Transaction", "Date", "Pair", "Amount", "Rate", "Status"];

export default function DataTable() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.25, ease: "easeOut" }}
      className="rounded-md border border-border-default bg-bg-secondary"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border-default px-5 py-4">
        <h3 className="text-sm font-medium text-text-primary">
          Recent Transactions
        </h3>
        <button className="text-xs font-medium text-accent-blue transition-colors duration-150 hover:text-accent-blue/80">
          View all
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border-default">
              {columns.map((col) => (
                <th
                  key={col}
                  className="px-5 py-3 text-left text-xs font-medium uppercase tracking-widest text-text-secondary"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx, i) => (
              <tr
                key={tx.id}
                className={cn(
                  "transition-colors duration-150 hover:bg-bg-hover",
                  i < transactions.length - 1 && "border-b border-border-subtle"
                )}
              >
                <td className="px-5 py-3 font-mono text-xs text-text-primary">
                  {tx.id}
                </td>
                <td className="px-5 py-3 font-mono text-xs tabular-nums text-text-secondary">
                  {tx.date}
                </td>
                <td className="px-5 py-3 text-xs font-medium text-text-primary">
                  {tx.pair}
                </td>
                <td className="px-5 py-3 font-mono text-xs tabular-nums text-text-primary">
                  {tx.amount}
                </td>
                <td className="px-5 py-3 font-mono text-xs tabular-nums text-text-secondary">
                  {tx.rate}
                </td>
                <td className="px-5 py-3">
                  <span className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        tx.statusColor === "accent-green" && "bg-accent-green",
                        tx.statusColor === "accent-amber" && "bg-accent-amber",
                        tx.statusColor === "accent-red" && "bg-accent-red"
                      )}
                    />
                    <span className="text-xs text-text-secondary">
                      {tx.status}
                    </span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
