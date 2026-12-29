import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import AppShell from "@/components/shell/AppShell";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

const title = "Vector FX: pay abroad without losing money on conversion";
const description =
  "Should you pay in euros or in dollars? Card, ATM or cash? Get a straight answer at the till.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Vector FX" },
  description,
  openGraph: { title, description, siteName: "Vector FX", type: "website", locale: "en_CA" },
  twitter: { card: "summary_large_image", title, description },
  // On an iPhone's Home Screen it opens like an app, under a black status bar.
  appleWebApp: { capable: true, title: "Vector FX", statusBarStyle: "black" },
};

export const viewport: Viewport = { themeColor: "#0A0E17", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen bg-bg-primary text-text-primary antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
