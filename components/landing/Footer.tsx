import { Activity } from "lucide-react";
import Link from "next/link";

const footerLinks = [
  { label: "Documentation", href: "#" },
  { label: "API Reference", href: "#" },
  { label: "Security", href: "#" },
  { label: "Status", href: "#" },
  { label: "Contact", href: "#" },
];

export default function Footer() {
  return (
    <footer className="border-t border-border-default bg-bg-primary">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          {/* Logo and tagline */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-6 w-6 items-center justify-center rounded border border-border-default bg-bg-secondary">
                <Activity className="h-3 w-3 text-text-secondary" />
              </div>
              <span className="text-sm font-medium text-text-secondary">
                Vector FX
              </span>
            </div>
            <p className="mt-3 text-xs text-text-tertiary">
              Institutional-grade foreign exchange intelligence.
            </p>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap gap-6">
            {footerLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-xs text-text-tertiary transition-colors duration-150 hover:text-text-secondary"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-border-subtle pt-6">
          <p className="text-xs text-text-tertiary">
            &copy; 2026 Vector FX. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
