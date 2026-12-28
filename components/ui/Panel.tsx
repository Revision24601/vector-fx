import { cn } from "@/lib/utils";

export default function Panel({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-md border border-border-default bg-bg-secondary p-4 sm:p-5", className)}
      {...props}
    />
  );
}
