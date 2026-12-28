import type { Metadata } from "next";
import PaymentsTool from "@/components/payments/PaymentsTool";

export const metadata: Metadata = {
  title: "Payments by Country",
  description:
    "The cards and ways to pay in each country, and what each Canadian bank card charges abroad.",
};

export default function Page() {
  return <PaymentsTool />;
}
