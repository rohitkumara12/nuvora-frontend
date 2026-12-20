import { Suspense, cache } from "react";
import type { Metadata } from "next";
import { z } from "zod";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { requireRole, serverFetch } from "@/lib/dal";
import { redirect } from "next/navigation";
import { buildHref, firstParam, pageParamSchema, type Paginated, type SearchParams } from "@/lib/pagination";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { SortableHeader, type SortOrder } from "@/components/admin/sortable-header";
import { StoreAdminDialog } from "@/components/admin/users/store-admin-dialog";
import { StoreStatusBadge } from "@/components/admin/stores/store-badges";
import type { StoreOption } from "@/types/store";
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
  store: { id: string; name: string; isActive: boolean } | null;
  /** Ada jika akun belum aktif dan masih punya undangan (aktif atau kedaluwarsa). */
  invitation: { expiresAt: string; expired: boolean } | null;
};

const PAGE_SIZE = 10;
const ROLES = ["USER", "STORE_ADMIN", "SUPER_ADMIN"] as const satisfies readonly Role[];
const STATUSES = ["verified", "unverified"] as const;
type Status = (typeof STATUSES)[number];
const STATUS_LABEL: Record<Status, string> = {
  verified: "Aktif",
  unverified: "Belum aktif",
};
/** Kolom yang bisa diurutkan; harus sama dengan USER_SORT_FIELDS di backend. */
const SORT_FIELDS = ["createdAt", "name", "email", "role"] as const;
type SortField = (typeof SORT_FIELDS)[number];
const DEFAULT_SORT = { sortBy: "createdAt", order: "desc" } as const satisfies { sortBy: SortField; order: SortOrder };

/** Filter dari URL. Nilai yang tidak valid diabaikan (bukan error), karena URL bisa diketik manual. */
const filterSchema = z.object({
  page: pageParamSchema,
  search: z.string().trim().max(100).optional().catch(undefined),
  role: z.enum(ROLES).optional().catch(undefined),
  status: z.enum(STATUSES).optional().catch(undefined),
  storeId: z.uuid().optional().catch(undefined),
  sortBy: z.enum(SORT_FIELDS).catch(DEFAULT_SORT.sortBy),
  order: z.enum(["asc", "desc"]).catch(DEFAULT_SORT.order),
});

