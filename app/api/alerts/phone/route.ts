import type { NextRequest } from "next/server";
import { answer, forOwner } from "@/lib/alerts/http";
import { readPhone, sendAlert } from "@/lib/alerts/push";
import { TEST_ALERT } from "@/lib/alerts/receive";
import { addPhone, removePhone, signingKey } from "@/lib/alerts/store";

/** Turns alerts on for a phone, and sends the first one to show that they work. */
export async function POST(request: NextRequest) {
  return forOwner(async () => {
    const phone = readPhone(await request.json().catch(() => null));
    if (!phone) {
      return answer({ error: "This device can't get alerts. Open Vector FX from an iPhone's Home Screen." }, 400);
    }
    if ((await sendAlert(phone, TEST_ALERT, await signingKey())) !== "sent") {
      return answer({ error: "Apple didn't accept the first alert. Try again in a minute." }, 502);
    }
    await addPhone(phone);
    return answer({ ok: true });
  });
}

export async function DELETE(request: NextRequest) {
  return forOwner(async () => {
    const { endpoint } = ((await request.json().catch(() => null)) ?? {}) as { endpoint?: unknown };
    if (typeof endpoint !== "string") return answer({ error: "Which phone?" }, 400);
    await removePhone(endpoint);
    return answer({ ok: true });
  });
}
