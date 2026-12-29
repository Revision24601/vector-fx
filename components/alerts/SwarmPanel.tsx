"use client";

import Button, { buttonClass } from "@/components/ui/Button";
import { Problem, Section, Words } from "./parts";
import { callAlerts, useAction } from "./use-alerts";

const results: Record<string, string> = {
  failed: "Swarm didn't connect. Try again, and tap Allow on Foursquare's page.",
  missing: "Some settings are still missing in Vercel. They're listed above.",
};

export default function SwarmPanel({
  connected,
  heardAt,
  result,
  ready,
  reload,
}: {
  connected: boolean;
  heardAt: string | null;
  /** How the last try went, from the address Foursquare sent us back to. */
  result?: string;
  /** False until Foursquare's settings are in Vercel. */
  ready: boolean;
  reload: () => Promise<void>;
}) {
  const { busy, problem, run } = useAction();
  const heard =
    heardAt &&
    new Date(heardAt).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" });

  return (
    <Section title="Swarm">
      {connected ? (
        <>
          <Words>
            Connected.{" "}
            {heard
              ? `The last check-in arrived ${heard}.`
              : "No check-in has arrived yet. Check in somewhere to try it."}
          </Words>
          <Problem>{problem}</Problem>
          <Button
            look="quiet"
            disabled={busy}
            onClick={() =>
              run(async () => {
                const failed = await callAlerts("/swarm", "DELETE");
                if (!failed) await reload();
                return failed;
              })
            }
          >
            Disconnect
          </Button>
        </>
      ) : (
        <>
          <Words>
            Foursquare will tell this site each time you check in. It keeps your account number and
            the last country, never the places.
          </Words>
          <Problem>{(result && results[result]) || null}</Problem>
          {ready && (
            <a href="/api/alerts/swarm/connect" className={buttonClass()}>
              Connect Swarm
            </a>
          )}
        </>
      )}
    </Section>
  );
}
