"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft } from "lucide-react";
import CardFace from "@/components/cards/CardFace";
import CardGrid from "@/components/cards/CardGrid";
import TiltCard from "@/components/cards/TiltCard";
import { cardListSource, type Bank } from "@/lib/bank-cards";
import { SourceLink } from "@/components/ui/SourceLink";
import { bankCardView } from "./card-views";

const count = (n: number) => `${n} ${n === 1 ? "card" : "cards"}`;

/** Every bank as a small stack of cards. Tapping one lays out its cards. */
export default function BankShelf({ country, banks }: { country: string; banks: Bank[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const section = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const cameFrom = useRef<string | null>(null);
  const bank = banks.find((b) => b.id === openId);
  const total = banks.reduce((sum, b) => sum + b.cards.length, 0);

  // Move focus with the view: to the bank's name going in, back to its stack coming out.
  useEffect(() => {
    if (openId) {
      cameFrom.current = openId;
      section.current?.scrollIntoView();
      heading.current?.focus({ preventScroll: true });
    } else if (cameFrom.current) {
      document.getElementById(`bank-${cameFrom.current}`)?.focus();
      cameFrom.current = null;
    }
  }, [openId]);

  return (
    <section ref={section} aria-labelledby="banks" className="scroll-mt-4 space-y-4">
      {bank ? (
        <>
          <div>
            <button
              type="button"
              onClick={() => setOpenId(null)}
              className="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm text-text-secondary transition-colors duration-150 hover:text-text-primary"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
              All banks
            </button>
            <h2
              id="banks"
              ref={heading}
              tabIndex={-1}
              className="text-lg font-light tracking-tight text-text-primary outline-none"
            >
              {bank.name}{" "}
              <span className="text-sm text-text-secondary">{count(bank.cards.length)}</span>
            </h2>
          </div>
          <CardGrid cards={bank.cards.map((card) => bankCardView(card, bank))} />
        </>
      ) : (
        <>
          <div>
            <h2 id="banks" className="text-lg font-light tracking-tight text-text-primary">
              Banks in {country}
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              {total} personal credit cards. Tap a bank to see its cards and their fees.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4">
            {banks.map((b) => (
              <li key={b.id}>
                <TiltCard
                  id={`bank-${b.id}`}
                  label={`${b.name}, ${count(b.cards.length)}`}
                  onOpen={() => setOpenId(b.id)}
                  className="pt-2"
                >
                  <Behind color={b.brand.from} className="inset-x-4 -top-2 opacity-50" />
                  <Behind color={b.brand.from} className="inset-x-2 -top-1 opacity-75" />
                  <CardFace brand={b.brand} title={b.name} note={count(b.cards.length)} />
                </TiltCard>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="text-xs leading-relaxed text-text-tertiary">
        Most cards and fees are a copy of the list in <SourceLink source={cardListSource} />. The
        rest come from each company&apos;s own site. Business, debit and prepaid cards aren&apos;t
        included. Fees can change, so check with the bank.
      </p>
    </section>
  );
}

/** The edge of another card in the stack. */
function Behind({ color, className }: { color: string; className: string }) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: color }}
      className={`absolute h-10 rounded-t-xl ring-1 ring-inset ring-white/10 ${className}`}
    />
  );
}
