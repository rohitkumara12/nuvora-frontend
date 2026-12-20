import Link from "next/link";
import { ChevronRight, Store } from "lucide-react";
import { MainStoreBadge, StoreStatusBadge } from "@/components/admin/stores/store-badges";
import type { InventoryStore } from "@/types/inventory";

/** Layar awal inventori untuk Super Admin: stok dikelola per toko, jadi toko dipilih dulu. */
export function StoreChooser({ stores }: { stores: InventoryStore[] }) {
  return (
    <section aria-labelledby="choose-store-title" className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 id="choose-store-title" className="font-semibold">
        Pilih toko
      </h2>
      <p className="mt-0.5 text-sm text-slate-500">Stok dikelola per toko. Pilih toko yang ingin Anda kelola.</p>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {stores.map((store) => (
          <li key={store.id}>
            <Link
              href={`/admin/inventory?storeId=${store.id}`}
              className="flex h-full items-center gap-3 rounded-lg border border-slate-200 p-4 hover:border-emerald-300 hover:bg-emerald-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
            >
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
                  store.isMain ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                }`}
              >
                <Store className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-slate-900">{store.name}</span>
                {(store.isMain || !store.isActive) && (
                  <span className="mt-1 flex flex-wrap gap-1.5">
                    {store.isMain && <MainStoreBadge />}
                    {!store.isActive && <StoreStatusBadge isActive={false} />}
                  </span>
                )}
              </span>
              <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
