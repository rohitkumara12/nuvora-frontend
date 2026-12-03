"use client"; // Error boundary wajib Client Component

import "./globals.css";
import { ErrorState } from "@/components/errors/error-state";

/** Error di root layout. Menggantikan seluruh dokumen, jadi wajib punya <html> & <body> sendiri. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="id">
      <body>
        <title>Terjadi kesalahan | Nuvora</title>
        <ErrorState error={error} retry={retry} className="min-h-screen bg-slate-50 text-slate-900" />
      </body>
    </html>
  );
}
