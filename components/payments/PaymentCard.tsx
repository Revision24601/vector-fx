"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { networkBrands } from "@/lib/payment-methods";
import { cn } from "@/lib/utils";

const spring = { stiffness: 300, damping: 20 };
const MAX_TILT_DEGREES = 8;

export default function PaymentCard({ networkId, note }: { networkId: string; note: string }) {
  const brand = networkBrands[networkId];
  const still = useReducedMotion();
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, spring);
  const rotateY = useSpring(tiltY, spring);

  function tilt(e: React.MouseEvent<HTMLDivElement>) {
    if (still) return;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - left) / width - 0.5) * 2 * MAX_TILT_DEGREES);
    tiltX.set((0.5 - (e.clientY - top) / height) * 2 * MAX_TILT_DEGREES);
  }

  function flatten() {
    tiltX.set(0);
    tiltY.set(0);
  }

  return (
    <div>
      <motion.div
        aria-hidden
        onMouseMove={tilt}
        onMouseLeave={flatten}
        style={{
          rotateX,
          rotateY,
          transformPerspective: 600,
          background: `linear-gradient(135deg, ${brand.gradientFrom}, ${brand.gradientTo})`,
        }}
        className="flex h-24 flex-col justify-between overflow-hidden rounded-xl p-3"
      >
        <div className="h-5 w-7 rounded-sm bg-gradient-to-br from-yellow-300/40 to-yellow-600/30 ring-1 ring-white/10" />
        <p
          className={cn(
            "text-lg font-bold leading-none tracking-tight",
            brand.logoStyle === "italic" && "italic",
            brand.logoStyle === "uppercase" && "text-base uppercase tracking-widest"
          )}
          style={{ color: brand.textColor }}
        >
          {brand.logoText}
        </p>
      </motion.div>
      <p className="mt-2 text-sm font-medium text-text-primary">{brand.name}</p>
      <p className="text-xs leading-relaxed text-text-secondary">{note}</p>
    </div>
  );
}
