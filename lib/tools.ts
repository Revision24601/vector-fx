import { Banknote, CreditCard, Scale, TrendingUp, type LucideIcon } from "lucide-react";

export interface Tool {
  href: string;
  name: string;
  /** Fits under an icon in the phone tab bar. */
  shortName: string;
  question: string;
  icon: LucideIcon;
}

export const tools: Tool[] = [
  {
    href: "/dashboard/dcc",
    name: "DCC Decision Engine",
    shortName: "DCC",
    question: "The terminal offers to charge you in your own currency. Should you accept?",
    icon: Scale,
  },
  {
    href: "/dashboard/convert",
    name: "Cash vs Card vs ATM",
    shortName: "Cash or card",
    question: "What's the cheapest way to pay on this trip?",
    icon: Banknote,
  },
  {
    href: "/dashboard/rates",
    name: "Exchange Rates",
    shortName: "Rates",
    question: "How does today's rate compare with the past year?",
    icon: TrendingUp,
  },
  {
    href: "/dashboard/payments",
    name: "Payments by Country",
    shortName: "Payments",
    question: "Which cards and local methods work where you're going?",
    icon: CreditCard,
  },
];
