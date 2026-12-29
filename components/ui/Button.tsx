import { cn } from "@/lib/utils";

const looks = {
  primary: "border-accent-blue bg-accent-blue/15 hover:bg-accent-blue/25",
  quiet: "border-border-default hover:bg-bg-hover",
};

/** Also for links that act like buttons: give them `buttonClass()`. */
export const buttonClass = (look: keyof typeof looks = "primary", className?: string) =>
  cn(
    "inline-flex min-h-11 items-center justify-center rounded-md border px-4 text-sm font-medium text-text-primary transition-colors duration-150 disabled:opacity-60",
    looks[look],
    className
  );

export default function Button({
  look,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { look?: keyof typeof looks }) {
  return <button type="button" className={buttonClass(look, className)} {...props} />;
}
