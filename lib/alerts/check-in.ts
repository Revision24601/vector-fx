/**
 * Reads what Foursquare sends when someone checks in on Swarm: a form with
 * `user`, `checkin` and `secret`, the first two as JSON.
 * https://docs.foursquare.com/developer/reference/real-time-view
 */
import { countries } from "../countries";

export const placeKinds = ["dining", "groceries", "gas", "transit", "travel", "other"] as const;
export type PlaceKind = (typeof placeKinds)[number];

/** `label` is for forms, `at` finishes "It earns 4% ...". */
export const kindWords: Record<PlaceKind, { label: string; at: string }> = {
  dining: { label: "Restaurants and bars", at: "at restaurants and bars" },
  groceries: { label: "Groceries", at: "on groceries" },
  gas: { label: "Gas", at: "on gas" },
  transit: { label: "Transit and taxis", at: "on transit and taxis" },
  travel: { label: "Flights and hotels", at: "on flights and hotels" },
  other: { label: "Everything else", at: "here" },
};

export interface Where {
  /** Two letters, or null when Foursquare doesn't say in a way we understand. */
  code: string | null;
  name: string | null;
}

export interface CheckIn {
  id: string;
  /** The Foursquare account that checked in. */
  userId: string;
  /** Milliseconds since 1970. */
  at: number;
  place: string;
  kind: PlaceKind;
  where: Where;
}

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null;
const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);

function readJson(part: string | null): Json | null {
  try {
    const value: unknown = JSON.parse(part ?? "");
    return isObject(value) ? value : null;
  } catch {
    return null;
  }
}

/** Null when it's unreadable, or has no place on it. */
export function readCheckIn(form: URLSearchParams): CheckIn | null {
  const checkin = readJson(form.get("checkin"));
  const user = readJson(form.get("user")) ?? checkin?.user;
  const venue = checkin?.venue;
  if (!checkin || !isObject(user) || !isObject(venue)) return null;

  const id = text(checkin.id);
  const userId = text(String(user.id ?? ""));
  const place = text(venue.name);
  if (!id || !userId || !place || typeof checkin.createdAt !== "number") return null;

  return {
    id,
    userId,
    at: checkin.createdAt * 1000,
    place,
    kind: kindOf(venue.categories),
    where: whereOf(venue.location),
  };
}

/** Foursquare's names for kinds of places, checked in this order. */
const kindRules: [PlaceKind, RegExp][] = [
  ["gas", /\b(gas|petrol|fuel) station\b|charging station/i],
  ["groceries", /grocer|supermarket|farmers market|food & drink shop|butcher|fish market/i],
  ["travel", /^airport( (terminal|gate|lounge|service))?$|\b(airline|hotel|hostel|motel|resort|inn)$/i],
  [
    "dining",
    /restaurant|caf[eé]|coffee|\btea\b|\bbars?\b|\bpub\b|gastropub|brewery|beer|izakaya|bistro|diner|steakhouse|trattoria|bakery|bagel|donut|dessert|ice cream|pastry|cr[eê]perie|buffet|cafeteria|\bdeli\b|food (court|truck|stand)|breakfast spot|speakeasy|nightclub|lounge|\b(sandwich|pizza|burger|taco|burrito|salad|snack|noodle|soup|poke|bbq|wings|hot dog|fried chicken|fish & chips|falafel|kebab|poutine)\b/i,
  ],
  ["travel", /hotel|bed & breakfast|vacation rental|(rental car|car rental)|travel agency|cruise|airport/i],
  ["transit", /metro|subway|\btrain\b|\btram\b|light rail|\brail\b|\bbus\b|taxi|\bferry\b|public transport/i],
];

export function kindOf(categories: unknown): PlaceKind {
  const all = Array.isArray(categories) ? categories.filter(isObject) : [];
  const main = all.find((c) => c.primary === true) ?? all[0];
  const name = text(main?.name);
  if (!name) return "other";

  const match = kindRules.find(([, rule]) => rule.test(name));
  if (match) return match[0];
  // The picture's address also says which family it's in, such as ".../food/ramen_".
  const icon = isObject(main?.icon) ? main.icon.prefix : main?.icon;
  return /\/(food|nightlife)\//.test(text(icon) ?? "") ? "dining" : "other";
}

/** Names Foursquare may use that aren't ours. */
const otherNames: Record<string, string> = {
  usa: "US",
  "united states of america": "US",
  "the netherlands": "NL",
  "united arab emirates": "AE",
  czechia: "CZ",
  türkiye: "TR",
  korea: "KR",
  "republic of korea": "KR",
  "viet nam": "VN",
  "russian federation": "RU",
};

export function whereOf(location: unknown): Where {
  const place = isObject(location) ? location : {};
  const given = text(place.country);
  const letters = text(place.cc)?.toUpperCase();
  const lower = given?.toLowerCase();
  const code =
    letters && /^[A-Z]{2}$/.test(letters)
      ? letters
      : lower
        ? (countries.find((c) => c.name.toLowerCase() === lower)?.code ?? otherNames[lower] ?? null)
        : null;
  return { code, name: countries.find((c) => c.code === code)?.name ?? given };
}
