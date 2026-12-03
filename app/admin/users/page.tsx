import { Suspense, cache } from "react";
import type { Metadata } from "next";
import { requireRole, serverFetch } from "@/lib/dal";
import { PageHeader } from "@/components/admin/page-header";
import { StoreAdminDialog, type StoreOption } from "@/components/admin/users/store-admin-dialog";
import { ResendInvitationButton } from "@/components/admin/users/resend-invitation-button";
import { ROLE_LABEL, type Role } from "@/types/user";

export const metadata: Metadata = { title: "Pengguna" };

type UserRow = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  isVerified: boolean;
  createdAt: string;
  store: { id: string; name: string } | null;
  /** Ada jika akun belum aktif dan masih punya undangan (aktif atau kedaluwarsa). */
  invitation: { expiresAt: string; expired: boolean } | null;
};

type UsersResponse = {
  items: UserRow[];
  meta: { page: number; limit: number; total: number };
};

// Dipakai tombol "Tambah Admin" dan tombol Edit; cache() agar backend hanya dipanggil sekali.
const getStores = cache(async () => {
  const { data } = await serverFetch<{ data: StoreOption[] }>("/admin/stores");
  return data;
});

export default function UsersPage() {
  return (
    <>
      <PageHeader
        title="Pengguna"
        description="Semua user terdaftar. Kelola akun store admin dari halaman ini."
        actions={
          <Suspense fallback={null}>
            <CreateAdminButton />
          </Suspense>
        }
      />
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-slate-200" />}>
        <UsersTable />
      </Suspense>
    </>
  );
}

async function CreateAdminButton() {
  await requireRole(["SUPER_ADMIN"]);
  return <StoreAdminDialog mode="create" stores={await getStores()} />;
}

async function UsersTable() {
  // Halaman khusus Super Admin. Store admin yang membuka URL ini langsung mendapat 403.
  await requireRole(["SUPER_ADMIN"]);
  const [{ items, meta }, stores] = await Promise.all([
    serverFetch<UsersResponse>("/admin/users?limit=20"),
    getStores(),
  ]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Nama</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Toko</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Terdaftar</th>
              <th className="px-4 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium">{u.name ?? "-"}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className="px-4 py-3">{ROLE_LABEL[u.role]}</td>
                <td className="px-4 py-3">{u.store?.name ?? "-"}</td>
                <td className="px-4 py-3">
                  <StatusBadge user={u} />
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {new Date(u.createdAt).toLocaleDateString("id-ID", { dateStyle: "medium" })}
                </td>
                <td className="px-4 py-3 text-right">
                  {/* Hanya akun store admin yang bisa diubah dari menu ini */}
                  {u.role === "STORE_ADMIN" && (
                    <div className="flex items-start justify-end gap-2">
                      {!u.isVerified && <ResendInvitationButton userId={u.id} email={u.email} />}
                      <StoreAdminDialog mode="edit" stores={stores} admin={u} />
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
        Menampilkan {items.length} dari {meta.total} pengguna
      </p>
    </div>
  );
}

function StatusBadge({ user }: { user: UserRow }) {
  const badge = "rounded-full px-2 py-0.5 text-xs font-medium";
  if (user.isVerified) return <span className={`${badge} bg-emerald-100 text-emerald-700`}>Aktif</span>;

  const invitation = user.invitation;
  if (!invitation) return <span className={`${badge} bg-amber-100 text-amber-700`}>Belum verifikasi</span>;
  if (invitation.expired) return <span className={`${badge} bg-red-100 text-red-700`}>Undangan kedaluwarsa</span>;

  return (
    <div>
      <span className={`${badge} bg-amber-100 text-amber-700`}>Menunggu aktivasi</span>
      <p className="mt-1 text-xs text-slate-500">
        Link berlaku s/d{" "}
        {new Date(invitation.expiresAt).toLocaleString("id-ID", {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: "Asia/Jakarta",
        })}
      </p>
    </div>
  );
}
