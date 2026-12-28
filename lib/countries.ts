export interface Country {
  code: string;
  name: string;
  flag: string;
  currency: string;
}

const rows: [string, string, string][] = [
  ["US", "United States", "USD"],
  ["MX", "Mexico", "MXN"],
  ["IT", "Italy", "EUR"],
  ["FR", "France", "EUR"],
  ["ES", "Spain", "EUR"],
  ["GB", "United Kingdom", "GBP"],
  ["JP", "Japan", "JPY"],
  ["TH", "Thailand", "THB"],
  ["CU", "Cuba", "CUP"],
  ["CH", "Switzerland", "CHF"],
  ["AU", "Australia", "AUD"],
  ["PT", "Portugal", "EUR"],
  ["AE", "UAE", "AED"],
  ["AR", "Argentina", "ARS"],
  ["AT", "Austria", "EUR"],
  ["BD", "Bangladesh", "BDT"],
  ["BE", "Belgium", "EUR"],
  ["BG", "Bulgaria", "EUR"],
  ["BR", "Brazil", "BRL"],
  ["CA", "Canada", "CAD"],
  ["CL", "Chile", "CLP"],
  ["CN", "China", "CNY"],
  ["CO", "Colombia", "COP"],
  ["CY", "Cyprus", "EUR"],
  ["CZ", "Czech Republic", "CZK"],
  ["DE", "Germany", "EUR"],
  ["DK", "Denmark", "DKK"],
  ["EE", "Estonia", "EUR"],
  ["EG", "Egypt", "EGP"],
  ["ET", "Ethiopia", "ETB"],
  ["FI", "Finland", "EUR"],
  ["GH", "Ghana", "GHS"],
  ["GR", "Greece", "EUR"],
  ["HK", "Hong Kong", "HKD"],
  ["HR", "Croatia", "EUR"],
  ["HU", "Hungary", "HUF"],
  ["ID", "Indonesia", "IDR"],
  ["IE", "Ireland", "EUR"],
  ["IL", "Israel", "ILS"],
  ["IN", "India", "INR"],
  ["IR", "Iran", "IRR"],
  ["IS", "Iceland", "ISK"],
  ["JO", "Jordan", "JOD"],
  ["KE", "Kenya", "KES"],
  ["KH", "Cambodia", "KHR"],
  ["KR", "South Korea", "KRW"],
  ["KW", "Kuwait", "KWD"],
  ["LK", "Sri Lanka", "LKR"],
  ["LT", "Lithuania", "EUR"],
  ["LV", "Latvia", "EUR"],
  ["MA", "Morocco", "MAD"],
  ["MM", "Myanmar", "MMK"],
  ["MT", "Malta", "EUR"],
  ["MY", "Malaysia", "MYR"],
  ["NG", "Nigeria", "NGN"],
  ["NL", "Netherlands", "EUR"],
  ["NO", "Norway", "NOK"],
  ["NZ", "New Zealand", "NZD"],
  ["PE", "Peru", "PEN"],
  ["PH", "Philippines", "PHP"],
  ["PK", "Pakistan", "PKR"],
  ["PL", "Poland", "PLN"],
  ["QA", "Qatar", "QAR"],
  ["RO", "Romania", "RON"],
  ["RU", "Russia", "RUB"],
  ["SA", "Saudi Arabia", "SAR"],
  ["SE", "Sweden", "SEK"],
  ["SG", "Singapore", "SGD"],
  ["SI", "Slovenia", "EUR"],
  ["SK", "Slovakia", "EUR"],
  ["TN", "Tunisia", "TND"],
  ["TR", "Turkey", "TRY"],
  ["TW", "Taiwan", "TWD"],
  ["TZ", "Tanzania", "TZS"],
  ["VN", "Vietnam", "VND"],
  ["ZA", "South Africa", "ZAR"],
];

/** Flag emoji are the country code spelled in regional-indicator letters. */
const flagOf = (code: string) =>
  String.fromCodePoint(...[...code].map((c) => c.charCodeAt(0) + 0x1f1a5));

export const countries: Country[] = rows.map(([code, name, currency]) => ({
  code,
  name,
  currency,
  flag: flagOf(code),
}));

/** Shown as buttons before searching. The list above starts with them. */
export const popularCountries = countries.slice(0, 12);

export function searchCountries(query: string): Country[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return countries
    .filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase() === q ||
        c.currency.toLowerCase().startsWith(q)
    )
    .sort((a, b) => a.name.localeCompare(b.name));
}
