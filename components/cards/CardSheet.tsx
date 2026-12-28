"use client";

import { useEffect, useId, useRef } from "react";
import { ExternalLink, X } from "lucide-react";
import { SourceLink } from "@/components/ui/SourceLink";
import type { Source } from "@/lib/country-facts";
import { cn } from "@/lib/utils";
import CardFace, { type CardFaceProps } from "./CardFace";
import TiltCard from "./TiltCard";

/** One card, ready to show in a grid and in the panel it opens. */
export interface CardView {
  id: string;
  /** The panel's heading, such as "RBC Avion Visa Infinite". */
  heading: string;
  face: CardFaceProps;
  facts: { label: string; value: string }[];
  note?: string;
  link?: { text: string; url: string };
  /** Null means nobody has checked it. */
  source: Source | null;
  /** Where the note comes from, when that's a different page. */
  noteSource?: Source;
}

/** Slides up from the bottom on phones, sits in the middle on wider screens. */
export default function CardSheet({ card, onClose }: { card: CardView; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  // No clean-up: leaving the page removes the dialog, and close() would call onClose.
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={headingId}
      onClose={onClose}
      onClick={(e) => {
        // The dialog itself is only hit outside the panel inside it.
        if (e.target === e.currentTarget) onClose();
      }}
      className="mx-auto mb-0 mt-auto max-h-[92dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-xl border border-border-default bg-bg-secondary text-text-primary backdrop:bg-black/70 open:animate-[sheet-in_200ms_ease-out] sm:my-auto sm:rounded-xl"
    >
      <div className="p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 id={headingId} className="pt-2.5 text-lg font-light leading-snug tracking-tight">
            {card.heading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-text-secondary transition-colors duration-150 hover:bg-bg-hover hover:text-text-primary"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <TiltCard className="mx-auto max-w-80">
          <CardFace {...card.face} note={undefined} large />
        </TiltCard>

        {card.facts.length > 0 && (
          <dl className="mt-5 divide-y divide-border-default border-y border-border-default">
            {card.facts.map(({ label, value }) => (
              <div key={label} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-sm text-text-secondary">{label}</dt>
                <dd className={cn("text-right text-base", /\d/.test(value) && "font-mono tabular-nums")}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {card.note && (
          <p className="mt-4 text-sm leading-relaxed text-text-primary">{card.note}</p>
        )}
        {card.link && (
          <a
            href={card.link.url}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm underline underline-offset-4"
          >
            {card.link.text}
            <ExternalLink className="h-3.5 w-3.5 text-text-secondary" aria-hidden />
          </a>
        )}
        <p className="mt-2 text-xs leading-relaxed text-text-tertiary">
          {card.source ? (
            <>
              Source: <SourceLink source={card.source} />
            </>
          ) : (
            "Not checked. Written in March 2026 without a source, so confirm it before you rely on it."
          )}
          {card.noteSource && (
            <>
              <br />
              Also: <SourceLink source={card.noteSource} />
            </>
          )}
        </p>
      </div>
    </dialog>
  );
}
