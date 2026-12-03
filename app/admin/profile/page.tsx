import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/dal";
import { ROLE_LABEL } from "@/types/user";
import { PageHeader } from "@/components/admin/page-header";
import { AvatarUpload } from "@/components/admin/profile/avatar-upload";

export const metadata: Metadata = { title: "Profil" };

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Profil" description="Kelola foto dan informasi akun Anda." />
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-slate-200" />}>
        <ProfileCard />
      </Suspense>
    </>
  );
}

async function ProfileCard() {
  const user = await requireAdmin();

  const rows: [string, string][] = [
    ["Nama", user.name ?? "-"],
    ["Email", user.email],
    ["Role", ROLE_LABEL[user.role]],
    ["Toko", user.role === "SUPER_ADMIN" ? "Semua toko" : (user.store?.name ?? "Belum ditugaskan")],
  ];

  return (
    <div className="max-w-2xl space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 font-semibold">Foto profil</h2>
        <AvatarUpload user={user} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 font-semibold">Informasi akun</h2>
        <dl className="divide-y divide-slate-100 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="grid grid-cols-3 gap-4 py-2.5">
              <dt className="text-slate-500">{label}</dt>
              <dd className="col-span-2 font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
