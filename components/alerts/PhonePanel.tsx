"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import { Problem, Section, Words } from "./parts";
import { callAlerts, useAction } from "./use-alerts";

declare global {
  interface Window {
    /** Safari 18.4 and later, in apps on the Home Screen. */
    pushManager?: PushManager;
  }
}

const words = {
  cannot:
    "Alerts work on an iPhone with iOS 18.4 or later, once Vector FX is on its Home Screen. In Safari, tap Share, then Add to Home Screen. Open it from there and come back to this page.",
  blocked:
    "Alerts are blocked. In your iPhone's Settings, open Notifications, then Vector FX, and allow them.",
  off: "Off on this iPhone.",
  on: "On for this iPhone.",
};

/** The browser wants the key as bytes. */
const keyBytes = (key: string) =>
  Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export default function PhonePanel({
  phones,
  publicKey,
  reload,
}: {
  phones: string[];
  publicKey: string;
  reload: () => Promise<void>;
}) {
  const [state, setState] = useState<keyof typeof words | null>(null);
  const { busy, problem, run } = useAction();

  useEffect(() => {
    const look = async () => {
      if (!window.pushManager || !("Notification" in window)) return "cannot";
      if (Notification.permission === "denied") return "blocked";
      const mine = await window.pushManager.getSubscription();
      return mine && phones.includes(mine.endpoint) ? "on" : "off";
    };
    look().then(setState, () => setState("off"));
  }, [phones]);

  const turnOn = () =>
    run(async () => {
      // First, because an iPhone only asks right after a tap.
      const allowed = await Notification.requestPermission();
      if (allowed !== "granted" || !window.pushManager) {
        if (allowed === "denied") setState("blocked");
        return null;
      }
      await (await window.pushManager.getSubscription())?.unsubscribe();
      const phone = await window.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: keyBytes(publicKey),
      });
      const failed = await callAlerts("/phone", "POST", phone);
      if (!failed) await reload();
      return failed;
    });

  const turnOff = () =>
    run(async () => {
      const phone = await window.pushManager?.getSubscription();
      if (!phone) return null;
      const failed = await callAlerts("/phone", "DELETE", { endpoint: phone.endpoint });
      if (failed) return failed;
      await phone.unsubscribe();
      await reload();
      return null;
    });

  const elsewhere = state !== "on" && phones.length > 0;
  return (
    <Section title="Your iPhone">
      <Words>
        {state ? words[state] : "Checking this device"}
        {elsewhere && ` Alerts are on for ${phones.length === 1 ? "1 phone" : `${phones.length} phones`}.`}
      </Words>
      <Problem>{problem}</Problem>
      <div className="flex flex-wrap gap-3">
        {state === "off" && (
          <Button disabled={busy} onClick={turnOn}>
            {busy ? "One moment" : "Turn on alerts"}
          </Button>
        )}
        {phones.length > 0 && (
          <Button look="quiet" disabled={busy} onClick={() => run(() => callAlerts("/test", "POST"))}>
            Send a test
          </Button>
        )}
        {state === "on" && (
          <Button look="quiet" disabled={busy} onClick={turnOff}>
            Turn off
          </Button>
        )}
      </div>
    </Section>
  );
}
