export type Stat = { label: string; value: string; hint?: string };

export function StatTiles({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {stats.map((stat) => (
        <div key={stat.label} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-xs text-slate-500 sm:text-sm">{stat.label}</dt>
          <dd className="mt-1 text-base font-semibold break-words text-slate-900 sm:text-xl lg:text-base xl:text-xl 2xl:text-2xl">{stat.value}</dd>
          {stat.hint && <dd className="mt-1 text-xs text-slate-500">{stat.hint}</dd>}
        </div>
      ))}
    </dl>
  );
}
