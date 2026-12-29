/** What happens when Foursquare tells us about a check-in. Server only. */
import { createHash, timingSafeEqual } from "node:crypto";
import { adviseAt, type Alert } from "./advice";
import { readCheckIn } from "./check-in";
import { sendAlert, type Phone } from "./push";
import { noteCheckIn, removePhone, signingKey } from "./store";

/**
 * The address Foursquare calls ends in a long random key. This is only its
 * SHA-256, so the public code doesn't give the address away.
 */
const KEY_HASH = "a07757f0bef58035bcaa10d30d4adce1fadf448722e922b0930b28d6d63c7146";

const HOUR = 60 * 60 * 1000;

export const isOurAddress = (key: string) =>
  timingSafeEqual(createHash("sha256").update(key).digest(), Buffer.from(KEY_HASH, "hex"));

/** Sends to every phone, and forgets the ones that have turned alerts off. Says how many got it. */
export async function sendToPhones(alert: Alert, phones: Phone[]): Promise<number> {
  if (phones.length === 0) return 0;
  const key = await signingKey();
  const outcomes = await Promise.all(
    phones.map(async (phone) => {
      const outcome = await sendAlert(phone, alert, key);
      if (outcome === "gone") await removePhone(phone.endpoint);
      return outcome;
    })
  );
  return outcomes.filter((outcome) => outcome === "sent").length;
}

export async function receive(
  form: URLSearchParams,
  now = new Date()
): Promise<"sent" | "not sent" | "too old" | "not ours" | "unreadable"> {
  const checkIn = readCheckIn(form);
  if (!checkIn) return "unreadable";

  const before = await noteCheckIn(checkIn, now);
  if (!before) return "not ours";
  // After a breakdown Foursquare can send days of them at once.
  if (now.getTime() - checkIn.at > HOUR) return "too old";

  const firstHere = checkIn.where.code !== null && checkIn.where.code !== before.country;
  const alert = adviseAt({ ...checkIn, firstHere }, before.cards ?? []);
  return (await sendToPhones(alert, before.phones ?? [])) > 0 ? "sent" : "not sent";
}

/** Sent when a phone turns alerts on, and by the test button. */
export const TEST_ALERT: Alert = {
  title: "Alerts are on",
  body: "Check in on Swarm, and this will say how to pay.",
  path: "/alerts",
};
