import { answer, forOwner } from "@/lib/alerts/http";
import { sendToPhones, TEST_ALERT } from "@/lib/alerts/receive";
import { load } from "@/lib/alerts/store";

/** Sends a test alert to every phone that has them on. */
export async function POST() {
  return forOwner(async () => {
    const sent = await sendToPhones(TEST_ALERT, (await load()).phones ?? []);
    return sent > 0 ? answer({ sent }) : answer({ error: "No phone took it. Turn alerts on again." }, 502);
  });
}
