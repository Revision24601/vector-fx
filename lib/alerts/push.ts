/**
 * Sends a notification to an iPhone, with no package and no Apple developer
 * account. Server only.
 *
 * A phone that turns alerts on gets an address at Apple and keys of its own.
 * Each message is locked with those (RFC 8291), so Apple can pass it on but
 * not read it, and signed with ours (RFC 8292), so only we can use the address.
 * The message is "declarative": the phone shows it and opens its link without
 * running any of our code. That needs iOS 18.4 and the app on the Home Screen.
 */
import { createCipheriv, createECDH, createPrivateKey, hkdfSync, randomBytes, sign } from "node:crypto";
import { siteUrl } from "../site";
import type { Alert } from "./advice";

const CURVE = "prime256v1";
const HOUR = 60 * 60;
const RECORD_SIZE = 4096;

export interface Phone {
  endpoint: string;
  p256dh: string;
  auth: string;
}

/** Both halves of the key we sign with, as base64url. */
export interface SigningKey {
  privateKey: string;
  publicKey: string;
}

export function newSigningKey(): SigningKey {
  const pair = createECDH(CURVE);
  pair.generateKeys();
  // Node drops leading zeros, and a key has to be 32 bytes.
  const privateKey = Buffer.concat([Buffer.alloc(32), pair.getPrivateKey()]).subarray(-32);
  return {
    privateKey: privateKey.toString("base64url"),
    publicKey: pair.getPublicKey().toString("base64url"),
  };
}

/** Checks a browser's subscription. Only Apple's addresses, so we can't be sent anywhere else. */
export function readPhone(input: unknown): Phone | null {
  const { endpoint, keys } = (input ?? {}) as { endpoint?: unknown; keys?: Record<string, unknown> };
  const { p256dh, auth } = keys ?? {};
  if (typeof endpoint !== "string" || typeof p256dh !== "string" || typeof auth !== "string") return null;
  if (endpoint.length > 1000 || !URL.canParse(endpoint)) return null;

  const { protocol, hostname, port } = new URL(endpoint);
  if (protocol !== "https:" || port !== "" || !hostname.endsWith(".push.apple.com")) return null;
  if (Buffer.from(p256dh, "base64url").length !== 65 || Buffer.from(auth, "base64url").length !== 16) {
    return null;
  }
  return { endpoint, p256dh, auth };
}

const derive = (secret: Buffer, salt: Buffer, info: Buffer | string, size: number) =>
  Buffer.from(hkdfSync("sha256", secret, salt, info, size));

/** Locks a message so only this phone can open it. `fixed` is for the standard's own example. */
export function encryptFor(
  phone: Pick<Phone, "p256dh" | "auth">,
  message: string,
  fixed?: { privateKey: Buffer; salt: Buffer }
): Buffer {
  const oneTime = createECDH(CURVE);
  if (fixed) oneTime.setPrivateKey(fixed.privateKey);
  else oneTime.generateKeys();
  const salt = fixed?.salt ?? randomBytes(16);
  const phoneKey = Buffer.from(phone.p256dh, "base64url");
  const ourKey = oneTime.getPublicKey();

  const shared = derive(
    oneTime.computeSecret(phoneKey),
    Buffer.from(phone.auth, "base64url"),
    Buffer.concat([Buffer.from("WebPush: info\0"), phoneKey, ourKey]),
    32
  );
  const cipher = createCipheriv(
    "aes-128-gcm",
    derive(shared, salt, "Content-Encoding: aes128gcm\0", 16),
    derive(shared, salt, "Content-Encoding: nonce\0", 12)
  );
  // The 2 marks the end of the last (and only) record.
  const locked = Buffer.concat([cipher.update(message), cipher.update(Buffer.from([2])), cipher.final()]);

  const size = Buffer.alloc(4);
  size.writeUInt32BE(RECORD_SIZE);
  return Buffer.concat([salt, size, Buffer.from([ourKey.length]), ourKey, locked, cipher.getAuthTag()]);
}

/**
 * Tells Apple who's sending: a short-lived signed pass for one of its servers.
 * `sub` has to be a real https address. From localhost, Apple answers
 * BadJwtToken, so alerts can only be sent from the live site.
 */
export function signedPass(audience: string, key: SigningKey, nowSeconds: number): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const claims = { aud: audience, exp: nowSeconds + 12 * HOUR, sub: siteUrl };
  const unsigned = `${encode({ typ: "JWT", alg: "ES256" })}.${encode(claims)}`;

  const point = Buffer.from(key.publicKey, "base64url");
  const signer = createPrivateKey({
    format: "jwk",
    key: {
      kty: "EC",
      crv: "P-256",
      d: key.privateKey,
      x: point.subarray(1, 33).toString("base64url"),
      y: point.subarray(33).toString("base64url"),
    },
  });
  const signature = sign("sha256", Buffer.from(unsigned), { key: signer, dsaEncoding: "ieee-p1363" });
  return `${unsigned}.${signature.toString("base64url")}`;
}

/** "gone" means the phone has turned alerts off, so forget it. */
export async function sendAlert(
  phone: Phone,
  { title, body, path }: Alert,
  key: SigningKey
): Promise<"sent" | "gone" | "failed"> {
  const message = JSON.stringify({
    web_push: 8030, // What makes it declarative.
    notification: {
      title: title.slice(0, 120),
      body: body.slice(0, 600),
      navigate: new URL(path, siteUrl).href,
      silent: false,
    },
  });
  try {
    const pass = signedPass(new URL(phone.endpoint).origin, key, Math.floor(Date.now() / 1000));
    const response = await fetch(phone.endpoint, {
      method: "POST",
      headers: {
        Authorization: `vapid t=${pass}, k=${key.publicKey}`,
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        // Advice about a place is no use hours later, so Apple drops it after one.
        TTL: String(HOUR),
        Urgency: "high",
      },
      body: new Uint8Array(encryptFor(phone, message)),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) return "sent";
    if (response.status === 404 || response.status === 410) return "gone";
    console.error("Apple refused an alert:", response.status, (await response.text()).slice(0, 200));
  } catch (error) {
    console.error("An alert couldn't be sent:", error);
  }
  return "failed";
}
