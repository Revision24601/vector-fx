import type { Fact, Source } from "@/lib/country-facts";
import { formatDate } from "@/lib/format";

export function SourceLink({ source }: { source: Source }) {
  return (
    <span className="text-xs text-text-tertiary">
      <a
        href={source.url}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-2 hover:text-text-primary"
      >
        {source.name}
      </a>
      , checked {formatDate(source.checked)}
    </span>
  );
}

/** A sourced sentence, or a plain "Not verified yet" when there isn't one. */
export function FactLine({ label, fact }: { label: string; fact: Fact | null }) {
  return (
    <div>
      <p className="text-xs font-medium text-text-tertiary">{label}</p>
      {fact ? (
        <>
          <p className="mt-0.5 text-sm leading-relaxed text-text-primary">{fact.text}</p>
          <SourceLink source={fact.source} />
        </>
      ) : (
        <p className="mt-0.5 text-sm text-text-secondary">Not verified yet</p>
      )}
    </div>
  );
}
