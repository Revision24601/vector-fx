"use client";

import PaymentCard from "./PaymentCard";
import type { PaymentNetwork } from "@/lib/payment-methods";

interface AcceptanceGroupProps {
  label: string;
  networks: PaymentNetwork[];
  baseDelay?: number;
}

export default function AcceptanceGroup({
  label,
  networks,
  baseDelay = 0,
}: AcceptanceGroupProps) {
  if (networks.length === 0) return null;

  return (
    <div>
      <p className="mb-4 text-xs font-medium uppercase tracking-widest text-text-secondary">
        {label}
      </p>
      <div className="flex flex-wrap gap-4">
        {networks.map((network, i) => (
          <PaymentCard
            key={network.id}
            networkId={network.id}
            acceptance={network.acceptance}
            note={network.note}
            delay={baseDelay + i * 0.04}
          />
        ))}
      </div>
    </div>
  );
}
