export default function PageHeader({ title, children }: { title: string; children: string }) {
  return (
    <header className="mb-5">
      <h1 className="text-xl font-light tracking-tight text-text-primary">{title}</h1>
      <p className="mt-1 text-sm text-text-secondary">{children}</p>
    </header>
  );
}
