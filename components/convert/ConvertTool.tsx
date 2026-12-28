"use client";

import { useState } from "react";
import AmountInput from "@/components/ui/AmountInput";
import CountryPicker from "@/components/ui/CountryPicker";
import CurrencySelect from "@/components/ui/CurrencySelect";
import Disclosure from "@/components/ui/Disclosure";
import NumberField from "@/components/ui/NumberField";
import PageHeader from "@/components/ui/PageHeader";
import Panel from "@/components/ui/Panel";
import RateLine, { RateProblem } from "@/components/ui/RateLine";
import { FactLine } from "@/components/ui/SourceLink";
import { atmCost, boothCost, cardCost, compareMethods } from "@/lib/costs";
import type { Country } from "@/lib/countries";
import { getBoothEstimate, getCountryFacts } from "@/lib/country-facts";
import { getCurrency, OFFICIAL_RATE_ONLY } from "@/lib/currencies";
import { currencyDecimals, formatLocal, formatMoney, formatPercent } from "@/lib/format";
import { parseAmount } from "@/lib/parse-amount";
import type { PairRate } from "@/lib/rates";
import { feeDefaults } from "@/lib/settings";
import { useJson } from "@/lib/use-json";
import { useSettings } from "@/lib/use-settings";
import MethodCard, { type MethodView } from "./MethodCard";

export default function ConvertTool() {
  const { settings, update, setHomeCurrency } = useSettings();
  const { homeCurrency: home, cardFeePct, debitFeePct, bankAtmFee } = settings;
  const [country, setCountry] = useState<Country | null>(null);
  const [spendText, setSpendText] = useState("");
  const [ownerFee, setOwnerFee] = useState<number | null>(null);
  const [boothMarkup, setBoothMarkup] = useState<number | null>(null);
  const [withdrawals, setWithdrawals] = useState(1);

  const chooseCountry = (next: Country) => {
    setCountry(next);
    setSpendText(String(getCurrency(next.currency)?.defaultSpend ?? ""));
    setOwnerFee(getCountryFacts(next.code).atm?.fee ?? null);
    setBoothMarkup(getBoothEstimate(next.code));
    setWithdrawals(1);
  };

  const local = country?.currency ?? "";
  const facts = country && getCountryFacts(country.code);
  const sameCurrency = local === home;
  const noUsableRate = OFFICIAL_RATE_ONLY.has(local);
  const active = country !== null && !sameCurrency && !noUsableRate;
  const rate = useJson<PairRate>(active ? `/api/rates?from=${local}&to=${home}` : null);
  const cash = active ? parseAmount(spendText, currencyDecimals(local)) : null;
  const hints = feeDefaults(home);

  return (
    <>
      <PageHeader title="Cash vs Card vs ATM">
        What each way of paying really costs in your own money.
      </PageHeader>

      <div className="space-y-4">
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <CountryPicker selected={country} onSelect={chooseCountry} />
          {active && (
            <AmountInput
              label="How much will you spend?"
              hint={`In ${local}. Change it to suit your trip.`}
              currency={local}
              value={spendText}
              onChange={setSpendText}
            />
          )}
        </div>

        {country && sameCurrency && (
          <Panel>
            <p className="text-base text-text-primary">No conversion needed</p>
            <p className="mt-1 text-sm text-text-secondary">
              {country.name} uses {home}, so there&apos;s no exchange rate or foreign fee to compare.
            </p>
          </Panel>
        )}

        {country && noUsableRate && facts && (
          <Panel className="space-y-4 border-accent-amber/40">
            <p className="text-xl font-light text-accent-amber">Bring cash to {country.name}</p>
            <FactLine label="Cards" fact={facts.cards} />
            <FactLine label="ATMs" fact={facts.atm} />
            <FactLine label="Why there's no total here" fact={facts.rateNote} />
          </Panel>
        )}

        {rate.status === "loading" && (
          <Panel className="text-sm text-text-secondary">Getting the {local} rate</Panel>
        )}
        {rate.status === "error" && <RateProblem onRetry={rate.retry} />}
        {rate.data && facts && country && cash !== null && cash > 0 && (
          <Results
            views={methodViews({
              cash,
              mid: rate.data.rate,
              cardsWork: facts.foreignCardsWork,
              country,
              ownerFee,
              boothMarkup,
              withdrawals,
              cardFeePct,
              debitFeePct,
              bankAtmFee,
              home,
            })}
            home={home}
            country={country}
          />
        )}
        {rate.data && <RateLine rate={rate.data} />}

        {active && facts && (
          <Panel className="space-y-4">
            <FactLine label={`Cards in ${country.name}`} fact={facts.cards} />
            <FactLine label={`ATMs in ${country.name}`} fact={facts.atm} />
            {facts.rateNote && <FactLine label="Exchange rate" fact={facts.rateNote} />}
          </Panel>
        )}

        <Disclosure title="Your cards and fees" defaultOpen={false}>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <p className="text-xs text-text-secondary">Saved on this device</p>
              <CurrencySelect label="Home currency" value={home} onChange={setHomeCurrency} />
              <NumberField
                label="Credit card's foreign fee"
                hint={hints.cardHint}
                unit="%"
                value={cardFeePct}
                max={20}
                onChange={(v) => v !== null && update({ cardFeePct: v })}
              />
              <NumberField
                label="Debit card's foreign fee"
                hint={hints.debitHint}
                unit="%"
                value={debitFeePct}
                max={20}
                onChange={(v) => v !== null && update({ debitFeePct: v })}
              />
              <NumberField
                label="Your bank's ATM fee"
                hint={hints.bankHint}
                unit={home}
                value={bankAtmFee}
                max={1e7}
                onChange={(v) => v !== null && update({ bankAtmFee: v })}
              />
            </div>
            {active && facts?.foreignCardsWork !== undefined && (
              <div className="space-y-4">
                <p className="text-xs text-text-secondary">For {country.name}</p>
                {facts.foreignCardsWork && (
                  <>
                    <NumberField
                      key={`${country.code}-owner`}
                      label="ATM machine's fee"
                      hint={
                        ownerFee === null
                          ? "We don't have a reliable figure. Enter the fee the machine shows."
                          : "Use the fee the machine shows. Decline its conversion offer."
                      }
                      unit={local}
                      value={ownerFee}
                      max={1e7}
                      optional
                      onChange={setOwnerFee}
                    />
                    <NumberField
                      key={`${country.code}-count`}
                      label="Withdrawals"
                      hint="Flat fees are charged each time."
                      unit="times"
                      value={withdrawals}
                      max={50}
                      onChange={(v) => v !== null && v >= 1 && setWithdrawals(Math.round(v))}
                    />
                  </>
                )}
                <NumberField
                  key={`${country.code}-booth`}
                  label="Exchange booth markup"
                  hint={
                    getBoothEstimate(country.code) === null
                      ? "Not verified yet. Enter the markup if you know it."
                      : "Our estimate, not verified. Compare the booth's rate with the market rate above."
                  }
                  unit="%"
                  value={boothMarkup}
                  max={100}
                  optional
                  onChange={setBoothMarkup}
                />
              </div>
            )}
          </div>
        </Disclosure>
      </div>
    </>
  );
}

