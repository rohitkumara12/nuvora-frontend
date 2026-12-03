"use client"; // Error boundary wajib Client Component

import { ErrorState } from "@/components/errors/error-state";

/** Error tak terduga di halaman mana pun (di luar /admin yang punya error.tsx sendiri). */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorState error={error} retry={retry} className="min-h-screen bg-slate-50 text-slate-900" />;
}
