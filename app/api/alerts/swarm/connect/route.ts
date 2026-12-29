import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { missingSettings, signedIn } from "@/lib/alerts/http";
import { signInUrl } from "@/lib/alerts/swarm";

export const dynamic = "force-dynamic";

/** Sends the owner to Foursquare's sign-in. */
export async function GET(request: NextRequest) {
  const back = (result: string) => NextResponse.redirect(new URL(`/alerts?swarm=${result}`, request.url));
  if (!(await signedIn())) return NextResponse.redirect(new URL("/alerts", request.url));
  if (missingSettings().length > 0) return back("missing");

  // Comes back with them, to prove the sign-in started here.
  const state = randomBytes(24).toString("base64url");
  const response = NextResponse.redirect(signInUrl(state));
  response.cookies.set("vector-fx.swarm", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/alerts/swarm",
    maxAge: 600,
  });
  return response;
}
