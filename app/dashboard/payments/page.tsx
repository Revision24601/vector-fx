"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Info } from "lucide-react";
import CountryGrid, {
  type Country,
} from "@/components/dashboard/dcc/CountryGrid";
import AcceptanceGroup from "@/components/dashboard/payments/AcceptanceGroup";
import LocalMethods from "@/components/dashboard/payments/LocalMethods";
import { getCountryPayments, groupByAcceptance } from "@/lib/payment-methods";

export default function PaymentsPage() {
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);

  const payments = selectedCountry
    ? getCountryPayments(selectedCountry.code)
    : null;
  const grouped = payments ? groupByAcceptance(payments.networks) : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-6xl"
    >
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-light tracking-tight text-text-primary">
          Payment Methods by Country
        </h1>
        <p className="mt-1 text-xs text-text-secondary">
          Which cards and payment networks are accepted where you&apos;re going?
        </p>
      </div>

      {/* Country selector */}
      <div className="mb-8">
        <CountryGrid
          selected={selectedCountry}
          onSelect={setSelectedCountry}
        />
      </div>

      {/* Results */}
      {selectedCountry && payments && grouped ? (
        <motion.div
          key={selectedCountry.code}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="space-y-8"
        >
          {/* Country header */}
          <div className="flex items-center gap-3">
            <span className="text-2xl">{selectedCountry.flag}</span>
            <div>
              <h2 className="text-lg font-light tracking-tight text-text-primary">
                {selectedCountry.name}
              </h2>
              <p className="text-xs text-text-secondary">
                Payment network acceptance
              </p>
            </div>
          </div>

          {/* Acceptance groups */}
          {Object.entries(grouped).map(([label, networks], groupIdx) => (
            <AcceptanceGroup
              key={label}
              label={label}
              networks={networks}
              baseDelay={groupIdx * 0.1}
            />
          ))}

          {/* Local methods */}
          <LocalMethods
            methods={payments.localMethods}
            countryName={selectedCountry.name}
          />

          {/* Tip */}
          {payments.tip && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.3 }}
              className="flex items-start gap-3 rounded-md border border-accent-blue/15 bg-accent-blue/[0.04] px-4 py-3"
            >
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-blue" />
              <p className="text-xs leading-relaxed text-text-secondary">
                {payments.tip}
              </p>
            </motion.div>
          )}

          {/* Fine print */}
          <p className="text-[11px] leading-relaxed text-text-tertiary">
            Acceptance levels are editorial estimates based on typical traveler
            experiences. Actual acceptance varies by merchant, location, and
            terminal. When in doubt, carry a Visa or Mastercard and some local
            cash.
          </p>
        </motion.div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-bg-secondary">
            <span className="text-xl">💳</span>
          </div>
          <p className="mt-4 text-sm text-text-tertiary">
            Select a country to see which payment methods are accepted.
          </p>
        </div>
      )}
    </motion.div>
  );
}
