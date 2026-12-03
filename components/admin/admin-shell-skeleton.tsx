/** Tampilan sementara saat sesi admin sedang dicek. */
export function AdminShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="hidden w-64 border-r border-slate-200 bg-white lg:block">
        <div className="h-16 border-b border-slate-200" />
        <div className="space-y-3 p-5">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-8 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      </div>
      <div className="flex-1">
        <div className="h-16 border-b border-slate-200 bg-white" />
        <div className="space-y-4 p-8">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
          <div className="h-32 animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
