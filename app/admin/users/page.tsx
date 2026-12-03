import { Suspense, cache } from "react";
import type { Metadata } from "next";
import { z } from "zod";
import { Search } from "lucide-react";
import { requireRole, serverFetch } from "@/lib/dal";
import { redirect } from "next/navigation";
import { buildHref, firstParam, pageParamSchema, type Paginated, type SearchParams } from "@/lib/pagination";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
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

const PAGE_SIZE = 10;
const ROLES = ["USER", "STORE_ADMIN", "SUPER_ADMIN"] as const satisfies readonly Role[];

/** Filter dari URL. Nilai yang tidak valid diabaikan (bukan error), karena URL bisa diketik manual. */
const filterSchema = z.object({
  page: pageParamSchema,
  search: z.string().trim().max(100).optional().catch(undefined),
  role: z.enum(ROLES).optional().catch(undefined),
});

function parseFilters(params: SearchParams) {
  return filterSchema.parse({
    page: firstParam(params.page),
    search: firstParam(params.search) || undefined,
    role: firstParam(params.role) || undefined,
  });
}

// Dipakai tombol "Tambah Admin" dan tombol Edit; cache() agar backend hanya dipanggil sekali.
// Pilihan toko di form butuh semua toko, jadi diambil dengan limit maksimal backend (100).
const getStores = cache(async () => {
  const { items } = await serverFetch<Paginated<StoreOption>>("/admin/stores?limit=100");
  return items;
});

export default function UsersPage({ searchParams }: PageProps<"/admin/users">) {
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
        <UsersTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CreateAdminButton() {
  await requireRole(["SUPER_ADMIN"]);
  return <StoreAdminDialog mode="create" stores={await getStores()} />;
}

async function UsersTable({ searchParams }: { searchParams: Promise<SearchParams> }) {
  // Halaman khusus Super Admin. Store admin yang membuka URL ini langsung mendapat 403.
  await requireRole(["SUPER_ADMIN"]);
  const params = await searchParams;
  const filters = parseFilters(params);

  const query = new URLSearchParams({ page: String(filters.page), limit: String(PAGE_SIZE) });
  if (filters.search) query.set("search", filters.search);
  if (filters.role) query.set("role", filters.role);

  const [{ items, meta }, stores] = await Promise.all([
    serverFetch<Paginated<UserRow>>(`/admin/users?${query}`),
    getStores(),
  ]);

  // ?page= melebihi jumlah halaman (mis. URL lama setelah data dihapus) → ke halaman terakhir.
  if (meta.total > 0 && meta.page > meta.totalPages) {
    redirect(buildHref("/admin/users", params, { page: meta.totalPages === 1 ? null : meta.totalPages }));
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <UsersFilter search={filters.search} role={filters.role} />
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
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                  {filters.search || filters.role
                    ? "Tidak ada pengguna yang cocok dengan filter."
                    : "Belum ada pengguna."}
                </td>
              </tr>
            )}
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
      <Pagination meta={meta} pathname="/admin/users" searchParams={params} itemLabel="pengguna" />
    </div>
  );
}

/**
 * Form GET biasa: submit mengubah URL (?search=&role=) dan otomatis kembali ke halaman 1,
 * karena `page` tidak ikut dikirim. Tetap berfungsi tanpa JavaScript.
 */
function UsersFilter({ search, role }: { search?: string; role?: Role }) {
  const inputClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

  return (
    <form
      action="/admin/users"
      // key: isi ulang nilai input saat filter berubah lewat navigasi (mis. tombol Back).
      key={`${search ?? ""}|${role ?? ""}`}
      className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-4"
    >
      <div className="relative min-w-56 flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          name="search"
          defaultValue={search}
          maxLength={100}
          placeholder="Cari nama atau email"
          aria-label="Cari nama atau email"
          className={`${inputClass} w-full pl-9`}
        />
      </div>
      <select name="role" defaultValue={role ?? ""} aria-label="Filter role" className={inputClass}>
        <option value="">Semua role</option>
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {ROLE_LABEL[r]}
          </option>
        ))}
      </select>
      <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
        Terapkan
      </button>
    </form>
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
