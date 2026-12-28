import type { Metadata } from "next";
import DccTool from "@/components/dcc/DccTool";

export const metadata: Metadata = {
  title: "DCC Decision Engine",
  description: "Should you pay in the local currency or your own? Type what the terminal shows and find out.",
};

export default function Page() {
  return <DccTool />;
}
