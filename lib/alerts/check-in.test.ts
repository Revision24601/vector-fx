import { describe, expect, it } from "vitest";
import { kindOf, readCheckIn, whereOf } from "./check-in";

/** The sample from Foursquare's own documentation, shortened. */
const sample = {
  id: "4e6fe1404b90c00032eeac34",
  createdAt: 1315955008,
  type: "checkin",
  timeZoneOffset: -240,
  user: { id: "1", firstName: "Jimmy" },
  venue: {
    id: "4ab7e57cf964a5205f7b20e3",
    name: "foursquare HQ",
    location: { lat: 40.728, lng: -73.991, city: "New York", country: "USA" },
    categories: [
      { name: "Tech Startup", icon: "https://foursquare.com/img/categories/building/default.png", primary: true },
    ],
  },
};
const form = (checkin: unknown, user: unknown = { id: "1" }) =>
  new URLSearchParams({ checkin: JSON.stringify(checkin), user: JSON.stringify(user), secret: "x" });

describe("readCheckIn", () => {
  it("reads Foursquare's own sample", () => {
    expect(readCheckIn(form(sample))).toEqual({
      id: "4e6fe1404b90c00032eeac34",
      userId: "1",
      at: 1315955008000,
      place: "foursquare HQ",
      kind: "other",
      where: { code: "US", name: "United States" },
    });
  });

  it("uses the check-in's own user when the form leaves it out", () => {
    expect(readCheckIn(new URLSearchParams({ checkin: JSON.stringify(sample) }))?.userId).toBe("1");
  });

  it.each([
    ["nothing", new URLSearchParams()],
    ["broken JSON", new URLSearchParams({ checkin: "{", user: "{}" })],
    ["a list", form([])],
    ["no place", form({ ...sample, venue: undefined })],
    ["no user", form({ ...sample, user: undefined }, null)],
    ["no time", form({ ...sample, createdAt: "today" })],
  ])("gives up quietly on %s", (_, bad) => expect(readCheckIn(bad)).toBeNull());
});

describe("kindOf", () => {
  const named = (name: string, prefix = "https://ss3.4sqi.net/img/categories_v2/shops/default_") =>
    kindOf([{ name, primary: true, icon: { prefix, suffix: ".png" } }]);

  it.each([
    ["Izakaya Restaurant", "dining"],
    ["Coffee Shop", "dining"],
    ["Hotel Bar", "dining"],
    ["Airport Food Court", "dining"],
    ["Pizza Place", "dining"],
    ["Bubble Tea Shop", "dining"],
    ["Supermarket", "groceries"],
    ["Grocery Store", "groceries"],
    ["Gas Station", "gas"],
    ["Hotel", "travel"],
    ["Airport", "travel"],
    ["Airport Lounge", "travel"],
    ["Rental Car Location", "travel"],
    ["Metro Station", "transit"],
    ["Bus Station", "transit"],
    ["Barbershop", "other"],
    ["Training Center", "other"],
    ["Bookstore", "other"],
  ])("%s is %s", (name, kind) => expect(named(name)).toBe(kind));

  it("falls back on the picture's family for a kind it doesn't know", () => {
    expect(named("Okonomiyaki", "https://ss3.4sqi.net/img/categories_v2/food/japanese_")).toBe("dining");
  });
  it("uses the main category, not the first", () => {
    expect(kindOf([{ name: "Bookstore" }, { name: "Café", primary: true }])).toBe("dining");
  });
  it("copes with none", () => {
    expect(kindOf(undefined)).toBe("other");
    expect(kindOf([])).toBe("other");
  });
});

describe("whereOf", () => {
  it.each([
    [{ cc: "jp", country: "日本" }, { code: "JP", name: "Japan" }],
    [{ country: "Canada" }, { code: "CA", name: "Canada" }],
    [{ country: "Türkiye" }, { code: "TR", name: "Turkey" }],
    [{ cc: "FJ", country: "Fiji" }, { code: "FJ", name: "Fiji" }],
    [{ country: "Fiji" }, { code: null, name: "Fiji" }],
    [{}, { code: null, name: null }],
    [undefined, { code: null, name: null }],
  ])("%j", (location, where) => expect(whereOf(location)).toEqual(where));
});
