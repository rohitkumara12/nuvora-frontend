"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Trash2 } from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import type { AdminCategory } from "@/types/category";

type Props = { category: Pick<AdminCategory, "id" | "name" | "productCount"> };

/**
 * Konfirmasi hapus kategori. Kategori yang masih punya produk tidak bisa dihapus
 * (backend juga menolaknya), jadi dialog hanya menampilkan penjelasan.
 */
export function DeleteCategoryDialog({ category }: Props) {
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inUse = category.productCount > 0;

  function open() {
    setError(null);
    dialogRef.current?.showModal();
  }

  function close() {
    if (!deleting) dialogRef.current?.close();
  }

  async function confirmDelete() {
    setDeleting(true);
    setError(null);
    try {
      await api.delete(`/admin/categories/${category.id}`);
      dialogRef.current?.close();
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err, "Gagal menghapus kategori"));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
        aria-label={`Hapus kategori ${category.name}`}
      >
        <Trash2 className="size-3.5" />
        Hapus
      </button>

      <dialog
        ref={dialogRef}
        onClick={(e) => e.target === dialogRef.current && close()}
        // Esc tidak menutup dialog selagi proses hapus berjalan.
        onCancel={(e) => deleting && e.preventDefault()}
        role="alertdialog"
        aria-labelledby={`${uid}-title`}
        aria-describedby={`${uid}-desc`}
        className="m-auto w-full max-w-sm rounded-2xl bg-white p-0 text-left text-slate-900 shadow-xl backdrop:bg-slate-900/40"
      >
        <div className="p-6">
          <span
            className={`mb-3 flex size-11 items-center justify-center rounded-full ${
              inUse ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-600"
            }`}
          >
            <AlertTriangle className="size-5" />
          </span>

          <h2 id={`${uid}-title`} className="text-lg font-semibold">
            {inUse ? "Kategori tidak bisa dihapus" : "Hapus kategori?"}
          </h2>
          <p id={`${uid}-desc`} className="mt-1 text-sm text-slate-600">
            {inUse ? (
              <>
                Kategori <span className="font-medium text-slate-900">{category.name}</span> masih dipakai oleh{" "}
                {category.productCount.toLocaleString("id-ID")} produk. Pindahkan atau hapus produknya terlebih dahulu.
              </>
            ) : (
              <>
                Kategori <span className="font-medium text-slate-900">{category.name}</span> akan dihapus dan tidak
                tampil lagi di daftar.
              </>
            )}
          </p>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={close}
              disabled={deleting}
              autoFocus
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-60"
            >
              {inUse ? "Tutup" : "Batal"}
            </button>
            {!inUse && (
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Menghapus..." : "Ya, hapus"}
              </button>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
