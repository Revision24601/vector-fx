import type { Metadata } from "next";
import AlertsTool from "@/components/alerts/AlertsTool";

export const metadata: Metadata = {
  title: "Check-in alerts",
  description: "Check in on Swarm, and your iPhone says how to pay.",
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ swarm?: string | string[] }> }) {
  const { swarm } = await searchParams;
  return <AlertsTool swarmResult={typeof swarm === "string" ? swarm : undefined} />;
}
