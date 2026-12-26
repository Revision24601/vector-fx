"use client";

import { motion } from "framer-motion";
import { Smartphone } from "lucide-react";
import type { LocalPaymentMethod } from "@/lib/payment-methods";

interface LocalMethodsProps {
  methods: LocalPaymentMethod[];
  countryName: string;
}

export default function LocalMethods({
  methods,
  countryName,
}: LocalMethodsProps) {
  if (methods.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="rounded-md border border-border-default bg-bg-secondary p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <Smartphone className="h-4 w-4 text-text-secondary" />
        <p className="text-xs font-medium uppercase tracking-widest text-text-secondary">
          Local payment methods in {countryName}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {methods.map((method) => (
          <div
            key={method.name}
            className="rounded-md bg-bg-primary p-3 transition-colors duration-150 hover:bg-bg-hover"
          >
            <p className="text-sm font-medium text-text-primary">
              {method.name}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
              {method.description}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
