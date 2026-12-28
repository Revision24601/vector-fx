/**
 * Collects Canadian credit cards and their fees from the Government of Canada's
 * Credit Card Comparison Tool into lib/data/ca-cards.json.
 *
 *   node scripts/collect-ca-cards.ts
 *
 * Run it by hand and read the diff before committing. The app never calls the
 * tool. It has no API, so this walks its pages slowly, one request at a time.
 * Canada.ca allows non-commercial copies that name and link the source.
 */
import { writeFile } from "node:fs/promises";

const BASE = "https://itools-ioutils.fcac-acfc.gc.ca/CCCT-OCCC/";
const SEARCH = `${BASE}SearchFilter-eng.aspx`;
const RESULTS = `${BASE}SearchResult-eng.aspx`;
const FIELD = "ctl00$ctl00$MainContent$MainContent$";
const OUTPUT = new URL("../lib/data/ca-cards.json", import.meta.url);
const PAUSE_MS = 500;

/** British Columbia lists every card. Quebec only adds Quebec versions of the same ones. */
const PROVINCE = "2";
const CURRENCIES = { CAD: "14", USD: "15" };

export interface CollectedCard {
  id: string;
  issuer: string;
  name: string;
  /** Percent. 0 means no fee, null means the tool doesn't say. */
  foreignFeePct: number | null;
  annualFee: number | null;
  currency: string;
  url: string;
}

const decode = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/** Page text, one entry per element. */
export function textParts(html: string): string[] {
  return decode(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, "\u0000"))
    .split("\u0000")
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** "2.5000% of value" is 2.5, "No fee" is 0, and anything else is unknown. */
export function parsePercent(text: string | undefined): number | null {
  if (text === undefined) return null;
  if (/^no fee$/i.test(text)) return 0;
  const match = /^(\d+(?:\.\d+)?)% of value$/.exec(text);
  return match ? Number(match[1]) : null;
}

/** "$1,299.00" is 1299, "No fee" is 0, and anything else is unknown. */
export function parseDollars(text: string | undefined): number | null {
  if (text === undefined) return null;
  if (/^no (annual )?fee$/i.test(text)) return 0;
  const match = /^\$([\d,]+(?:\.\d+)?)/.exec(text);
  return match ? Number(match[1].replaceAll(",", "")) : null;
}

/** Drops trademark signs and the notes that only separate Quebec versions. */
export function cleanName(name: string): string {
  return name
    .replace(/[®™‡†*]/g, "")
    .replace(/\(Non-Quebec\)/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseDetail(html: string): Omit<CollectedCard, "id"> {
  const parts = textParts(html);
  const after = (label: string, from = 0) => {
    const i = parts.indexOf(label, from);
    return i < 0 ? undefined : parts[i + 1];
  };
  const url = after("Product web page") ?? "";
  const annual = parts.indexOf("Annual fee");
  return {
    issuer: after("Name of bank or credit union") ?? "",
    name: cleanName(parts[parts.indexOf("Product web page") - 1] ?? ""),
    foreignFeePct: parsePercent(after("Foreign conversion fee")),
    annualFee: annual < 0 ? null : parseDollars(after("First card:", annual)),
    currency: after("Currency") ?? "",
    url: /^https?:\/\//.test(url) ? url : `https://${url}`,
  };
}

/** A tiny browser: keeps cookies, waits between requests, follows redirects. */
function session() {
  const cookies = new Map<string, string>();
  return async function request(url: string, form?: Record<string, string>): Promise<string> {
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
    const response = await fetch(url, {
      method: form ? "POST" : "GET",
      body: form && new URLSearchParams(form),
      headers: { cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join("; ") },
      redirect: "manual",
    });
    for (const cookie of response.headers.getSetCookie()) {
      const [, key, value] = /^([^=]+)=([^;]*)/.exec(cookie) ?? [];
      if (key) cookies.set(key, value);
    }
    const next = response.headers.get("location");
    if (next) return request(new URL(next, url).href);
    if (!response.ok) throw new Error(`${url} answered ${response.status}`);
    return response.text();
  };
}

/** The hidden fields an ASP.NET page expects back. */
function hiddenFields(html: string): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const [tag] of html.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
    const name = decode(/name="([^"]*)"/.exec(tag)?.[1] ?? "");
    if (name.startsWith("__") || name.endsWith("hfProductID")) {
      fields[name] = decode(/value="([^"]*)"/.exec(tag)?.[1] ?? "");
    }
  }
  return fields;
}

/** The postback target of a page number, or of the "..." that leads to it. */
function pageTarget(html: string, page: number): string | null {
  const links = [
    ...html.matchAll(/__doPostBack\(&#39;([^&]*)&#39;,&#39;&#39;\)[^>]*>(?:\s|<[^>]*>)*(\d+|\.\.\.)\s*</g),
  ];
  const exact = links.find(([, , label]) => label === String(page));
  const more = links.filter(([, , label]) => label === "...").at(-1);
  return exact?.[1] ?? (page % 5 === 1 ? more?.[1] : undefined) ?? null;
}

async function collect(currency: string): Promise<CollectedCard[]> {
  const request = session();
  let html = await request(SEARCH);
  html = await request(SEARCH, {
    ...hiddenFields(html),
    [`${FIELD}ddlProvince`]: PROVINCE,
    [`${FIELD}rblCurrency`]: currency,
    [`${FIELD}rblCarryBalance`]: "No",
    [`${FIELD}btnSearch`]: "Search",
  });
  const expected = Number(/(\d+) results? match/.exec(textParts(html).join(" "))?.[1]);

  const cards: CollectedCard[] = [];
  for (let page = 1; ; page++) {
    const ids = [...html.matchAll(/lvSearchResult\$ctrl(\d+)\$hfProductID"[^>]*value="([^"]*)"/g)];
    for (const [, row, id] of ids) {
      const detail = await request(RESULTS, {
        ...hiddenFields(html),
        [`${FIELD}lvSearchResult$ctrl${row}$btnViewItemDetail`]: "View details",
      });
      cards.push({ id, ...parseDetail(detail) });
    }
    console.log(`page ${page}: ${cards.length} of ${expected}`);
    const target = pageTarget(html, page + 1);
    if (!target) break;
    html = await request(RESULTS, { ...hiddenFields(html), __EVENTTARGET: target, __EVENTARGUMENT: "" });
  }
  if (cards.length !== expected) {
    throw new Error(`The tool says ${expected} cards, but ${cards.length} were read`);
  }
  return cards;
}

async function main() {
  const cards = [...(await collect(CURRENCIES.CAD)), ...(await collect(CURRENCIES.USD))];
  cards.sort((a, b) => a.issuer.localeCompare(b.issuer) || a.name.localeCompare(b.name));
  for (const card of cards) {
    if (card.foreignFeePct === null || card.annualFee === null || !card.issuer || !card.name) {
      console.warn("Check by hand:", card);
    }
  }
  const collected = new Date().toLocaleDateString("en-CA");
  await writeFile(OUTPUT, `${JSON.stringify({ collected, cards }, null, 2)}\n`);
  console.log(`Saved ${cards.length} cards, dated ${collected}`);
}

if (process.argv[1]?.endsWith("collect-ca-cards.ts")) await main();
