"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Shield,
  Zap,
  Globe,
  TrendingUp,
  Lock,
} from "lucide-react";

const features = [
  {
    icon: BarChart3,
    title: "Exposure Analytics",
    description:
      "Real-time multi-currency exposure mapping across all entities, accounts, and cash flows.",
  },
  {
    icon: Shield,
    title: "Hedging Strategy",
    description:
      "Automated hedge recommendations with scenario modeling and mark-to-market tracking.",
  },
  {
    icon: Zap,
    title: "Payments Routing",
    description:
      "Intelligent FX routing that optimizes for cost, speed, and counterparty risk across corridors.",
  },
  {
    icon: Globe,
    title: "Multi-Entity View",
    description:
      "Consolidated FX position across subsidiaries, with intercompany netting and settlement.",
  },
  {
    icon: TrendingUp,
    title: "Rate Intelligence",
    description:
      "Forward curves, volatility surfaces, and cross-rate analysis with institutional data feeds.",
  },
  {
    icon: Lock,
    title: "Compliance & Audit",
    description:
      "Full audit trail with policy enforcement, approval workflows, and regulatory reporting.",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

export default function Features() {
  return (
    <section id="features" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        {/* Section header */}
        <div className="mb-16">
          <p className="text-xs font-medium uppercase tracking-widest text-accent-blue">
            Capabilities
          </p>
          <h2 className="mt-3 text-3xl font-light tracking-tight text-text-primary md:text-4xl">
            Everything treasury needs.
            <br />
            <span className="text-text-secondary">Nothing it doesn&apos;t.</span>
          </h2>
        </div>

        {/* Feature grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid gap-px overflow-hidden rounded-md border border-border-default md:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                className="group bg-bg-secondary/40 p-8 transition-colors duration-150 hover:bg-bg-hover"
              >
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-md border border-border-default bg-bg-primary">
                  <Icon className="h-4 w-4 text-text-secondary transition-colors duration-150 group-hover:text-accent-blue" />
                </div>
                <h3 className="text-sm font-medium text-text-primary">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
