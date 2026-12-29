"use client";

import { useEffect, useState } from "react";
import CardGrid from "@/components/cards/CardGrid";
import CountryPicker from "@/components/ui/CountryPicker";
import PageHeader from "@/components/ui/PageHeader";
import Panel from "@/components/ui/Panel";
import { FactLine } from "@/components/ui/SourceLink";
import { getBanks } from "@/lib/bank-cards";
import { countries, type Country } from "@/lib/countries";
import { getCountryFacts } from "@/lib/country-facts";
import { getCountryPayments, groupByAcceptance } from "@/lib/payment-methods";
import BankShelf from "./BankShelf";
import { localMethodView, networkView } from "./card-views";

/** Canada first: it's the only country with bank cards so far. */
const START = countries.find((c) => c.code === "CA")!;

export default function PaymentsTool() {
  const [country, setCountry] = useState<Country>(START);

  // Alerts link here with a country, such as "?country=JP".
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("country");
    const asked = countries.find((c) => c.code === code);
    if (asked) setCountry(asked);
  }, []);

  return (
    <>
      <PageHeader title="Payments by Country">
        The cards and ways to pay in each country. Tap one for details.
      </PageHeader>
      <div className="space-y-6">
        <CountryPicker selected={country} onSelect={setCountry} />
        <CountryPayments key={country.code} country={country} />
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
  const banks = getBanks(country.code);

  return (
    <>
      <Panel className="space-y-4">
        <FactLine label="Cards" fact={facts.cards} />
        <FactLine label="ATMs" fact={facts.atm} />
        {facts.rateNote && <FactLine label="Exchange rate" fact={facts.rateNote} />}
      </Panel>

      <section aria-labelledby="ways" className="space-y-4">
        <h2 id="ways" className="text-lg font-light tracking-tight text-text-primary">
          Ways to pay
        </h2>
        {networks.length === 0 && localMethods.length === 0 && (
          <p className="text-sm text-text-secondary">Not verified yet for {country.name}</p>
        )}
        {groupByAcceptance(networks).map((group) => (
          <Shelf key={group.label} title={group.label}>
            <CardGrid cards={group.networks.map((n) => networkView(n, country.name))} />
          </Shelf>
        ))}
        {localMethods.length > 0 && (
          <Shelf title="Local ways to pay">
            <CardGrid cards={localMethods.map((m) => localMethodView(m, country.name))} />
          </Shelf>
        )}
      </section>

      {banks.length > 0 && <BankShelf country={country.name} banks={banks} />}
    </>
  );
}

function Shelf({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium text-text-secondary">{title}</h3>
      {children}
    </div>
  );
}
