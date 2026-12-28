import { ChevronDown } from "lucide-react";

export default function Disclosure({
  title,
  defaultOpen,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details
      open={defaultOpen}
      className="group rounded-md border border-border-default bg-bg-secondary"
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-sm text-text-primary transition-colors duration-150 hover:bg-bg-hover sm:px-5 [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          className="h-4 w-4 text-text-secondary transition-transform duration-150 group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="border-t border-border-default p-4 sm:p-5">{children}</div>
    </details>
  );
}
