"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { Activity } from "lucide-react";
import { EXCHANGE_RATE_API, FRANKFURTER } from "@/lib/rates";
import { tools } from "@/lib/tools";
import { cn } from "@/lib/utils";

function Logo() {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-2.5">
      <span className="flex h-7 w-7 items-center justify-center rounded-md border border-accent-blue/30 bg-accent-blue/10">
        <Activity className="h-3.5 w-3.5 text-accent-blue" aria-hidden />
      </span>
      <span className="text-sm font-semibold tracking-tight text-text-primary">Vector FX</span>
    </Link>
  );
}

/** Side navigation on wide screens, a thumb-height tab bar on phones. */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <MotionConfig reducedMotion="user">
      <div className="lg:flex">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border-default bg-bg-secondary lg:flex">
          <div className="border-b border-border-default px-4 py-1.5">
            <Logo />
          </div>
          <nav aria-label="Tools" className="space-y-0.5 px-2 py-3">
            {tools.map(({ href, name, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-md border-l-2 px-3 text-sm transition-colors duration-150",
                    active
                      ? "border-accent-blue bg-bg-tertiary text-text-primary"
                      : "border-transparent text-text-secondary hover:bg-bg-hover hover:text-text-primary"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  {name}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="flex min-h-screen min-w-0 flex-1 flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
          <header className="border-b border-border-default px-4 lg:hidden">
            <Logo />
          </header>
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 lg:py-8">
            {children}
          </main>
          <Footer />
        </div>

        <nav
          aria-label="Tools"
          className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-border-default bg-bg-secondary pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          {tools.map(({ href, shortName, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 border-t-2 text-xs",
                  active
                    ? "border-accent-blue text-text-primary"
                    : "border-transparent text-text-secondary"
                )}
              >
                <Icon className="h-5 w-5" aria-hidden />
                {shortName}
              </Link>
            );
          })}
        </nav>
      </div>
    </MotionConfig>
  );
}

function Footer() {
  const link = "underline underline-offset-2 hover:text-text-primary";
  return (
    <footer className="mx-auto w-full max-w-5xl px-4 py-6 text-xs leading-relaxed text-text-tertiary sm:px-6">
      <p>
        Exchange rates:{" "}
        <a className={link} href={FRANKFURTER.url}>
          Frankfurter (frankfurter.dev)
        </a>
        , with{" "}
        <a className={link} href={EXCHANGE_RATE_API.url}>
          {EXCHANGE_RATE_API.name}
        </a>{" "}
        as backup. They&apos;re daily reference rates, not live quotes.
      </p>
      <p className="mt-1">
        Your calculator settings stay on this device. General information, not financial advice.
      </p>
      <p className="mt-1">
        Not connected to any bank or card network shown. The card designs are our own.
      </p>
      {/* Only in the app on a Home Screen, where there's no address bar to type it in. */}
      <p className="mt-1 hidden [@media(display-mode:standalone)]:block">
        <Link href="/alerts" className={cn(link, "inline-flex min-h-11 items-center")}>
          Check-in alerts
        </Link>
      </p>
    </footer>
  );
}
