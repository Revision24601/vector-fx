export interface Currency {
  code: string;
  name: string;
  flag: string;
  symbol: string;
  /** Round starting amount for a day or two of spending, roughly 100 to 200 CAD. */
  defaultSpend: number;
}

/** [code, name, flag, symbol, default spend] */
const rows: [string, string, string, string, number][] = [
  ["CAD", "Canadian Dollar", "🇨🇦", "$", 200],
  ["USD", "US Dollar", "🇺🇸", "$", 100],
  ["EUR", "Euro", "🇪🇺", "€", 100],
  ["GBP", "British Pound", "🇬🇧", "£", 100],
  ["AUD", "Australian Dollar", "🇦🇺", "$", 200],
  ["NZD", "New Zealand Dollar", "🇳🇿", "$", 200],
  ["CHF", "Swiss Franc", "🇨🇭", "Fr", 100],
  ["JPY", "Japanese Yen", "🇯🇵", "¥", 15000],
  ["AED", "UAE Dirham", "🇦🇪", "AED", 500],
  ["ARS", "Argentine Peso", "🇦🇷", "$", 150000],
  ["BDT", "Bangladeshi Taka", "🇧🇩", "৳", 10000],
  ["BRL", "Brazilian Real", "🇧🇷", "R$", 500],
  ["CLP", "Chilean Peso", "🇨🇱", "$", 100000],
  ["CNY", "Chinese Yuan", "🇨🇳", "¥", 800],
  ["COP", "Colombian Peso", "🇨🇴", "$", 400000],
  ["CUP", "Cuban Peso", "🇨🇺", "$", 50000],
  ["CZK", "Czech Koruna", "🇨🇿", "Kč", 2500],
  ["DKK", "Danish Krone", "🇩🇰", "kr", 700],
  ["EGP", "Egyptian Pound", "🇪🇬", "E£", 5000],
  ["ETB", "Ethiopian Birr", "🇪🇹", "Br", 15000],
  ["GHS", "Ghanaian Cedi", "🇬🇭", "₵", 1000],
  ["HKD", "Hong Kong Dollar", "🇭🇰", "$", 800],
  ["HUF", "Hungarian Forint", "🇭🇺", "Ft", 40000],
  ["IDR", "Indonesian Rupiah", "🇮🇩", "Rp", 1500000],
  ["ILS", "Israeli Shekel", "🇮🇱", "₪", 400],
  ["INR", "Indian Rupee", "🇮🇳", "₹", 10000],
  ["IRR", "Iranian Rial", "🇮🇷", "﷼", 300000000],
  ["ISK", "Icelandic Krona", "🇮🇸", "kr", 15000],
  ["JOD", "Jordanian Dinar", "🇯🇴", "JD", 100],
  ["KES", "Kenyan Shilling", "🇰🇪", "KSh", 15000],
  ["KHR", "Cambodian Riel", "🇰🇭", "៛", 400000],
  ["KRW", "South Korean Won", "🇰🇷", "₩", 150000],
  ["KWD", "Kuwaiti Dinar", "🇰🇼", "KD", 30],
  ["LKR", "Sri Lankan Rupee", "🇱🇰", "Rs", 30000],
  ["MAD", "Moroccan Dirham", "🇲🇦", "DH", 1000],
  ["MMK", "Myanmar Kyat", "🇲🇲", "K", 300000],
  ["MXN", "Mexican Peso", "🇲🇽", "$", 2000],
  ["MYR", "Malaysian Ringgit", "🇲🇾", "RM", 400],
  ["NGN", "Nigerian Naira", "🇳🇬", "₦", 150000],
  ["NOK", "Norwegian Krone", "🇳🇴", "kr", 1000],
  ["PEN", "Peruvian Sol", "🇵🇪", "S/", 400],
  ["PHP", "Philippine Peso", "🇵🇭", "₱", 6000],
  ["PKR", "Pakistani Rupee", "🇵🇰", "Rs", 30000],
  ["PLN", "Polish Zloty", "🇵🇱", "zł", 400],
  ["QAR", "Qatari Riyal", "🇶🇦", "QR", 400],
  ["RON", "Romanian Leu", "🇷🇴", "lei", 500],
  ["RUB", "Russian Ruble", "🇷🇺", "₽", 10000],
  ["SAR", "Saudi Riyal", "🇸🇦", "SR", 400],
  ["SEK", "Swedish Krona", "🇸🇪", "kr", 1000],
  ["SGD", "Singapore Dollar", "🇸🇬", "$", 150],
  ["THB", "Thai Baht", "🇹🇭", "฿", 4000],
  ["TND", "Tunisian Dinar", "🇹🇳", "DT", 300],
  ["TRY", "Turkish Lira", "🇹🇷", "₺", 5000],
  ["TWD", "New Taiwan Dollar", "🇹🇼", "NT$", 3500],
  ["TZS", "Tanzanian Shilling", "🇹🇿", "TSh", 300000],
  ["VND", "Vietnamese Dong", "🇻🇳", "₫", 2500000],
  ["ZAR", "South African Rand", "🇿🇦", "R", 2000],
];

export const currencies: Currency[] = rows.map(([code, name, flag, symbol, defaultSpend]) => ({
  code,
  name,
  flag,
  symbol,
  defaultSpend,
}));

const byCode = new Map(currencies.map((c) => [c.code, c]));

export function getCurrency(code: string): Currency | undefined {
  return byCode.get(code);
}

export function isSupportedCurrency(code: string): boolean {
  return byCode.has(code);
}

/**
 * Currencies whose published rate isn't what a visitor gets. Both rate feeds
 * return the official figure, so the app shows a warning instead of using it.
 */
export const OFFICIAL_RATE_ONLY = new Set(["CUP", "IRR"]);
