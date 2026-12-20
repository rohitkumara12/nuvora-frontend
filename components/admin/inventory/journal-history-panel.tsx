"use client";

import { createContext, use, useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, History, X } from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import type { Paginated } from "@/lib/pagination";
import type { StockJournal } from "@/types/inventory";
import { JournalItem } from "./journal-item";

type HistoryProduct = { id: string; name: string };

type HistoryContextValue = {
  storeId: string;
  storeName: string;
  product: HistoryProduct | null;
  open: (product: HistoryProduct) => void;
  close: () => void;
};

const HistoryContext = createContext<HistoryContextValue | null>(null);

const PAGE_SIZE = 10;
const PANEL_ID = "stock-history-panel";

function useHistoryPanel() {
  const ctx = use(HistoryContext);
  if (!ctx) throw new Error("JournalHistoryButton harus berada di dalam JournalHistoryProvider");
  return ctx;
}

/**
 * Membungkus tabel inventori satu toko dan merender panel riwayat (satu untuk seluruh tabel).
 * Beri `key={storeId}` supaya panel tertutup saat toko diganti.
 * Saat panel terbuka di layar ≥ 1440px, konten diberi ruang kanan agar kolom aksi tidak tertutup.
 */
export function JournalHistoryProvider({
  storeId,
  storeName,
  children,
}: {
  storeId: string;
  storeName: string;
  children: ReactNode;
}) {
  const [product, setProduct] = useState<HistoryProduct | null>(null);
  const close = useCallback(() => setProduct(null), []);
  const value: HistoryContextValue = { storeId, storeName, product, open: setProduct, close };

  return (
    <HistoryContext value={value}>
      {/* Ruang kanan hanya di layar lebar; di bawah itu tabel terlalu sempit, jadi panel menumpuk di atasnya. */}
      <div className={product ? "min-[1440px]:pr-[27rem]" : undefined}>{children}</div>
      {product && <JournalHistoryPanel key={product.id} product={product} />}
    </HistoryContext>
  );
}

/** Tombol "Riwayat" per baris. Membuka panel, atau mengganti produk bila panel sudah terbuka. */
export function JournalHistoryButton({ product }: { product: HistoryProduct }) {
  const { product: active, open } = useHistoryPanel();
  const isActive = active?.id === product.id;

  return (
    <button
      type="button"
      onClick={() => open(product)}
      aria-pressed={isActive}
      aria-controls={isActive ? PANEL_ID : undefined}
      aria-label={`Riwayat stok ${product.name}`}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium ${
        isActive
          ? "border-emerald-500 bg-emerald-50 text-emerald-700"
          : "border-slate-300 text-slate-700 hover:bg-slate-100"
      }`}
    >
      <History className="size-3.5" />
      Riwayat
    </button>
  );
}

/**
 * Panel riwayat jurnal stok. Non-modal: tabel dan dialog Ubah stok tetap bisa dipakai,
 * dan isi panel ikut diperbarui setelah stok diubah (queryKey sama dengan invalidasi di dialog).
 * Desktop: laci kanan di bawah topbar. Mobile: layar penuh.
 */
function JournalHistoryPanel({ product }: { product: HistoryProduct }) {
  const { storeId, storeName, close } = useHistoryPanel();
  const uid = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [page, setPage] = useState(1);

  const { data, isPending, isError, error, isFetching, refetch } = useQuery({
    queryKey: ["stock-journals", storeId, product.id, page],
    queryFn: async () => {
      const res = await api.get<Paginated<StockJournal>>("/admin/inventory/journals", {
        params: { storeId, productId: product.id, page, limit: PAGE_SIZE },
      });
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

  // Fokus ke judul saat panel dibuka / berganti produk (panel di-key per produk).
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  // Esc menutup panel, kecuali sedang ada dialog terbuka (Esc milik dialog itu).
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) close();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [close]);

  // Mobile: panel layar penuh, halaman di belakang jangan ikut bergulir.
  useEffect(() => {
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const meta = data?.meta;
  const navButton =
    "inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent";

  return (
    <aside
      id={PANEL_ID}
      aria-labelledby={`${uid}-title`}
      className="fixed inset-0 z-40 flex flex-col bg-white text-slate-900 lg:inset-auto lg:bottom-0 lg:right-0 lg:top-16 lg:z-20 lg:w-[26rem] lg:border-l lg:border-slate-200 lg:shadow-xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5">
        <div className="min-w-0">
          <h2 id={`${uid}-title`} ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
            Riwayat stok
          </h2>
          <p className="mt-0.5 break-words text-sm text-slate-500">
            {product.name} · {storeName}
          </p>
        </div>
        <button
          type="button"
          onClick={close}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
          aria-label="Tutup riwayat"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5" aria-busy={isFetching}>
        {isPending ? (
          <ul className="divide-y divide-slate-100" aria-label="Memuat riwayat">
            {Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="flex gap-3 py-3">
                <div className="size-8 animate-pulse rounded-full bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                </div>
              </li>
            ))}
          </ul>
        ) : isError ? (
          <div className="flex flex-col items-center py-10 text-center">
            <p role="alert" className="text-sm text-red-700">
              {getErrorMessage(error, "Gagal memuat riwayat stok")}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
            >
              Coba lagi
            </button>
          </div>
        ) : data.items.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">Belum ada perubahan stok.</p>
        ) : (
          <ol className={`divide-y divide-slate-100 transition-opacity ${isFetching ? "opacity-60" : ""}`}>
            {data.items.map((journal) => (
              <JournalItem key={journal.id} journal={journal} />
            ))}
          </ol>
        )}
      </div>

      {meta && meta.totalPages > 1 && (
        <nav
          aria-label="Halaman riwayat"
          className="flex items-center justify-between gap-2 border-t border-slate-200 px-5 py-3"
        >
          <button type="button" onClick={() => setPage((p) => p - 1)} disabled={!meta.hasPrev || isFetching} className={navButton}>
            <ChevronLeft className="size-4" />
            Sebelumnya
          </button>
          <span className="text-xs tabular-nums text-slate-500">
            Halaman {meta.page} dari {meta.totalPages}
          </span>
          <button type="button" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNext || isFetching} className={navButton}>
            Berikutnya
            <ChevronRight className="size-4" />
          </button>
        </nav>
      )}
    </aside>
  );
}
