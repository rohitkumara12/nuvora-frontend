import Link from "next/link";
import { ShieldAlert } from "lucide-react";

/** Dirender saat forbidden() dipanggil (user login tapi role-nya tidak cukup). */
export default function Forbidden() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center text-slate-900">
      <ShieldAlert className="mb-4 size-12 text-red-500" />
      <h1 className="text-2xl font-semibold">403 · Akses ditolak</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        Akun Anda tidak memiliki izin untuk membuka halaman ini.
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
