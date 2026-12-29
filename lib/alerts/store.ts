/**
 * What the alerts need to remember, in MongoDB. It's one person's settings:
 * their phones, their Swarm account's number, their cards, and which country
 * they last checked in from. Places are never kept. Server only.
 */
import { MongoClient, type Collection } from "mongodb";
import type { MyCard } from "./advice";
import type { CheckIn } from "./check-in";
import { newSigningKey, type Phone, type SigningKey } from "./push";

interface Settings {
  _id: "me";
  swarmId?: string;
  phones?: Phone[];
  cards?: MyCard[];
  country?: string;
  lastCheckIn?: string;
  heardAt?: Date;
}
type Saved = Omit<Settings, "_id">;
type Doc =
  | Settings
  | ({ _id: "keys" } & SigningKey)
  | { _id: "tries"; hour: string; count: number };

const DATABASE = "vector-fx";
const MOST_PHONES = 5;

/** One connection for each running copy of the server, kept across edits in development. */
const shared = globalThis as { alertsClient?: Promise<MongoClient> };

async function all<T extends Doc>(): Promise<Collection<T>> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI isn't set");
  shared.alertsClient ??= new MongoClient(uri, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 5000,
  }).connect();
  try {
    return (await shared.alertsClient).db(DATABASE).collection<T>("alerts");
  } catch (error) {
    shared.alertsClient = undefined; // Try afresh next time.
    throw error;
  }
}

const ME = { _id: "me" } as const;

export async function load(): Promise<Saved> {
  return (await (await all<Settings>()).findOne(ME)) ?? {};
}

async function save(change: Partial<Saved>): Promise<void> {
  await (await all<Settings>()).updateOne(ME, { $set: change }, { upsert: true });
}

export const saveSwarm = (swarmId: string) => save({ swarmId });
export const saveCards = (cards: MyCard[]) => save({ cards });

/** The newest phones win, and turning one on again replaces it. */
export async function addPhone(phone: Phone): Promise<void> {
  const others = ((await load()).phones ?? []).filter((p) => p.endpoint !== phone.endpoint);
  await save({ phones: [...others, phone].slice(-MOST_PHONES) });
}

export async function removePhone(endpoint: string): Promise<void> {
  await (await all<Settings>()).updateOne(ME, { $pull: { phones: { endpoint } } });
}

export async function forgetSwarm(): Promise<void> {
  const gone = { swarmId: "", country: "", lastCheckIn: "", heardAt: "" } as const;
  await (await all<Settings>()).updateOne(ME, { $unset: gone });
}

/** Made the first time it's needed. Phones only accept alerts signed with the one they were given. */
export async function signingKey(): Promise<SigningKey> {
  const keys = await all<{ _id: "keys" } & SigningKey>();
  const saved = await keys.findOneAndUpdate(
    { _id: "keys" },
    { $setOnInsert: newSigningKey() },
    { upsert: true, returnDocument: "after" }
  );
  if (!saved) throw new Error("The signing key wasn't saved");
  return { privateKey: saved.privateKey, publicKey: saved.publicKey };
}

/**
 * Marks a check-in as heard, and says what was saved before it. Null when it
 * isn't the owner's, or when Foursquare is telling us about it again.
 */
export async function noteCheckIn({ id, userId, where }: CheckIn, now: Date): Promise<Saved | null> {
  return (await all<Settings>()).findOneAndUpdate(
    { ...ME, swarmId: userId, lastCheckIn: { $ne: id } },
    { $set: { lastCheckIn: id, heardAt: now, ...(where.code && { country: where.code }) } },
    { returnDocument: "before" }
  );
}

/** Counts tries at the setup code this hour, including this one. */
export async function countTry(now: Date): Promise<number> {
  const hour = now.toISOString().slice(0, 13);
  const tries = await all<{ _id: "tries"; hour: string; count: number }>();
  const saved = await tries.findOneAndUpdate(
    { _id: "tries" },
    [{ $set: { count: { $cond: [{ $eq: ["$hour", hour] }, { $add: ["$count", 1] }, 1] }, hour } }],
    { upsert: true, returnDocument: "after" }
  );
  return saved?.count ?? 1;
}