function methodViews(input: {
  cash: number;
  mid: number;
  cardsWork: boolean;
  country: Country;
  ownerFee: number | null;
  boothMarkup: number | null;
  withdrawals: number;
  cardFeePct: number;
  debitFeePct: number;
  bankAtmFee: number;
  home: string;
}): MethodView[] {
  const { cash, mid, cardsWork, country, ownerFee, boothMarkup, withdrawals, home } = input;
  const blocked = `Foreign cards don't work in ${country.name}`;

  const results = compareMethods({
    card: cardsWork ? cardCost(cash, mid, input.cardFeePct) : null,
    atm:
      cardsWork && ownerFee !== null
        ? atmCost({
            cash,
            mid,
            ownerFee,
            debitFeePct: input.debitFeePct,
            bankFee: input.bankAtmFee,
            withdrawals,
          })
        : null,
    booth: boothMarkup !== null ? boothCost(cash, mid, boothMarkup) : null,
  });

  const flat = [
    ownerFee ? `${formatLocal(ownerFee, country.currency)} machine fee` : "no machine fee",
    input.bankAtmFee ? `${formatMoney(input.bankAtmFee, home)} bank fee` : "no bank fee",
  ].join(", ");

  const text = {
    card: {
      title: "Card",
      detail: `Paying in ${country.currency}, ${formatPercent(input.cardFeePct)} card fee`,
      missing: blocked,
    },
    atm: {
      title: "ATM",
      detail: `${formatPercent(input.debitFeePct)} card fee, ${flat}${withdrawals > 1 ? `, ${withdrawals} times` : ""}`,
      missing: cardsWork
        ? "We don't have a reliable machine fee. Enter it below to compare."
        : blocked,
    },
    booth: {
      title: "Exchange booth",
      detail: `Cash from home, about ${formatPercent(boothMarkup ?? 0)} markup (not verified)`,
      missing: "Markup not verified yet. Enter it below to compare.",
    },
  };

  return results.map((r) => ({
    ...r,
    title: text[r.method].title,
    detail: r.total === null ? text[r.method].missing : text[r.method].detail,
  }));
}

/**
 * One sentence of advice. Card and ATM are compared with each other first,
 * because the booth markup is usually an unverified estimate.
 */
function headline(views: MethodView[], home: string, country: Country): string {
  if (!getCountryFacts(country.code).foreignCardsWork) return "Bring cash from home.";
  const total = (method: string) => views.find((v) => v.method === method)?.total ?? null;
  const [card, atm, booth] = [total("card"), total("atm"), total("booth")];
  if (card === null) return "Add the missing fees below to compare.";

  const best = views.find((v) => v.best);
  if (best?.method === "booth") {
    return "An exchange booth could be cheapest, if its markup is as low as our estimate.";
  }
  if (atm !== null) {
    const gap = formatMoney(Math.abs(atm - card), home);
    if (views.some((v) => v.method !== "booth" && v.nearBest)) {
      return "Card and ATM cost about the same.";
    }
    return card < atm
      ? `Pay by card. It's ${gap} cheaper than an ATM.`
      : `Use an ATM. It's ${gap} cheaper than your card.`;
  }
  return booth === null ? "Add the missing fees below to compare." : "Pay by card if you can.";
}

function Results({
  views,
  home,
  country,
}: {
  views: MethodView[];
  home: string;
  country: Country;
}) {
  return (
    <section aria-live="polite" className="space-y-3">
      <h2 className="text-xl font-light text-text-primary">{headline(views, home, country)}</h2>
      <div className="grid gap-3 md:grid-cols-3">
        {views.map((view) => (
          <MethodCard key={view.method} view={view} home={home} />
        ))}
      </div>
    </section>
  );
}
