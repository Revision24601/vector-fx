/** Shared by the /api/alerts routes. Server only. */
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { MyCard } from "./advice";
import { codeIsSet, PASS_COOKIE, passIsGood } from "./auth";

/** What GET /api/alerts tells the page. */
export interface AlertsStatus {
  signedIn: boolean;
  /** Settings still to add in Vercel, by name. */
  missing: string[];
  /** Only for the owner, once there's a database. */
  mine?: {
    swarm: boolean;
    /** When a check-in last arrived. */
    heardAt: string | null;
    phones: string[];
    cards: MyCard[];
    publicKey: string;
  };
}

export const answer = (data: object, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

export function missingSettings(): string[] {
  const names = ["MONGODB_URI", "FOURSQUARE_CLIENT_ID", "FOURSQUARE_CLIENT_SECRET"];
  return [...(codeIsSet() ? [] : ["ALERTS_CODE"]), ...names.filter((name) => !process.env[name])];
}

export async function signedIn(): Promise<boolean> {
  const pass = (await cookies()).get(PASS_COOKIE)?.value;
  return passIsGood(pass, Math.floor(Date.now() / 1000));
}

/** Runs something and turns a storage problem into a sentence the page can show. */
export async function safely(work: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await work();
  } catch (error) {
    console.error("Alerts:", error);
    return answer({ error: "The database didn't answer. Try again in a minute." }, 503);
  }
}

export async function forOwner(work: () => Promise<NextResponse>): Promise<NextResponse> {
  if (!(await signedIn())) return answer({ error: "Enter your setup code first." }, 401);
  return safely(work);
}
