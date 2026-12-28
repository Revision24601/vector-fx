"use client";

import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

const MAX_TILT_DEGREES = 10;
const spring = { stiffness: 300, damping: 22 };
/** A finger that moves further than this is tilting the card, not tapping it. */
const TAP_SLOP_PX = 8;

interface TiltCardProps {
  children: React.ReactNode;
  /** Makes the card a button. Without it, the card only moves. */
  onOpen?: () => void;
  /** What a screen reader says for the button. */
  label?: string;
  id?: string;
  className?: string;
}

/**
 * Sits slightly raised, then tilts and catches the light under a mouse or a
 * finger. Sliding up or down over it still scrolls the page.
 */
export default function TiltCard({ children, onOpen, label, id, className }: TiltCardProps) {
  const still = useReducedMotion();
  const pressedAt = useRef<{ x: number; y: number } | null>(null);
  const slid = useRef(false);

  // Where the pointer is on the card, 0 to 1 each way, and how far it's lifted.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const lifted = useMotionValue(0);
  const x = useSpring(px, spring);
  const y = useSpring(py, spring);
  const lift = useSpring(lifted, spring);

  const rotateY = useTransform(x, [0, 1], [-MAX_TILT_DEGREES, MAX_TILT_DEGREES]);
  const rotateX = useTransform(y, [0, 1], [MAX_TILT_DEGREES, -MAX_TILT_DEGREES]);
  const scale = useTransform(lift, [0, 1], [1, 1.04]);
  const lightX = useTransform(x, [0, 1], [0, 100]);
  const lightY = useTransform(y, [0, 1], [0, 100]);
  const light = useMotionTemplate`radial-gradient(circle at ${lightX}% ${lightY}%, rgb(255 255 255 / 0.3), transparent 60%)`;

  const follow = (e: React.PointerEvent<HTMLElement>) => {
    if (still) return;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    px.set(Math.min(1, Math.max(0, (e.clientX - left) / width)));
    py.set(Math.min(1, Math.max(0, (e.clientY - top) / height)));
    lifted.set(1);
  };
  const settle = () => {
    px.set(0.5);
    py.set(0.5);
    lifted.set(0);
  };

  const pointer = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      pressedAt.current = { x: e.clientX, y: e.clientY };
      slid.current = false;
      follow(e);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const start = pressedAt.current;
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP_SLOP_PX) {
        slid.current = true;
      }
      follow(e);
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      pressedAt.current = null;
      if (e.pointerType !== "mouse") settle();
    },
    onPointerCancel: () => {
      pressedAt.current = null;
      settle();
    },
    onPointerLeave: settle,
  };

  const card = (
    <motion.span
      style={{ rotateX, rotateY, scale, transformPerspective: 700 }}
      className="relative block rounded-xl shadow-[0_4px_12px_rgb(0_0_0/0.45)]"
    >
      <motion.span
        aria-hidden
        style={{ opacity: lift }}
        className="absolute inset-0 rounded-xl shadow-[0_18px_36px_rgb(0_0_0/0.6)]"
      />
      {children}
      <motion.span
        aria-hidden
        style={{ opacity: lift, background: light }}
        className="pointer-events-none absolute inset-0 rounded-xl"
      />
    </motion.span>
  );

  const shared = cn("block w-full touch-pan-y select-none rounded-xl text-left", className);
  if (!onOpen) {
    return (
      <span className={shared} {...pointer}>
        {card}
      </span>
    );
  }
  return (
    <button
      type="button"
      id={id}
      aria-label={label}
      className={cn(shared, "cursor-pointer [-webkit-touch-callout:none]")}
      {...pointer}
      onClick={(e) => {
        // detail is 0 for the keyboard, which never slides.
        if (e.detail === 0 || !slid.current) onOpen();
      }}
    >
      {card}
    </button>
  );
}
