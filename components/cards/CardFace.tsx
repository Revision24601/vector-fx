import { Smartphone } from "lucide-react";
import { patterns, type CardBrand, type NetworkBrand } from "@/lib/card-brands";
import type { Acceptance } from "@/lib/payment-methods";
import { cn } from "@/lib/utils";

export interface CardFaceProps {
  brand: CardBrand;
  /** Small print at the top left, such as the bank's name. */
  issuer?: string;
  title: string;
  /** Networks write their name their own way. */
  titleStyle?: NetworkBrand["style"];
  note?: string;
  /** Apps and transfers aren't cards, so they get a phone instead of a chip. */
  kind?: "card" | "app";
  /** Colours the bar along the bottom. The words are always shown elsewhere too. */
  acceptance?: Acceptance;
  unchecked?: boolean;
  large?: boolean;
}

const bars: Record<Acceptance, string> = {
  widespread: "bg-accent-green",
  common: "bg-accent-blue",
  available: "bg-accent-cyan",
  limited: "bg-accent-amber",
  rare: "bg-accent-red",
  unavailable: "bg-accent-red",
};

/** The picture of a card. TiltCard gives it movement. */
export default function CardFace({
  brand,
  issuer,
  title,
  titleStyle,
  note,
  kind = "card",
  acceptance,
  unchecked,
  large,
}: CardFaceProps) {
  const pattern = patterns[brand.pattern];
  return (
    <span
      style={{
        color: brand.text,
        backgroundColor: brand.to,
        backgroundImage: `${pattern.image}, linear-gradient(135deg, ${brand.from}, ${brand.to})`,
        backgroundSize: `${pattern.size}, auto`,
      }}
      className={cn(
        "relative flex aspect-[1.586] w-full flex-col justify-between overflow-hidden rounded-xl ring-1 ring-inset ring-white/10",
        large ? "p-5" : "p-3"
      )}
    >
      <span className="flex min-h-5 items-start justify-between gap-2">
        {issuer ? (
          <span className={cn("font-semibold leading-tight", large ? "text-base" : "text-xs")}>
            {issuer}
          </span>
        ) : (
          <Mark kind={kind} large={large} />
        )}
        {unchecked ? (
          <span className="shrink-0 rounded bg-black/70 px-1.5 py-0.5 text-xs leading-tight text-white">
            Not checked
          </span>
        ) : (
          issuer && <Mark kind={kind} large={large} />
        )}
      </span>
      <span className="block">
        <span
          className={cn(
            "block leading-tight tracking-tight",
            titleStyle ? "font-bold" : "font-medium",
            titleStyle
              ? large
                ? "text-3xl"
                : "text-lg"
              : large
                ? "text-xl"
                : "line-clamp-3 text-[13px]",
            titleStyle === "italic" && "italic",
            titleStyle === "uppercase" && "tracking-widest"
          )}
        >
          {title}
        </span>
        {note && (
          <span
            className={cn("mt-1 leading-snug", large ? "block text-sm" : "line-clamp-2 text-xs")}
          >
            {note}
          </span>
        )}
      </span>
      {acceptance && (
        <span aria-hidden className={cn("absolute inset-x-0 bottom-0 h-1", bars[acceptance])} />
      )}
    </span>
  );
}

function Mark({ kind, large }: { kind: "card" | "app"; large?: boolean }) {
  if (kind === "app") {
    return <Smartphone aria-hidden className={large ? "h-6 w-6" : "h-4 w-4"} />;
  }
  return (
    <span
      aria-hidden
      className={cn(
        "block shrink-0 bg-gradient-to-br from-[#f0dfa0] via-[#cfae5c] to-[#a5802f] ring-1 ring-inset ring-black/20",
        large ? "h-8 w-11 rounded-md" : "h-[18px] w-6 rounded"
      )}
    />
  );
}