function parseFilters(params: SearchParams) {
  return filterSchema.parse({
    page: firstParam(params.page),
    search: firstParam(params.search) || undefined,
    role: firstParam(params.role) || undefined,
    status: firstParam(params.status) || undefined,
    storeId: firstParam(params.storeId) || undefined,
    sortBy: firstParam(params.sortBy),
    order: firstParam(params.order),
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
  const stores = await getStores();
  const parsed = parseFilters(params);
  // ?storeId= toko yang sudah dihapus / tidak dikenal → diabaikan, supaya filter tidak "tak terlihat".
  const filters: Filters = {
    ...parsed,
    storeId: stores.some((s) => s.id === parsed.storeId) ? parsed.storeId : undefined,
  };

  const query = new URLSearchParams({ page: String(filters.page), limit: String(PAGE_SIZE) });
  if (filters.search) query.set("search", filters.search);
  if (filters.role) query.set("role", filters.role);
  if (filters.status) query.set("status", filters.status);
  if (filters.storeId) query.set("storeId", filters.storeId);
  query.set("sortBy", filters.sortBy);
  query.set("order", filters.order);

  const { items, meta } = await serverFetch<Paginated<UserRow>>(`/admin/users?${query}`);

  // ?page= melebihi jumlah halaman (mis. URL lama setelah data dihapus) → ke halaman terakhir.
  if (meta.total > 0 && meta.page > meta.totalPages) {
    redirect(buildHref("/admin/users", params, { page: meta.totalPages === 1 ? null : meta.totalPages }));
  }

  const sortProps = {
    sortBy: filters.sortBy,
    order: filters.order,
    defaultSort: DEFAULT_SORT,
    pathname: "/admin/users",
    searchParams: params,
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <UsersFilter filters={filters} stores={stores} />
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <SortableHeader label="Nama" field="name" {...sortProps} />
              <SortableHeader label="Email" field="email" {...sortProps} className="hidden md:table-cell" />
              <SortableHeader label="Role" field="role" {...sortProps} />
              <th className="px-4 py-3 font-medium">Toko</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <SortableHeader label="Terdaftar" field="createdAt" firstOrder="desc" {...sortProps} />
              <th className="px-4 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
                  {hasActiveFilter(filters) ? (
                    <>
                      Tidak ada pengguna yang cocok dengan filter.{" "}
                      <Link href={resetHref(filters)} className="font-medium text-emerald-700 hover:underline">
                        Hapus filter
                      </Link>
                    </>
                  ) : (
                    "Belum ada pengguna."
                  )}
                </td>
              </tr>
            )}
            {items.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium">{u.name ?? "-"}</p>
                  {/* Di layar kecil kolom Email disembunyikan, jadi email tampil di bawah nama. */}
                  <p className="text-xs text-slate-500 md:hidden">{u.email}</p>
                </td>
                <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{u.email}</td>
                <td className="px-4 py-3">{ROLE_LABEL[u.role]}</td>
                <td className="px-4 py-3">
                  {u.store ? (
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      {u.store.name}
                      {!u.store.isActive && <StoreStatusBadge isActive={false} />}
                    </span>
                  ) : (
                    "-"
                  )}
                </td>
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

type Filters = ReturnType<typeof parseFilters>;

function isDefaultSort(filters: Pick<Filters, "sortBy" | "order">) {
  return filters.sortBy === DEFAULT_SORT.sortBy && filters.order === DEFAULT_SORT.order;
}

function hasActiveFilter(filters: Filters) {
  return Boolean(filters.search || filters.role || filters.status || filters.storeId);
}

/** URL tanpa filter, tapi urutan yang sedang dipakai tetap dipertahankan. */
function resetHref(filters: Filters) {
  return isDefaultSort(filters) ? "/admin/users" : `/admin/users?sortBy=${filters.sortBy}&order=${filters.order}`;
}

/**
 * Form GET biasa: submit mengubah URL (?search=&role=&status=&storeId=) dan otomatis kembali
 * ke halaman 1, karena `page` tidak ikut dikirim. Tetap berfungsi tanpa JavaScript.
 * Mobile: pencarian satu baris penuh, filter 2 kolom. Desktop: semua dalam satu baris.
 */
function UsersFilter({ filters, stores }: { filters: Filters; stores: StoreOption[] }) {
  const { search, role, status, storeId } = filters;

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

  return (
    <form
      action="/admin/users"
      // key: isi ulang nilai input saat filter berubah lewat navigasi (mis. tombol Back).
      key={[search, role, status, storeId].map((v) => v ?? "").join("|")}
      className="grid grid-cols-2 gap-2 border-b border-slate-200 p-4 lg:flex lg:flex-wrap lg:items-center"
    >
      {/* Urutan ikut terkirim saat filter diterapkan (kecuali urutan default, supaya URL tetap bersih). */}
      {!isDefaultSort(filters) && (
        <>
          <input type="hidden" name="sortBy" value={filters.sortBy} />
          <input type="hidden" name="order" value={filters.order} />
        </>
      )}
      <div className="relative col-span-2 lg:min-w-56 lg:flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          name="search"
          defaultValue={search}
          maxLength={100}
          placeholder="Cari nama, email, atau toko"
          aria-label="Cari nama, email, atau toko"
          className={`${inputClass} pl-9`}
        />
      </div>
      <select name="role" defaultValue={role ?? ""} aria-label="Filter role" className={`${inputClass} lg:w-auto`}>
        <option value="">Semua role</option>
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {ROLE_LABEL[r]}
          </option>
        ))}
      </select>
      <select name="status" defaultValue={status ?? ""} aria-label="Filter status" className={`${inputClass} lg:w-auto`}>
        <option value="">Semua status</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABEL[s]}
          </option>
        ))}
      </select>
      <select
        name="storeId"
        defaultValue={storeId ?? ""}
        aria-label="Filter toko"
        className={`${inputClass} col-span-2 sm:col-span-1 lg:w-auto lg:max-w-56`}
      >
        <option value="">Semua toko</option>
        {stores.map((store) => (
          <option key={store.id} value={store.id}>
            {`${store.name}${store.isActive ? "" : " (nonaktif)"}`}
          </option>
        ))}
      </select>
      <div className="col-span-2 flex gap-2 sm:col-span-1">
        <button
          type="submit"
          className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 lg:flex-none"
        >
          Terapkan
        </button>
        {hasActiveFilter(filters) && (
          <Link
            href={resetHref(filters)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <X className="size-4" />
            Reset
          </Link>
        )}
      </div>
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
