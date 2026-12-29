import { readFileSync } from "node:fs";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { MongoClient } from "mongodb";
import { getBanks } from "../bank-cards";
import { isOurAddress, receive, sendToPhones, TEST_ALERT } from "./receive";
import { newSigningKey, type Phone } from "./push";
import { addPhone, countTry, forgetSwarm, load, saveCards, saveSwarm, signingKey } from "./store";

describe("isOurAddress", () => {
  it("turns strangers away", () => {
    expect(isOurAddress("")).toBe(false);
    expect(isOurAddress("guess")).toBe(false);
  });
});

/** Needs a MongoDB to itself: MONGODB_TEST_URI=mongodb://localhost:27099 npm test */
const uri = process.env.MONGODB_TEST_URI;
describe.skipIf(!uri)("receive, with a real database", () => {
  const client = () => (globalThis as { alertsClient?: Promise<MongoClient> }).alertsClient;
  const NOW = new Date("2026-12-29T01:00:00Z");
  const phone = (name: string): Phone => ({
    endpoint: `https://web.push.apple.com/${name}`,
    p256dh: newSigningKey().publicKey,
    auth: Buffer.alloc(16, 1).toString("base64url"),
  });
  const noFee = getBanks("CA").flatMap((b) => b.cards).find((c) => c.name === "Wealthsimple Visa Infinite +")!;

  let status = 201;
  const apple = vi.fn(async () => new Response(null, { status }));
  const checkIn = (id: string, cc: string, more: { user?: string; minutesAgo?: number } = {}) =>
    new URLSearchParams({
      user: JSON.stringify({ id: more.user ?? "42" }),
      checkin: JSON.stringify({
        id,
        createdAt: NOW.getTime() / 1000 - (more.minutesAgo ?? 0) * 60,
        venue: { name: "Somewhere", location: { cc }, categories: [{ name: "Ramen Restaurant", primary: true }] },
      }),
    });

  beforeEach(async () => {
    vi.stubEnv("MONGODB_URI", uri);
    vi.stubGlobal("fetch", apple);
    vi.spyOn(console, "error").mockImplementation(() => {});
    apple.mockClear();
    status = 201;
    await load();
    await (await client()!).db("vector-fx").dropDatabase();
  });
  afterAll(async () => (await client())?.close());

  it("ignores everyone until Swarm is connected, and strangers after", async () => {
    expect(await receive(checkIn("a", "CA"), NOW)).toBe("not ours");
    await saveSwarm("42");
    expect(await receive(checkIn("a", "CA", { user: "43" }), NOW)).toBe("not ours");
    expect(apple).not.toHaveBeenCalled();
  });

  it("alerts once for each check-in, and remembers only the country", async () => {
    await saveSwarm("42");
    await addPhone(phone("one"));
    await saveCards([{ id: noFee.id, earns: { other: 1 } }]);
    expect(await receive(checkIn("a", "JP"), NOW)).toBe("sent");
    expect(await receive(checkIn("a", "JP"), NOW)).toBe("not ours");
    expect(apple).toHaveBeenCalledTimes(1);
    const saved = await load();
    expect(saved).toMatchObject({ country: "JP", lastCheckIn: "a", heardAt: NOW });
    expect(JSON.stringify(saved)).not.toMatch(/Somewhere|Ramen/);
  });

  it("doesn't alert about an old one, but does note it", async () => {
    await saveSwarm("42");
    await addPhone(phone("one"));
    expect(await receive(checkIn("a", "JP", { minutesAgo: 61 }), NOW)).toBe("too old");
    expect(apple).not.toHaveBeenCalled();
    expect((await load()).heardAt).toEqual(NOW);
  });

  it("forgets a phone that has turned alerts off", async () => {
    await saveSwarm("42");
    await addPhone(phone("one"));
    status = 410;
    expect(await receive(checkIn("a", "CA"), NOW)).toBe("not sent");
    expect((await load()).phones).toEqual([]);
  });

  it("keeps the five newest phones, once each", async () => {
    for (const name of ["1", "2", "3", "4", "5", "6", "6"]) await addPhone(phone(name));
    expect((await load()).phones!.map((p) => p.endpoint.split("/").pop())).toEqual(["2", "3", "4", "5", "6"]);
    expect(await sendToPhones(TEST_ALERT, (await load()).phones!)).toBe(5);
  });

  it("makes one signing key, however many ask at once", async () => {
    const keys = await Promise.all(Array.from({ length: 12 }, () => signingKey()));
    expect(new Set(keys.map((k) => k.privateKey)).size).toBe(1);
  });

  it("counts tries at the code by the hour", async () => {
    expect(await countTry(NOW)).toBe(1);
    expect(await countTry(NOW)).toBe(2);
    expect(await countTry(new Date(NOW.getTime() + 3_600_000))).toBe(1);
  });

  it("disconnects Swarm but keeps phones and cards", async () => {
    await saveSwarm("42");
    await addPhone(phone("one"));
    await receive(checkIn("a", "JP"), NOW);
    await forgetSwarm();
    const saved = await load();
    expect(saved.swarmId ?? saved.country ?? saved.lastCheckIn ?? saved.heardAt).toBeUndefined();
    expect(saved.phones).toHaveLength(1);
  });

  it("matches the address we gave Foursquare", () => {
    const file = process.env.ALERTS_KEY_FILE;
    if (file) expect(isOurAddress(readFileSync(file, "utf8"))).toBe(true);
  });
});
