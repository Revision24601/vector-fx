const WIDTH = 120;
const HEIGHT = 32;
const PAD = 2;

/** The past year of real daily rates. Up means your money buys more. */
export default function Sparkline({ rates, label }: { rates: number[]; label: string }) {
  if (rates.length < 2) return <span />;
  const min = Math.min(...rates);
  const range = Math.max(...rates) - min || 1;
  const points = rates
    .map((rate, i) => {
      const x = (i / (rates.length - 1)) * WIDTH;
      const y = HEIGHT - PAD - ((rate - min) / range) * (HEIGHT - PAD * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="h-8 w-full max-w-40"
    >
      <polyline
        points={points}
        fill="none"
        stroke="var(--color-accent-cyan)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
