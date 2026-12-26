"use client";

import { motion } from "framer-motion";
import { Activity } from "lucide-react";
import Link from "next/link";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Platform", href: "/dashboard" },
  { label: "Docs", href: "#" },
];

export default function Navbar() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-border-default/50 bg-bg-primary/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-accent-blue/30 bg-accent-blue/10">
            <Activity className="h-3.5 w-3.5 text-accent-blue" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-text-primary">
            Vector FX
          </span>
        </Link>

        {/* Nav Links */}
        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-xs font-medium uppercase tracking-widest text-text-secondary transition-colors duration-150 hover:text-text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* CTA */}
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="hidden text-xs font-medium text-text-secondary transition-colors duration-150 hover:text-text-primary sm:block"
          >
            Sign in
          </Link>
          <Link
            href="#"
            className="rounded-md border border-accent-blue/40 bg-accent-blue/10 px-4 py-1.5 text-xs font-medium text-accent-blue transition-all duration-150 hover:border-accent-blue/60 hover:bg-accent-blue/20"
          >
            Request Access
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
