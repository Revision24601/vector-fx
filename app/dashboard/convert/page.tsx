import type { Metadata } from "next";
import ConvertTool from "@/components/convert/ConvertTool";

export const metadata: Metadata = {
  title: "Cash vs Card vs ATM",
  description: "Compare the real cost of paying by card, using an ATM and changing cash.",
};

export default function Page() {
  return <ConvertTool />;
}
