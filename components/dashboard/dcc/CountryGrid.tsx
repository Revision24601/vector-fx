"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export interface Country {
  code: string;
  name: string;
  flag: string;
  currency: string;
  currencySymbol: string;
}

const popularCountries: Country[] = [
  { code: "IT", name: "Italy", flag: "🇮🇹", currency: "EUR", currencySymbol: "€" },
  { code: "FR", name: "France", flag: "🇫🇷", currency: "EUR", currencySymbol: "€" },
  { code: "ES", name: "Spain", flag: "🇪🇸", currency: "EUR", currencySymbol: "€" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", currency: "GBP", currencySymbol: "£" },
  { code: "JP", name: "Japan", flag: "🇯🇵", currency: "JPY", currencySymbol: "¥" },
  { code: "TH", name: "Thailand", flag: "🇹🇭", currency: "THB", currencySymbol: "฿" },
  { code: "MX", name: "Mexico", flag: "🇲🇽", currency: "MXN", currencySymbol: "$" },
  { code: "BR", name: "Brazil", flag: "🇧🇷", currency: "BRL", currencySymbol: "R$" },
  { code: "CH", name: "Switzerland", flag: "🇨🇭", currency: "CHF", currencySymbol: "Fr" },
  { code: "DK", name: "Denmark", flag: "🇩🇰", currency: "DKK", currencySymbol: "kr" },
  { code: "SG", name: "Singapore", flag: "🇸🇬", currency: "SGD", currencySymbol: "$" },
  { code: "AU", name: "Australia", flag: "🇦🇺", currency: "AUD", currencySymbol: "$" },
];

const allCountries: Country[] = [
  ...popularCountries,
  { code: "DE", name: "Germany", flag: "🇩🇪", currency: "EUR", currencySymbol: "€" },
  { code: "PT", name: "Portugal", flag: "🇵🇹", currency: "EUR", currencySymbol: "€" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱", currency: "EUR", currencySymbol: "€" },
  { code: "GR", name: "Greece", flag: "🇬🇷", currency: "EUR", currencySymbol: "€" },
  { code: "AT", name: "Austria", flag: "🇦🇹", currency: "EUR", currencySymbol: "€" },
  { code: "IE", name: "Ireland", flag: "🇮🇪", currency: "EUR", currencySymbol: "€" },
  { code: "BE", name: "Belgium", flag: "🇧🇪", currency: "EUR", currencySymbol: "€" },
  { code: "HR", name: "Croatia", flag: "🇭🇷", currency: "EUR", currencySymbol: "€" },
  { code: "SE", name: "Sweden", flag: "🇸🇪", currency: "SEK", currencySymbol: "kr" },
  { code: "NO", name: "Norway", flag: "🇳🇴", currency: "NOK", currencySymbol: "kr" },
  { code: "PL", name: "Poland", flag: "🇵🇱", currency: "PLN", currencySymbol: "zł" },
  { code: "CZ", name: "Czech Republic", flag: "🇨🇿", currency: "CZK", currencySymbol: "Kč" },
  { code: "HU", name: "Hungary", flag: "🇭🇺", currency: "HUF", currencySymbol: "Ft" },
  { code: "TR", name: "Turkey", flag: "🇹🇷", currency: "TRY", currencySymbol: "₺" },
  { code: "IN", name: "India", flag: "🇮🇳", currency: "INR", currencySymbol: "₹" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦", currency: "ZAR", currencySymbol: "R" },
  { code: "HK", name: "Hong Kong", flag: "🇭🇰", currency: "HKD", currencySymbol: "$" },
  { code: "NZ", name: "New Zealand", flag: "🇳🇿", currency: "NZD", currencySymbol: "$" },
  { code: "CA", name: "Canada", flag: "🇨🇦", currency: "CAD", currencySymbol: "$" },
  { code: "KR", name: "South Korea", flag: "🇰🇷", currency: "KRW", currencySymbol: "₩" },
  { code: "IL", name: "Israel", flag: "🇮🇱", currency: "ILS", currencySymbol: "₪" },
  { code: "AE", name: "UAE", flag: "🇦🇪", currency: "AED", currencySymbol: "د.إ" },
  { code: "CO", name: "Colombia", flag: "🇨🇴", currency: "COP", currencySymbol: "$" },
  { code: "PE", name: "Peru", flag: "🇵🇪", currency: "PEN", currencySymbol: "S/" },
  { code: "AR", name: "Argentina", flag: "🇦🇷", currency: "ARS", currencySymbol: "$" },
  { code: "CL", name: "Chile", flag: "🇨🇱", currency: "CLP", currencySymbol: "$" },
  { code: "MY", name: "Malaysia", flag: "🇲🇾", currency: "MYR", currencySymbol: "RM" },
  { code: "ID", name: "Indonesia", flag: "🇮🇩", currency: "IDR", currencySymbol: "Rp" },
  { code: "PH", name: "Philippines", flag: "🇵🇭", currency: "PHP", currencySymbol: "₱" },
  { code: "VN", name: "Vietnam", flag: "🇻🇳", currency: "VND", currencySymbol: "₫" },
  { code: "TW", name: "Taiwan", flag: "🇹🇼", currency: "TWD", currencySymbol: "NT$" },
  // BRICS core
  { code: "RU", name: "Russia", flag: "🇷🇺", currency: "RUB", currencySymbol: "₽" },
  { code: "CN", name: "China", flag: "🇨🇳", currency: "CNY", currencySymbol: "¥" },
  // BRICS expansion (2024)
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦", currency: "SAR", currencySymbol: "﷼" },
  { code: "EG", name: "Egypt", flag: "🇪🇬", currency: "EGP", currencySymbol: "E£" },
  { code: "ET", name: "Ethiopia", flag: "🇪🇹", currency: "ETB", currencySymbol: "Br" },
  { code: "IR", name: "Iran", flag: "🇮🇷", currency: "IRR", currencySymbol: "﷼" },
  // Other notable
  { code: "NG", name: "Nigeria", flag: "🇳🇬", currency: "NGN", currencySymbol: "₦" },
  { code: "KE", name: "Kenya", flag: "🇰🇪", currency: "KES", currencySymbol: "KSh" },
  { code: "BD", name: "Bangladesh", flag: "🇧🇩", currency: "BDT", currencySymbol: "৳" },
  { code: "PK", name: "Pakistan", flag: "🇵🇰", currency: "PKR", currencySymbol: "₨" },
  { code: "LK", name: "Sri Lanka", flag: "🇱🇰", currency: "LKR", currencySymbol: "Rs" },
  { code: "MM", name: "Myanmar", flag: "🇲🇲", currency: "MMK", currencySymbol: "K" },
  { code: "KH", name: "Cambodia", flag: "🇰🇭", currency: "KHR", currencySymbol: "៛" },
  { code: "MA", name: "Morocco", flag: "🇲🇦", currency: "MAD", currencySymbol: "د.م." },
  { code: "TN", name: "Tunisia", flag: "🇹🇳", currency: "TND", currencySymbol: "د.ت" },
  { code: "GH", name: "Ghana", flag: "🇬🇭", currency: "GHS", currencySymbol: "₵" },
  { code: "TZ", name: "Tanzania", flag: "🇹🇿", currency: "TZS", currencySymbol: "TSh" },
  { code: "QA", name: "Qatar", flag: "🇶🇦", currency: "QAR", currencySymbol: "﷼" },
  { code: "KW", name: "Kuwait", flag: "🇰🇼", currency: "KWD", currencySymbol: "د.ك" },
  { code: "JO", name: "Jordan", flag: "🇯🇴", currency: "JOD", currencySymbol: "د.ا" },
];

interface CountryGridProps {
  selected: Country | null;
  onSelect: (country: Country) => void;
}

export default function CountryGrid({ selected, onSelect }: CountryGridProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = search.trim()
    ? allCountries.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.code.toLowerCase().includes(search.toLowerCase()) ||
          c.currency.toLowerCase().includes(search.toLowerCase())
      )
    : [];

  return (
    <div className="rounded-md border border-border-default bg-bg-secondary p-5">
      <p className="mb-4 text-xs font-medium uppercase tracking-widest text-text-secondary">
        Where are you?
      </p>

      {/* Popular countries grid */}
      {!searchOpen && (
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
          {popularCountries.map((country) => {
            const isSelected = selected?.code === country.code;
            return (
              <button
                key={country.code}
                onClick={() => onSelect(country)}
                className={cn(
                  "relative flex flex-col items-center gap-1 rounded-md px-2 py-2.5 transition-all duration-150",
                  isSelected
                    ? "bg-accent-blue/10 ring-1 ring-accent-blue/30"
                    : "bg-bg-primary hover:bg-bg-hover"
                )}
              >
                <span className="text-lg leading-none">{country.flag}</span>
                <span className="text-[10px] font-medium text-text-secondary">
                  {country.name.length > 8
                    ? country.code
                    : country.name}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Search toggle / input */}
      {!searchOpen ? (
        <button
          onClick={() => setSearchOpen(true)}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-md bg-bg-primary py-2 text-xs text-text-tertiary transition-colors duration-150 hover:bg-bg-hover hover:text-text-secondary"
        >
          <Search className="h-3 w-3" />
          Other country...
        </button>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-2 border-b border-border-default pb-2">
            <Search className="h-3.5 w-3.5 text-text-tertiary" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search country or currency..."
              autoFocus
              className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-tertiary outline-none"
            />
            <button
              onClick={() => {
                setSearchOpen(false);
                setSearch("");
              }}
              className="text-xs text-text-tertiary hover:text-text-secondary"
            >
              Cancel
            </button>
          </div>

          {search.trim() && (
            <div className="max-h-48 space-y-0.5 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="py-3 text-center text-xs text-text-tertiary">
                  No results for &ldquo;{search}&rdquo;
                </p>
              ) : (
                filtered.map((country) => (
                  <button
                    key={country.code}
                    onClick={() => {
                      onSelect(country);
                      setSearchOpen(false);
                      setSearch("");
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors duration-150",
                      selected?.code === country.code
                        ? "bg-accent-blue/10"
                        : "hover:bg-bg-hover"
                    )}
                  >
                    <span className="text-base">{country.flag}</span>
                    <span className="flex-1 text-sm text-text-primary">
                      {country.name}
                    </span>
                    <span className="font-mono text-xs text-text-tertiary">
                      {country.currency}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Selected country confirmation */}
      {selected && !searchOpen && (
        <motion.div
          initial={{ opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="mt-3 flex items-center gap-2 rounded-md bg-bg-primary px-3 py-2"
        >
          <span className="text-base">{selected.flag}</span>
          <span className="text-sm text-text-primary">{selected.name}</span>
          <span className="text-xs text-text-tertiary">·</span>
          <span className="font-mono text-xs text-text-secondary">
            {selected.currency}
          </span>
        </motion.div>
      )}
    </div>
  );
}

export { allCountries };
