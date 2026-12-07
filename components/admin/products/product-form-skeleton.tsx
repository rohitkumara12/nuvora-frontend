export function FormSkeleton({ withHeader = false }: { withHeader?: boolean }) {
  return (
    <div className="space-y-6">
      {withHeader && <div className="h-8 w-1/2 max-w-xs animate-pulse rounded bg-slate-200" />}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-96 animate-pulse rounded-xl bg-slate-200 lg:col-span-2" />
        <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}
