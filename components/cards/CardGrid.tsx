"use client";

import { useState } from "react";
import CardFace from "./CardFace";
import CardSheet, { type CardView } from "./CardSheet";
import TiltCard from "./TiltCard";

/** Cards two across on a phone. Tapping one opens its details. */
export default function CardGrid({ cards }: { cards: CardView[] }) {
  const [open, setOpen] = useState<CardView | null>(null);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <li key={card.id}>
            <TiltCard label={buttonLabel(card)} onOpen={() => setOpen(card)}>
              <CardFace {...card.face} />
            </TiltCard>
          </li>
        ))}
      </ul>
      {open && <CardSheet card={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function buttonLabel({ heading, source }: CardView): string {
  return source ? `${heading}, details` : `${heading}, not checked, details`;
}
