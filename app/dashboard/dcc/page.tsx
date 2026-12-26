"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import InputPanel from "@/components/dashboard/dcc/InputPanel";
import AnalysisPanel from "@/components/dashboard/dcc/AnalysisPanel";
import type { Country } from "@/components/dashboard/dcc/CountryGrid";

interface RateData {
  rate: number;
  source: string;
  timestamp: string;
  live: boolean;
}

export default function DCCPage() {
  // Input state
  const [homeCurrency, setHomeCurrency] = useState("USD");
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [billAmount, setBillAmount] = useState("");
  const [terminalOffer, setTerminalOffer] = useState("");
  const [cardFee, setCardFee] = useState(1.0);

  // Rate state
  const [rateData, setRateData] = useState<RateData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const localCurrency = selectedCountry?.currency || "";

  // Fetch mid-market rate when currencies change
  const fetchRate = useCallback(async () => {
    if (!localCurrency || localCurrency === homeCurrency) {
      if (localCurrency === homeCurrency) {
        setRateData({
          rate: 1,
          source: "Identity",
          timestamp: new Date().toISOString(),
          live: false,
        });
      }
      return;
    }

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
      // Silent — analysis panel handles missing rate gracefully
    } finally {
      setIsLoading(false);
    }
  }, [homeCurrency, localCurrency]);

  useEffect(() => {
    if (localCurrency) {
      fetchRate();
    }
  }, [fetchRate, localCurrency]);

  // Reset amounts when country changes
  const handleCountrySelect = (country: Country) => {
    setSelectedCountry(country);
    setBillAmount("");
    setTerminalOffer("");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-6xl"
    >
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-xl font-light tracking-tight text-text-primary">
          DCC Decision Engine
        </h1>
        <p className="mt-1 text-xs text-text-secondary">
          Should you pay in the local currency or your home currency? Find out
          instantly.
        </p>
      </div>

      {/* Split panel layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Inputs */}
        <div>
          <InputPanel
            homeCurrency={homeCurrency}
            setHomeCurrency={setHomeCurrency}
            selectedCountry={selectedCountry}
            setSelectedCountry={handleCountrySelect}
            billAmount={billAmount}
            setBillAmount={setBillAmount}
            terminalOffer={terminalOffer}
            setTerminalOffer={setTerminalOffer}
          />
        </div>

        {/* Right: Verdict + Analysis */}
        <div>
          <AnalysisPanel
            homeCurrency={homeCurrency}
            localCurrency={localCurrency}
            billAmount={parseFloat(billAmount) || 0}
            terminalOffer={parseFloat(terminalOffer) || 0}
            midRate={rateData?.rate ?? null}
            cardFee={cardFee}
            rateSource={rateData?.source || ""}
            rateTimestamp={rateData?.timestamp || ""}
            isLive={rateData?.live ?? false}
            isLoading={isLoading}
            onCardFeeChange={setCardFee}
          />
        </div>
      </div>
    </motion.div>
  );
}
