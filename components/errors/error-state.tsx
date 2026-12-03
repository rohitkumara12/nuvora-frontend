"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

type ErrorStateProps = {
  error: unknown;
  retry: () => void;
  /** Link "kembali" di samping tombol coba lagi. */
  homeHref?: string;
  homeLabel?: string;
  className?: string;
};

/**
 * Tampilan error yang dipakai error.tsx. Detail teknis tidak ditampilkan ke user;
 * di production pesan error dari server memang disembunyikan oleh Next.js,
 * jadi yang ditampilkan hanya kode `digest` untuk dicocokkan dengan log server.
 */
export function ErrorState({ error, retry, homeHref = "/", homeLabel = "Ke beranda", className = "" }: ErrorStateProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <div role="alert" className={`flex flex-col items-center justify-center px-6 py-16 text-center ${className}`}>
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-red-100 text-red-600">
        <AlertTriangle className="size-6" />
      </span>
      <h1 className="text-xl font-semibold">Terjadi kesalahan</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        Halaman ini gagal dimuat. Periksa koneksi Anda atau coba lagi beberapa saat lagi.
      </p>
      {digest && <p className="mt-2 font-mono text-xs text-slate-400">Kode: {digest}</p>}
      <div className="mt-6 flex gap-3">
        <Link href={homeHref} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-white">
          {homeLabel}
        </Link>
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <RotateCcw className="size-4" />
          Coba lagi
        </button>
      </div>
    </div>
  );
}
