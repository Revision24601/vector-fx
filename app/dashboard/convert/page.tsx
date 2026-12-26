"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import TripInput from "@/components/dashboard/convert/TripInput";
import ComparisonCards from "@/components/dashboard/convert/ComparisonCards";
import CustomizePanel from "@/components/dashboard/convert/CustomizePanel";
import type { Country } from "@/components/dashboard/dcc/CountryGrid";
import { getCountryFees } from "@/lib/country-fees";

interface RateData {
  rate: number;
  source: string;
  timestamp: string;
  live: boolean;
}

export default function ConvertPage() {
  const [homeCurrency, setHomeCurrency] = useState("USD");
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [spendAmount, setSpendAmount] = useState("500");

  // Fee defaults
  const [airportMarkup, setAirportMarkup] = useState(8);
  const [atmFee, setAtmFee] = useState(5);
  const [cardFee, setCardFee] = useState(1.0);
  const [countryTip, setCountryTip] = useState("");

  // Rate
  const [rateData, setRateData] = useState<RateData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const localCurrency = selectedCountry?.currency || "";

  const fetchRate = useCallback(async () => {
    if (!localCurrency || localCurrency === homeCurrency) return;
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/rates?from=${localCurrency}&to=${homeCurrency}`
      );
      if (res.ok) {
        const data = await res.json();
        setRateData({
          rate: data.rate,
          source: data.source,
          timestamp: data.timestamp,
          live: data.live,
        });
      }
    } catch {
      // silent
    } finally {
      setIsLoading(false);
    }
  }, [homeCurrency, localCurrency]);

  useEffect(() => {
    if (localCurrency) fetchRate();
  }, [fetchRate, localCurrency]);

  const applyCountryFees = (countryCode: string) => {
    const fees = getCountryFees(countryCode);
    setAirportMarkup(fees.airportMarkup);
    setAtmFee(fees.atmFee);
    setCardFee(fees.cardFee);
    setCountryTip(fees.tip);
  };

  const handleCountrySelect = (country: Country) => {
    setSelectedCountry(country);
    setSpendAmount("500");
    applyCountryFees(country.code);
  };

  const handleResetFees = () => {
    if (selectedCountry) {
      applyCountryFees(selectedCountry.code);
    }
  };

  const amount = parseFloat(spendAmount) || 0;
  const isReady = amount > 0 && rateData !== null && rateData.rate > 0 && !!localCurrency;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-6xl"
    >
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-light tracking-tight text-text-primary">
          Cash vs Card vs ATM
        </h1>
        <p className="mt-1 text-xs text-text-secondary">
          How should you pay abroad? Compare the real cost of each option.
        </p>
      </div>

      {/* Trip inputs */}
      <div className="mb-6">
        <TripInput
          homeCurrency={homeCurrency}
          setHomeCurrency={setHomeCurrency}
          selectedCountry={selectedCountry}
          setSelectedCountry={handleCountrySelect}
          spendAmount={spendAmount}
          setSpendAmount={setSpendAmount}
        />
      </div>

      {/* Loading state */}
      {isLoading && localCurrency && (
        <div className="mb-6 flex items-center gap-2">
          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent-cyan" />
          <span className="text-xs text-text-tertiary">
            Fetching live rate for {localCurrency}/{homeCurrency}...
          </span>
        </div>
      )}

      {/* Comparison cards */}
      <div className="mb-6">
        <ComparisonCards
          homeCurrency={homeCurrency}
          localCurrency={localCurrency}
          localAmount={amount}
          midRate={rateData?.rate ?? null}
          airportMarkup={airportMarkup}
          atmFee={atmFee}
          cardFee={cardFee}
          isReady={isReady}
        />
      </div>

      {/* Rate source info */}
      {isReady && rateData && (
        <div className="mb-4 flex items-center gap-2 px-1 text-[11px] text-text-tertiary">
          <span>
            Mid-market: 1 {localCurrency} ={" "}
            <span className="font-mono tabular-nums text-accent-cyan">
              {rateData.rate.toFixed(rateData.rate < 10 ? 4 : 2)}
            </span>{" "}
            {homeCurrency}
          </span>
          <span className="text-border-default">·</span>
          <span>{rateData.source}</span>
          {rateData.live && (
            <>
              <span className="text-border-default">·</span>
              <span className="flex items-center gap-1">
                <span className="h-1 w-1 rounded-full bg-accent-green animate-pulse" />
                Live
              </span>
            </>
          )}
        </div>
      )}

      {/* Customize fees */}
      <CustomizePanel
        airportMarkup={airportMarkup}
        setAirportMarkup={setAirportMarkup}
        atmFee={atmFee}
        setAtmFee={setAtmFee}
        cardFee={cardFee}
        setCardFee={setCardFee}
        countryTip={countryTip}
        countryName={selectedCountry?.name || ""}
        onReset={handleResetFees}
      />

      {/* Fine print */}
      <p className="mt-4 px-1 text-[11px] leading-relaxed text-text-tertiary">
        Fee estimates are editorial approximations based on typical traveler
        experiences. Actual fees vary by provider and location. Card fees depend
        on your issuer. Adjust the sliders to match your situation.
      </p>
    </motion.div>
  );
}
