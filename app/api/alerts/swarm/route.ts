import { answer, forOwner } from "@/lib/alerts/http";
import { forgetSwarm } from "@/lib/alerts/store";

/** Stops listening to Swarm, and forgets the account and the last country. */
export async function DELETE() {
  return forOwner(async () => {
    await forgetSwarm();
    return answer({ ok: true });
  });
}
