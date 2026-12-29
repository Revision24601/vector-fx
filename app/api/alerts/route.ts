import type { NextRequest } from "next/server";
import { readCards } from "@/lib/alerts/advice";
import { answer, forOwner, missingSettings, safely, signedIn, type AlertsStatus } from "@/lib/alerts/http";
import { load, saveCards, signingKey } from "@/lib/alerts/store";

/** What's set up so far. Strangers only learn whether the site has alerts at all. */
export async function GET() {
  const status: AlertsStatus = { signedIn: await signedIn(), missing: missingSettings() };
  if (!status.signedIn || status.missing.includes("MONGODB_URI")) return answer(status);
  return safely(async () => {
    const [saved, { publicKey }] = await Promise.all([load(), signingKey()]);
    status.mine = {
      swarm: saved.swarmId !== undefined,
      heardAt: saved.heardAt?.toISOString() ?? null,
      phones: (saved.phones ?? []).map((phone) => phone.endpoint),
      cards: saved.cards ?? [],
      publicKey,
    };
    return answer(status);
  });
}

/** Saves the owner's cards. */
export async function PUT(request: NextRequest) {
  return forOwner(async () => {
    const cards = readCards(await request.json().catch(() => null));
    if (!cards) return answer({ error: "Those cards couldn't be read." }, 400);
    await saveCards(cards);
    return answer({ cards });
  });
}
