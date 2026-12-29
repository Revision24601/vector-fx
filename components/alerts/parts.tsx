import Panel from "@/components/ui/Panel";

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Panel className="space-y-3">
      <h2 className="text-base font-medium text-text-primary">{title}</h2>
      {children}
    </Panel>
  );
}

export function Words({ children }: { children: React.ReactNode }) {
  return <p className="text-sm leading-relaxed text-text-secondary">{children}</p>;
}

export function Problem({ children }: { children: string | null }) {
  return (
    <p role="alert" className="text-sm leading-relaxed text-accent-amber empty:hidden">
      {children}
    </p>
  );
}
