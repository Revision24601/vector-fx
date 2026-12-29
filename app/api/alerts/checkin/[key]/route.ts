import type { NextRequest } from "next/server";
import { answer } from "@/lib/alerts/http";
import { isOurAddress, receive } from "@/lib/alerts/receive";

/**
 * The address Foursquare calls when someone checks in. There's no sign-in: the
 * key in it is the way in. Anything but a quick 200 counts as a failure there.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  if (!isOurAddress((await params).key)) return answer({ error: "Not found" }, 404);
  try {
    const outcome = await receive(new URLSearchParams(await request.text()));
    // Says what happened, but never where.
    if (outcome !== "sent") console.warn("A check-in made no alert:", outcome);
    return answer({ ok: true });
  } catch (error) {
    console.error("A check-in couldn't be handled:", error);
    return answer({ error: "Try again" }, 500);
  }
}
