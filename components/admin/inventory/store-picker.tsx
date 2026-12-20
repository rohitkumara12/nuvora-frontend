"use client";

import { useId, useTransition } from "react";
import { useRouter } from "next/navigation";
import { buildHref, type SearchParams } from "@/lib/pagination";
import type { InventoryStore } from "@/types/inventory";

type Props = {
  stores: InventoryStore[];
  value: string;
  /** Query saat ini (dari server), supaya pencarian & filter stok tetap terbawa saat ganti toko. */
  params: SearchParams;
};

function storeLabel(store: InventoryStore) {
  const tags = [store.isMain && "utama", !store.isActive && "nonaktif"].filter(Boolean);
  return tags.length > 0 ? `${store.name} (${tags.join(", ")})` : store.name;
}

/** Pemilih toko untuk Super Admin. Mengganti toko langsung memuat ulang daftar (kembali ke halaman 1). */
export function StorePicker({ stores, value, params }: Props) {
  const uid = useId();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={uid} className="shrink-0 text-sm font-medium text-slate-600">
        Toko
      </label>
      <select
        id={uid}
        value={value}
        disabled={isPending}
        onChange={(e) => {
          const href = buildHref("/admin/inventory", params, { storeId: e.target.value, page: null });
          startTransition(() => router.push(href));
        }}
        className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60 sm:w-72 sm:flex-none"
      >
        {stores.map((store) => (
          <option key={store.id} value={store.id}>
            {storeLabel(store)}
          </option>
        ))}
      </select>
    </div>
  );
}
