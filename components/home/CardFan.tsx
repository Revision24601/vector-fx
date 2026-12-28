"use client";

import Link from "next/link";
import CardFace, { type CardFaceProps } from "@/components/cards/CardFace";
import TiltCard from "@/components/cards/TiltCard";
import { bankBrands, cardBrand, localBrand, networkBrands } from "@/lib/card-brands";
import { cn } from "@/lib/utils";

const { interac } = networkBrands;

/** One of each kind, back to front, spaced so every name can be read. */
const cards: { face: CardFaceProps; place: string }[] = [
  {
    face: { brand: localBrand("PIX"), title: "PIX", note: "Brazil", kind: "app" },
    place: "left-0 top-5 -rotate-12",
  },
  {
    face: { brand: interac, title: interac.wordmark, titleStyle: interac.style, note: "Canada" },
    place: "left-[4.5rem] top-0 -rotate-2",
  },
  {
    face: {
      brand: cardBrand(bankBrands.rbc, "Avion Visa Infinite"),
      issuer: "RBC",
      title: "Avion Visa Infinite",
    },
    place: "right-0 top-5 rotate-6",
  },
];

/** Three hovering cards that lead to the Payments page. */
export default function CardFan() {
  return (
    <Link
      href="/dashboard/payments"
      className="mx-auto mt-6 block w-fit max-w-full rounded-xl md:mx-0 md:mt-0"
    >
      <span aria-hidden className="relative block h-36 w-[21rem] max-w-full">
        {cards.map(({ face, place }) => (
          <span key={face.title} className={cn("absolute w-36", place)}>
            <TiltCard>
              <CardFace {...face} />
            </TiltCard>
          </span>
        ))}
      </span>
      <span className="block text-center text-sm text-text-secondary underline underline-offset-4">
        See the cards and ways to pay in each country
      </span>
    </Link>
  );
}
