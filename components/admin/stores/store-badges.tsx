import { Star } from "lucide-react";

const badge = "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium";

export function StoreStatusBadge({ isActive }: { isActive: boolean }) {
  return isActive ? (
    <span className={`${badge} bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200`}>Aktif</span>
  ) : (
    <span className={`${badge} bg-slate-100 text-slate-600 ring-1 ring-slate-200`}>Nonaktif</span>
  );
}

export function MainStoreBadge() {
  return (
    <span className={`${badge} bg-amber-100 text-amber-800`}>
      <Star className="size-3" aria-hidden />
      Utama
    </span>
  );
}
