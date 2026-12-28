import type { Metadata } from "next";
import RatesTool from "@/components/rates/RatesTool";

export const metadata: Metadata = {
  title: "Exchange Rates",
  description: "Today's rate against every day of the past year.",
};

export default function Page() {
  return <RatesTool />;
}
