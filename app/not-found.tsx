import Link from "next/link";
import type { Metadata } from "next";
import { SearchX } from "lucide-react";

export const metadata: Metadata = { title: "Halaman tidak ditemukan" };

/** URL yang tidak ada, atau halaman yang memanggil notFound(). */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center text-slate-900">
      <SearchX className="mb-4 size-12 text-slate-400" />
      <h1 className="text-2xl font-semibold">404 · Halaman tidak ditemukan</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        Halaman yang Anda cari tidak ada atau sudah dipindahkan.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-white">
          Ke beranda
        </Link>
        <Link href="/admin" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
          Ke dashboard
        </Link>
      </div>
    </div>
  );
}
