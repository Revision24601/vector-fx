import type { Metadata } from "next";
import PaymentsTool from "@/components/payments/PaymentsTool";

export const metadata: Metadata = {
  title: "Payments by Country",
  description: "Which cards and local payment methods work where you're going.",
};

export default function Page() {
  return <PaymentsTool />;
}
