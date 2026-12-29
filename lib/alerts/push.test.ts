import { createDecipheriv, createECDH, createPublicKey, hkdfSync, verify } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { encryptFor, newSigningKey, readPhone, sendAlert, signedPass, type Phone } from "./push";

const bytes = (text: string) => Buffer.from(text, "base64url");

/** A phone we hold the private key of, so a test can open what it's sent. */
function fakePhone() {
  const pair = createECDH("prime256v1");
  pair.generateKeys();
  const auth = Buffer.alloc(16, 7);
  const phone: Phone = {
    endpoint: "https://web.push.apple.com/abc",
    p256dh: pair.getPublicKey().toString("base64url"),
    auth: auth.toString("base64url"),
  };
  const open = (body: Buffer) => {
    const [salt, theirs, locked] = [body.subarray(0, 16), body.subarray(21, 86), body.subarray(86)];
    const derive = (secret: Buffer, by: Buffer, info: Buffer | string, size: number) =>
      Buffer.from(hkdfSync("sha256", secret, by, info, size));
    const info = Buffer.concat([Buffer.from("WebPush: info\0"), pair.getPublicKey(), theirs]);
    const shared = derive(pair.computeSecret(theirs), auth, info, 32);
    const key = derive(shared, salt, "Content-Encoding: aes128gcm\0", 16);
    const decipher = createDecipheriv("aes-128-gcm", key, derive(shared, salt, "Content-Encoding: nonce\0", 12));
    decipher.setAuthTag(locked.subarray(-16));
    const plain = Buffer.concat([decipher.update(locked.subarray(0, -16)), decipher.final()]);
    expect(plain.at(-1)).toBe(2);
    return plain.subarray(0, -1).toString();
  };
  return { phone, open };
}

describe("encryptFor", () => {
  it("matches the example in RFC 8291, section 5", () => {
    const phone = {
      p256dh: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4",
      auth: "BTBZMqHH6r4Tts7J_aSIgg",
    };
    const fixed = {
      privateKey: bytes("yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw"),
      salt: bytes("DGv6ra1nlYgDCS1FRnbzlw"),
    };
    expect(encryptFor(phone, "When I grow up, I want to be a watermelon", fixed).toString("base64url")).toBe(
      "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN"
    );
  });
  it("can be opened by the phone, accents and all", () => {
    const { phone, open } = fakePhone();
    expect(open(encryptFor(phone, "Café São, ¥1,000"))).toBe("Café São, ¥1,000");
  });
});

describe("signedPass", () => {
  it("is signed by the key it names, and expires within Apple's day", () => {
    for (let i = 0; i < 40; i++) {
      const key = newSigningKey();
      expect(bytes(key.privateKey)).toHaveLength(32);
      const [head, claims, signature] = signedPass("https://web.push.apple.com", key, 1000).split(".");
      const point = bytes(key.publicKey);
      const jwk = { kty: "EC", crv: "P-256", x: point.subarray(1, 33).toString("base64url"), y: point.subarray(33).toString("base64url") };
      const publicKey = createPublicKey({ format: "jwk", key: jwk });
      expect(
        verify("sha256", Buffer.from(`${head}.${claims}`), { key: publicKey, dsaEncoding: "ieee-p1363" }, bytes(signature))
      ).toBe(true);
      expect(JSON.parse(bytes(claims).toString())).toMatchObject({ aud: "https://web.push.apple.com", exp: 1000 + 43200 });
    }
  });
});

describe("readPhone", () => {
  const { phone } = fakePhone();
  const subscription = { endpoint: phone.endpoint, keys: { p256dh: phone.p256dh, auth: phone.auth } };
  it("reads a browser's subscription", () => expect(readPhone(subscription)).toEqual(phone));
  it.each([
    ["nothing", null],
    ["another company", { ...subscription, endpoint: "https://fcm.googleapis.com/x" }],
    ["a lookalike", { ...subscription, endpoint: "https://push.apple.com.example.org/x" }],
    ["our own network", { ...subscription, endpoint: "http://169.254.169.254/" }],
    ["another port", { ...subscription, endpoint: "https://web.push.apple.com:8443/x" }],
    ["short keys", { ...subscription, keys: { p256dh: "abc", auth: "abc" } }],
  ])("refuses %s", (_, input) => expect(readPhone(input)).toBeNull());
});

describe("sendAlert", () => {
  afterEach(() => vi.unstubAllGlobals());
  const alert = { title: "Kyushu Izakaya", body: "Pay in CAD.", path: "/dashboard/payments?country=CA" };

  it("sends Apple a locked, declarative message", async () => {
    const { phone, open } = fakePhone();
    const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetch);
    const key = newSigningKey();
    expect(await sendAlert(phone, alert, key)).toBe("sent");
    const [url, { headers, body }] = fetch.mock.calls[0];
    expect(url).toBe(phone.endpoint);
    expect(headers.Authorization).toMatch(new RegExp(`^vapid t=[\\w-]+\\.[\\w-]+\\.[\\w-]+, k=${key.publicKey}$`));
    expect(JSON.parse(open(Buffer.from(body)))).toEqual({
      web_push: 8030,
      notification: { title: alert.title, body: alert.body, navigate: "http://localhost:3000/dashboard/payments?country=CA", silent: false },
    });
  });
  it.each([
    [410, "gone"],
    [404, "gone"],
    [403, "failed"],
  ])("reads a %s as %s", async (status, outcome) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("no", { status })));
    expect(await sendAlert(fakePhone().phone, alert, newSigningKey())).toBe(outcome);
  });
});
