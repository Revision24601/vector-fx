/**
 * Keeps the Alerts page to its owner. There are no accounts: whoever knows the
 * setup code in Vercel's settings gets a signed cookie. Changing the code signs
 * every device out. Server only.
 */
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";

export const PASS_COOKIE = "vector-fx.alerts";
export const PASS_SECONDS = 365 * 24 * 60 * 60;
export const SHORTEST_CODE = 10;

let made: { code: string; secret: Buffer } | null = null;

/** Null when the code is missing, or too short to be safe. */
function ourSecret(): { code: string; secret: Buffer } | null {
  const code = process.env.ALERTS_CODE?.trim() ?? "";
  if (code.length < SHORTEST_CODE) return null;
  if (made?.code !== code) made = { code, secret: scryptSync(code, "vector-fx alerts", 32) };
  return made;
}

export const codeIsSet = () => ourSecret() !== null;

const stamp = (secret: Buffer, text: string) => createHmac("sha256", secret).update(text).digest();

export function codeMatches(guess: string): boolean {
  const ours = ourSecret();
  // Comparing stamps, not the codes, gives away neither length nor letters.
  return !!ours && timingSafeEqual(stamp(ours.secret, guess.trim()), stamp(ours.secret, ours.code));
}

/** "until.signature", good for a year. */
export function newPass(nowSeconds: number): string {
  const ours = ourSecret();
  if (!ours) throw new Error("ALERTS_CODE isn't set");
  const until = nowSeconds + PASS_SECONDS;
  return `${until}.${stamp(ours.secret, `pass ${until}`).toString("base64url")}`;
}

export function passIsGood(pass: string | undefined, nowSeconds: number): boolean {
  const ours = ourSecret();
  const [until, signature, ...rest] = pass?.split(".") ?? [];
  if (!ours || !signature || rest.length > 0 || !(Number(until) > nowSeconds)) return false;
  const given = Buffer.from(signature, "base64url");
  const real = stamp(ours.secret, `pass ${until}`);
  return given.length === real.length && timingSafeEqual(given, real);
}
