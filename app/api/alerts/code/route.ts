import type { NextRequest } from "next/server";
import { codeIsSet, codeMatches, newPass, PASS_COOKIE, PASS_SECONDS, SHORTEST_CODE } from "@/lib/alerts/auth";
import { answer, missingSettings, safely } from "@/lib/alerts/http";
import { countTry } from "@/lib/alerts/store";

const MOST_TRIES = 20;

/** Swaps the setup code for a pass that lasts a year on this device. */
export async function POST(request: NextRequest) {
  if (!codeIsSet()) {
    return answer({ error: `Add ALERTS_CODE in Vercel first, with at least ${SHORTEST_CODE} characters.` }, 503);
  }
  if (missingSettings().includes("MONGODB_URI")) {
    return answer({ error: "Add MongoDB in Vercel first." }, 503);
  }
  return safely(async () => {
    const { code } = ((await request.json().catch(() => null)) ?? {}) as { code?: unknown };
    if ((await countTry(new Date())) > MOST_TRIES) {
      return answer({ error: "Too many tries. Wait until the next hour." }, 429);
    }
    if (typeof code !== "string" || !codeMatches(code)) return answer({ error: "That's not the code." }, 401);

    const response = answer({ ok: true });
    response.cookies.set(PASS_COOKIE, newPass(Math.floor(Date.now() / 1000)), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: PASS_SECONDS,
    });
    return response;
  });
}
