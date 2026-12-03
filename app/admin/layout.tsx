import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/dal";
import { AdminFrame } from "@/components/admin/admin-frame";
import { AdminShellSkeleton } from "@/components/admin/admin-shell-skeleton";

export const metadata: Metadata = {
  title: { template: "%s | Nuvora Admin", default: "Dashboard | Nuvora Admin" },
};

/**
 * Semua halaman /admin/* melewati layout ini.
 * Sesi dibaca di dalam <Suspense> (wajib karena cacheComponents aktif).
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  // Bukan admin → redirect ke /login (belum login) atau halaman 403 (role USER).
  const user = await requireAdmin();
  return <AdminFrame user={user}>{children}</AdminFrame>;
}
