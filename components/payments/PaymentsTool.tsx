"use client";

import { useState } from "react";
import CountryPicker from "@/components/ui/CountryPicker";
import Disclosure from "@/components/ui/Disclosure";
import PageHeader from "@/components/ui/PageHeader";
import Panel from "@/components/ui/Panel";
import { FactLine, SourceLink } from "@/components/ui/SourceLink";
import type { Country } from "@/lib/countries";
import { getCountryFacts } from "@/lib/country-facts";
import {
  getCountryPayments,
  groupByAcceptance,
  type LocalPaymentMethod,
  type PaymentNetwork,
} from "@/lib/payment-methods";
import PaymentCard from "./PaymentCard";

export default function PaymentsTool() {
  const [country, setCountry] = useState<Country | null>(null);

  return (
    <>
      <PageHeader title="Payments by Country">
        Which cards and local methods work where you&apos;re going.
      </PageHeader>
      <div className="space-y-4">
        <CountryPicker selected={country} onSelect={setCountry} />
        {country && <CountryPayments key={country.code} country={country} />}
      </div>
    </>
  );
}

function CountryPayments({ country }: { country: Country }) {
  const facts = getCountryFacts(country.code);
  const { networks, localMethods } = getCountryPayments(country.code) ?? {
    networks: [],
    localMethods: [],
  };
  const checkedNetworks = networks.filter((n) => n.source);
  const checkedMethods = localMethods.filter((m) => m.source);
  const olderNetworks = networks.filter((n) => !n.source);
  const olderMethods = localMethods.filter((m) => !m.source);

  return (
    <>
      <Panel className="space-y-4">
        <FactLine label="Cards" fact={facts.cards} />
        <FactLine label="ATMs" fact={facts.atm} />
        {facts.rateNote && <FactLine label="Exchange rate" fact={facts.rateNote} />}
      </Panel>

      <Panel className="space-y-5">
        <h2 className="text-sm font-medium text-text-primary">Card networks</h2>
        {checkedNetworks.length > 0 ? (
          <>
            <Networks networks={checkedNetworks} />
            <SourceLink source={checkedNetworks[0].source!} />
          </>
        ) : (
          <p className="text-sm text-text-secondary">Not verified yet for {country.name}</p>
        )}
        <h2 className="text-sm font-medium text-text-primary">Local ways to pay</h2>
        {checkedMethods.length > 0 ? (
          <Methods methods={checkedMethods} />
        ) : (
          <p className="text-sm text-text-secondary">Not verified yet for {country.name}</p>
        )}
      </Panel>

      {(olderNetworks.length > 0 || olderMethods.length > 0) && (
        <Disclosure title="Older notes, not verified">
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-text-secondary">
              Written in March 2026 without a source. Treat these as a starting point and check
              before you rely on them.
            </p>
            <Networks networks={olderNetworks} />
            {olderMethods.length > 0 && (
              <>
                <h3 className="text-sm font-medium text-text-primary">Local ways to pay</h3>
                <Methods methods={olderMethods} />
              </>
            )}
          </div>
        </Disclosure>
      )}
    </>
  );
}

function Networks({ networks }: { networks: PaymentNetwork[] }) {
  return groupByAcceptance(networks).map((group) => (
    <div key={group.label}>
      <h3 className="mb-2 text-xs font-medium text-text-secondary">{group.label}</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {group.networks.map((network) => (
          <PaymentCard key={network.id} networkId={network.id} note={network.note} />
        ))}
      </div>
    </div>
  ));
}

function Methods({ methods }: { methods: LocalPaymentMethod[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {methods.map((method) => (
        <li key={method.name} className="rounded-md bg-bg-primary p-3">
          <p className="text-sm font-medium text-text-primary">{method.name}</p>
          <p className="mt-1 text-xs leading-relaxed text-text-secondary">{method.description}</p>
          {method.source && <SourceLink source={method.source} />}
        </li>
      ))}
    </ul>
  );
}
