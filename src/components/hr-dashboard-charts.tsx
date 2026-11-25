"use client";

export type ChartSlice = {
  label: string;
  value: number;
  color: string;
  dotClass: string;
};

export type BarMetric = {
  label: string;
  value: number;
  barClass: string;
};

export function DonutChartCard({
  title,
  subtitle,
  centerLabel,
  slices,
}: {
  title: string;
  subtitle: string;
  centerLabel: string;
  slices: ChartSlice[];
}) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const segments = slices.reduce<
    Array<ChartSlice & { dash: number; offset: number; pct: number }>
  >((acc, slice) => {
    const prevUsed = acc.reduce((sum, item) => sum + item.dash, 0);
    const dash = total > 0 ? (slice.value / total) * circumference : 0;
    const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
    acc.push({
      ...slice,
      dash,
      offset: -prevUsed,
      pct,
    });
    return acc;
  }, []);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
        {subtitle}
      </p>

      <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative h-36 w-36 shrink-0">
          <svg
            aria-label={title}
            className="h-full w-full -rotate-90"
            role="img"
            viewBox="0 0 140 140"
          >
            <circle
              className="stroke-slate-100 dark:stroke-slate-800"
              cx="70"
              cy="70"
              fill="none"
              r={radius}
              strokeWidth="18"
            />
            {total > 0
              ? segments.map((seg) =>
                  seg.value > 0 ? (
                    <circle
                      cx="70"
                      cy="70"
                      fill="none"
                      key={seg.label}
                      r={radius}
                      stroke={seg.color}
                      strokeDasharray={`${seg.dash} ${circumference}`}
                      strokeDashoffset={seg.offset}
                      strokeWidth="18"
                    />
                  ) : null,
                )
              : null}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
              {total}
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {centerLabel}
            </span>
          </div>
        </div>

        <ul className="w-full space-y-2.5 text-xs">
          {segments.map((seg) => (
            <li
              className="flex items-center justify-between gap-3"
              key={seg.label}
            >
              <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${seg.dotClass}`} />
                <span>{seg.label}</span>
              </span>
              <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                {seg.value}{" "}
                <span className="font-normal text-slate-500 dark:text-slate-400">
                  ({seg.pct}%)
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function HorizontalBarCard({
  title,
  subtitle,
  bars,
}: {
  title: string;
  subtitle: string;
  bars: BarMetric[];
}) {
  const maxValue = Math.max(1, ...bars.map((b) => b.value));

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
        {subtitle}
      </p>

      <div className="mt-5 space-y-3.5">
        {bars.map((bar) => {
          const widthPct = Math.round((bar.value / maxValue) * 100);
          return (
            <div key={bar.label}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {bar.label}
                </span>
                <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                  {bar.value}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all ${bar.barClass}`}
                  style={{ width: `${bar.value > 0 ? Math.max(widthPct, 4) : 0}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}