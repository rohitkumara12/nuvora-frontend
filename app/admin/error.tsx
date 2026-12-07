"use client"; // Error boundary wajib Client Component

import { ErrorState } from "@/components/errors/error-state";

/**
 * Error di halaman admin (mis. backend mati / 500). Dirender di dalam layout admin,
 * jadi sidebar & topbar tetap tampil dan user bisa pindah ke menu lain.
 */
export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <ErrorState
      error={error}
      retry={retry}
      homeHref="/admin"
      homeLabel="Ke dashboard"
      className="rounded-xl border border-slate-200 bg-white"
    />
  );
}
