"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  type Acceptance,
  type NetworkBrand,
  networkBrands,
} from "@/lib/payment-methods";

interface PaymentCardProps {
  networkId: string;
  acceptance: Acceptance;
  note: string;
  delay?: number;
}

const acceptanceConfig: Record<
  Acceptance,
  { color: string; barColor: string; label: string }
> = {
  widespread: {
    color: "text-accent-green",
    barColor: "bg-accent-green",
    label: "Widely accepted",
  },
  common: {
    color: "text-accent-blue",
    barColor: "bg-accent-blue",
    label: "Common",
  },
  limited: {
    color: "text-accent-amber",
    barColor: "bg-accent-amber",
    label: "Limited",
  },
  rare: {
    color: "text-accent-red/70",
    barColor: "bg-accent-red/50",
    label: "Rare",
  },
  unavailable: {
    color: "text-text-tertiary",
    barColor: "bg-text-tertiary/30",
    label: "Not available",
  },
};

const springConfig = { stiffness: 300, damping: 20 };

export default function PaymentCard({
  networkId,
  acceptance,
  note,
  delay = 0,
}: PaymentCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const smoothX = useSpring(rotateX, springConfig);
  const smoothY = useSpring(rotateY, springConfig);

  const brand: NetworkBrand = networkBrands[networkId] || {
    id: networkId,
    name: networkId,
    gradientFrom: "#1a1a2e",
    gradientTo: "#16213e",
    textColor: "#e5e7eb",
    logoText: networkId.toUpperCase(),
    logoStyle: "uppercase" as const,
  };

  const config = acceptanceConfig[acceptance];

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    // Max 8 degrees of tilt
    rotateY.set(((x - centerX) / centerX) * 8);
    rotateX.set(((centerY - y) / centerY) * 8);
  }

  function handleMouseLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: "easeOut" }}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: smoothX,
          rotateY: smoothY,
          transformPerspective: 600,
        }}
        className="relative h-[140px] w-[200px] cursor-default overflow-hidden rounded-xl p-4 transition-shadow duration-200 hover:shadow-lg hover:shadow-black/20 sm:h-[150px] sm:w-[220px]"
        whileHover={{ scale: 1.03 }}
      >
        {/* Card background */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${brand.gradientFrom}, ${brand.gradientTo})`,
          }}
        />

        {/* Subtle card texture / glare */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.6) 0%, transparent 50%)",
          }}
        />

        {/* Content */}
        <div className="relative z-10">
          {/* Chip */}
          <div className="mb-3 h-5 w-7 rounded-sm bg-gradient-to-br from-yellow-300/40 to-yellow-600/30 ring-1 ring-white/10" />

          {/* Logo */}
          <p
            className={cn(
              "text-lg font-bold leading-none tracking-tight",
              brand.logoStyle === "italic" && "italic",
              brand.logoStyle === "uppercase" &&
                "uppercase tracking-widest text-base"
            )}
            style={{ color: brand.textColor }}
          >
            {brand.logoText}
          </p>

          {/* Acceptance note */}
          <p
            className="mt-2 text-[10px] leading-snug opacity-70"
            style={{ color: brand.textColor }}
          >
            {note}
          </p>
        </div>

        {/* Acceptance bar at bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <div className={cn("h-[3px]", config.barColor)} />
        </div>
      </motion.div>

      {/* Label below card */}
      <div className="mt-2 px-1">
        <p className="text-xs font-medium text-text-primary">{brand.name}</p>
        <p className={cn("text-[11px]", config.color)}>{config.label}</p>
      </div>
    </motion.div>
  );
}
