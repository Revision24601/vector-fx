"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import PageHeader from "@/components/ui/PageHeader";
import type { MyCard } from "@/lib/alerts/advice";
import type { AlertsStatus } from "@/lib/alerts/http";
import CardsPanel from "./CardsPanel";
import CodeForm from "./CodeForm";
import PhonePanel from "./PhonePanel";
import Preview from "./Preview";
import SwarmPanel from "./SwarmPanel";
import { Problem, Section, Words } from "./parts";
import { useAlerts } from "./use-alerts";

export default function AlertsTool({ swarmResult }: { swarmResult?: string }) {
  const { status, problem, reload } = useAlerts();

  return (
    <>
      <PageHeader title="Check-in alerts">
        Check in on Swarm, and your iPhone says how to pay.
      </PageHeader>
      <div className="space-y-4">
        {problem && (
          <Section title="Something's wrong">
            <Problem>{problem}</Problem>
            <Button look="quiet" onClick={reload}>
              Try again
            </Button>
          </Section>
        )}
        {status && status.missing.length > 0 && (
          <Section title="Still to add in Vercel">
            <ul className="space-y-1 font-mono text-sm text-text-primary">
              {status.missing.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
            <Words>Add them to the project&apos;s environment variables, then redeploy.</Words>
          </Section>
        )}
        {status && !status.signedIn && <CodeForm onDone={reload} />}
        {status?.mine && (
          <Mine mine={status.mine} missing={status.missing} result={swarmResult} reload={reload} />
        )}
      </div>
    </>
  );
}

function Mine({
  mine,
  missing,
  result,
  reload,
}: {
  mine: NonNullable<AlertsStatus["mine"]>;
  missing: string[];
  result?: string;
  reload: () => Promise<void>;
}) {
  // Edits stay here until they're saved, so "Try it" can show them first.
  const [cards, setCards] = useState<MyCard[]>(mine.cards);
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="space-y-4">
        <SwarmPanel
          connected={mine.swarm}
          heardAt={mine.heardAt}
          result={result}
          ready={missing.length === 0}
          reload={reload}
        />
        <PhonePanel phones={mine.phones} publicKey={mine.publicKey} reload={reload} />
        <Preview cards={cards} />
      </div>
      <CardsPanel cards={cards} saved={mine.cards} onChange={setCards} onSaved={reload} />
    </div>
  );
}
