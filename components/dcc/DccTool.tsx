"use client";

import { useState } from "react";
import AmountInput from "@/components/ui/AmountInput";
import CountryPicker from "@/components/ui/CountryPicker";
import CurrencySelect from "@/components/ui/CurrencySelect";
import { FactLine } from "@/components/ui/SourceLink";
import NumberField from "@/components/ui/NumberField";
import PageHeader from "@/components/ui/PageHeader";
import Panel from "@/components/ui/Panel";
import RateLine, { RateProblem } from "@/components/ui/RateLine";
import { compareDcc } from "@/lib/costs";
import type { Country } from "@/lib/countries";
import { getCountryFacts } from "@/lib/country-facts";
import { currencyDecimals } from "@/lib/format";
import { parseAmount } from "@/lib/parse-amount";
import type { PairRate } from "@/lib/rates";
import { feeDefaults } from "@/lib/settings";
import { useJson } from "@/lib/use-json";
import { useSettings } from "@/lib/use-settings";
import Verdict from "./Verdict";

export default function DccTool() {
  const { settings, update, setHomeCurrency } = useSettings();
  const { homeCurrency: home, cardFeePct, feeAppliesToDcc } = settings;
  const [country, setCountry] = useState<Country | null>(null);
  const [billText, setBillText] = useState("");
  const [offerText, setOfferText] = useState("");

  const local = country?.currency ?? "";
  const facts = country && getCountryFacts(country.code);
  const sameCurrency = local === home;
  const blocked = facts !== null && !facts.foreignCardsWork;
  const active = country !== null && !sameCurrency && !blocked;
  const rate = useJson<PairRate>(active ? `/api/rates?from=${local}&to=${home}` : null);

  const bill = active ? parseAmount(billText, currencyDecimals(local)) : null;
  const offer = parseAmount(offerText, currencyDecimals(home));
  const result =
    rate.data && bill && offer
      ? compareDcc({ bill, offer, mid: rate.data.rate, cardFeePct, feeAppliesToDcc })
      : null;

  const chooseCountry = (next: Country) => {
    setCountry(next);
    setBillText("");
  };
  const chooseHome = (code: string) => {
    setHomeCurrency(code);
    setOfferText("");
  };

  return (
    <>
      <PageHeader title="DCC Decision Engine">
        Pay in the local currency or your own? Type what the terminal shows.
      </PageHeader>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <CountryPicker selected={country} onSelect={chooseCountry} />
          {active && (
            <>
              <AmountInput
                label="The bill"
                hint={`The price in ${local}`}
                currency={local}
                value={billText}
                onChange={setBillText}
              />
              <AmountInput
                label="Terminal offers"
                hint={`The amount it shows in ${home}`}
                currency={home}
                value={offerText}
                onChange={setOfferText}
              />
            </>
          )}
        </div>

        <div className="space-y-4">
          {blocked && country && facts && (
            <Panel className="space-y-4 border-accent-amber/40">
              <p className="text-xl font-light text-accent-amber">
                Your card won&apos;t work in {country.name}
              </p>
              <FactLine label="Cards" fact={facts.cards} />
              {facts.rateNote && <FactLine label="Exchange rate" fact={facts.rateNote} />}
            </Panel>
          )}
          {country && sameCurrency && !blocked && (
            <Panel>
              <p className="text-base text-text-primary">Nothing to decide</p>
              <p className="mt-1 text-sm text-text-secondary">
                {country.name} uses {home}, so there&apos;s no conversion.
              </p>
            </Panel>
          )}
          {rate.status === "error" && <RateProblem onRetry={rate.retry} />}
          {rate.status !== "error" && (active || !country) && (
            <Verdict
              result={result}
              home={home}
              local={local}
              cardFeePct={cardFeePct}
              feeAppliesToDcc={feeAppliesToDcc}
              waitingForRate={rate.status === "loading"}
            />
          )}
          {rate.data && <RateLine rate={rate.data} />}

          <Panel className="space-y-4">
            <CurrencySelect label="Home currency" value={home} onChange={chooseHome} />
            <NumberField
              label="Card's foreign fee"
              hint={feeDefaults(home).cardHint}
              unit="%"
              value={cardFeePct}
              max={20}
              onChange={(v) => v !== null && update({ cardFeePct: v })}
            />
            <label className="flex min-h-11 cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={feeAppliesToDcc}
                onChange={(e) => update({ feeAppliesToDcc: e.target.checked })}
                className="mt-0.5 h-5 w-5 shrink-0 accent-accent-blue"
              />
              <span>
                <span className="block text-sm text-text-primary">
                  My card charges this even if I pay in {home}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-text-secondary">
                  Some cards don&apos;t. Your cardholder agreement will say. If you&apos;re not
                  sure, leave this on.
                </span>
              </span>
            </label>
          </Panel>
        </div>
      </div>
    </>
  );
}
