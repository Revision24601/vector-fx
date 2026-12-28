/** Decimals the currency is normally written with: 2 for CAD, 0 for JPY, 3 for KWD. */
export function currencyDecimals(code: string): number {
  return (
    new Intl.NumberFormat("en-CA", { style: "currency", currency: code }).resolvedOptions()
      .maximumFractionDigits ?? 2
  );
}

/** Home-currency amounts: "$85.90", "¥1,235". */
export function formatMoney(amount: number, code: string): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: code,
    currencyDisplay: "narrowSymbol",
  }).format(amount);
}

/** Local amounts, named in full because "$" could be anyone's: "250 THB". */
export function formatLocal(amount: number, code: string): string {
  const digits = Number.isInteger(amount) ? 0 : currencyDecimals(code);
  const number = new Intl.NumberFormat("en-CA", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
  return `${number} ${code}`;
}

/** A rate with enough digits to be useful at any size: 163.42, 1.4213, 0.0000381. */
export function formatRate(rate: number): string {
  if (rate >= 1000) return new Intl.NumberFormat("en-CA", { maximumFractionDigits: 0 }).format(rate);
  if (rate >= 100) return rate.toFixed(2);
  if (rate >= 1) return rate.toFixed(4);
  return new Intl.NumberFormat("en-CA", {
    minimumSignificantDigits: 4,
    maximumSignificantDigits: 4,
  }).format(rate);
}

/** "1 EUR = 1.6010 CAD", or turned around when one unit is worth next to nothing. */
export function formatPair(from: string, to: string, rate: number): string {
  return rate < 0.01
    ? `1 ${to} = ${formatRate(1 / rate)} ${from}`
    : `1 ${from} = ${formatRate(rate)} ${to}`;
}

export function formatPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

/** "28 Dec 2026" from "2026-12-28". */
export function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** 1, 100, 1,000...: how many units to quote so the result isn't tiny. */
export function quoteUnits(rate: number): number {
  let units = 1;
  while (rate * units < 0.01 && units < 1e9) units *= units === 1 ? 100 : 10;
  return units;
}
