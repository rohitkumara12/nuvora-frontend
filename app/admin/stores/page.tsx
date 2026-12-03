import { Suspense } from "react";
import type { Metadata } from "next";
import { requireRole } from "@/lib/dal";
import { PageHeader } from "@/components/admin/page-header";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Toko" };

export default function StoresPage() {
  return (
    <>
      <PageHeader title="Toko" description="Kelola data toko/gudang beserta store admin-nya." />
      <Suspense fallback={null}>
        <SuperAdminOnly />
      </Suspense>
    </>
  );
}

async function SuperAdminOnly() {
  await requireRole(["SUPER_ADMIN"]);
  return <ComingSoon note="Khusus Super Admin." />;
}
