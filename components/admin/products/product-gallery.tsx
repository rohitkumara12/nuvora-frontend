"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Star } from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import { ProductThumb } from "./product-thumb";

type GalleryProps = {
  name: string;
  /** Urut sortOrder: foto pertama = foto utama. */
  images: { id: number; url: string }[];
  /** Diisi untuk Super Admin: menampilkan tombol "Jadikan utama". */
  productId?: string;
};

/** Foto utama + thumbnail yang bisa dipilih. Di mobile thumbnail bisa di-scroll ke samping. */
export function ProductGallery({ name, images, productId }: GalleryProps) {
  const router = useRouter();
  const [activeId, setActiveId] = useState(images[0]?.id);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [refreshing, startTransition] = useTransition();

  const active = images.find((img) => img.id === activeId) ?? images[0];
  const primaryId = images[0]?.id;
  const busy = saving || refreshing;

  async function setPrimary() {
    if (!productId || !active) return;
    setError(null);
    setSaving(true);
    try {
      await api.patch(`/admin/products/${productId}/images/${active.id}/primary`);
      startTransition(() => router.refresh()); // muat ulang urutan foto dari server
    } catch (err) {
      setError(getErrorMessage(err, "Gagal mengubah foto utama"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <ProductThumb url={active?.url ?? null} name={name} className="aspect-square w-full rounded-xl" />
        {active && active.id === primaryId && images.length > 1 && (
          <span className="absolute left-2 top-2 rounded-md bg-emerald-600 px-2 py-0.5 text-xs font-medium text-white">
            Foto utama
          </span>
        )}
      </div>

      {images.length > 1 && (
        <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="Foto produk">
          {images.map((img, i) => (
            <li key={img.id} className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveId(img.id);
                  setError(null);
                }}
                aria-label={`Foto ${i + 1}${img.id === primaryId ? " (utama)" : ""}`}
                aria-pressed={img.id === active?.id}
                className={`block rounded-lg ring-2 ring-offset-1 transition ${
                  img.id === active?.id ? "ring-emerald-500" : "ring-transparent hover:ring-slate-300"
                }`}
              >
                <ProductThumb url={img.url} name={`${name} ${i + 1}`} className="size-16" />
              </button>
              {img.id === primaryId && (
                <Star className="pointer-events-none absolute right-1 top-1 size-3.5 fill-amber-400 text-amber-500" aria-hidden />
              )}
            </li>
          ))}
        </ul>
      )}

      {productId && active && active.id !== primaryId && (
        <button
          type="button"
          onClick={setPrimary}
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Star className="size-4" />}
          {busy ? "Menyimpan..." : "Jadikan foto utama"}
        </button>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
