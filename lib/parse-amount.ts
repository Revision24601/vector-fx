/**
 * Reads an amount the way a traveller types it.
 *
 * "1,234.50" and "1.234,50" are both 1234.5, and "12,50" is 12.5.
 *
 * One separator followed by exactly three digits ("1.234") is ambiguous. It is
 * read as thousands, because no currency with 0 or 2 decimals writes three
 * digits after the point. Dinars with three decimals (KWD, JOD, TND) do, so
 * there "1.234" is a decimal and "1,234" is still thousands.
 *
 * Returns null for anything that isn't clearly a number, so the page can ask
 * again instead of guessing.
 */
export function parseAmount(input: string, currencyDecimals = 2): number | null {
  // Spaces and apostrophes are only ever thousands separators.
  const text = input.replace(/[\s'’]/g, "");
  if (!/^\d[\d.,]*$|^[.,]\d+$/.test(text)) return null;

  const lastDot = text.lastIndexOf(".");
  const lastComma = text.lastIndexOf(",");

  let decimalMark: "." | "," | null = null;
  if (lastDot >= 0 && lastComma >= 0) {
    decimalMark = lastDot > lastComma ? "." : ",";
  } else if (lastDot >= 0 || lastComma >= 0) {
    const mark = lastDot >= 0 ? "." : ",";
    const parts = text.split(mark);
    const looksLikeThousands =
      parts.length > 2 ||
      (parts[1].length === 3 &&
        /^[1-9]\d{0,2}$/.test(parts[0]) &&
        !(currencyDecimals === 3 && mark === "."));
    decimalMark = looksLikeThousands ? null : mark;
  }

  const cut = decimalMark ? text.lastIndexOf(decimalMark) : text.length;
  const whole = text.slice(0, cut);
  const fraction = text.slice(cut + 1);

  // A second decimal mark ("1.2.3,4" style typos) or bad grouping is a typo.
  if (decimalMark && whole.includes(decimalMark)) return null;
  if (/[.,]/.test(whole) && !isGrouped(whole)) return null;

  const value = Number(`${whole.replace(/[.,]/g, "") || "0"}.${fraction || "0"}`);
  return Number.isFinite(value) ? value : null;
}

/** 1,234,567 (groups of three) or 12,34,567 (Indian lakh and crore grouping). */
function isGrouped(whole: string): boolean {
  const mark = whole.includes(",") ? "," : ".";
  if (/\./.test(whole) && /,/.test(whole)) return false;
  const [first, ...rest] = whole.split(mark);
  const last = rest.pop();
  if (!/^\d{1,3}$/.test(first) || last?.length !== 3) return false;
  return rest.every((g) => g.length === 3) || (first.length <= 2 && rest.every((g) => g.length === 2));
}
