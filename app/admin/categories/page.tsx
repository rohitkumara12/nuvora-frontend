import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Eye, Search, Tags, X } from "lucide-react";
import { requireAdmin, serverFetch } from "@/lib/dal";
import { buildHref, firstParam, pageParamSchema, type Paginated, type SearchParams } from "@/lib/pagination";
import { formatDateTime } from "@/lib/format";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { CategoryFormDialog } from "@/components/admin/categories/category-form-dialog";
import { DeleteCategoryDialog } from "@/components/admin/categories/delete-category-dialog";
import type { AdminCategory } from "@/types/category";

export const metadata: Metadata = { title: "Kategori" };

const PAGE_SIZE = 10;

/** Filter dari URL. Nilai yang tidak valid diabaikan (bukan error), karena URL bisa diketik manual. */
const filterSchema = z.object({
  page: pageParamSchema,
  search: z.string().trim().max(100).optional().catch(undefined),
});

function parseFilters(params: SearchParams) {
  return filterSchema.parse({
    page: firstParam(params.page),
    search: firstParam(params.search) || undefined,
  });
}

export default function CategoriesPage({ searchParams }: PageProps<"/admin/categories">) {
  return (
    <>
      <Suspense fallback={<PageHeader title="Kategori" />}>
        <Header />
      </Suspense>
      <Suspense fallback={<ListSkeleton />}>
        <CategoryList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Header() {
  const user = await requireAdmin();
  const canEdit = user.role === "SUPER_ADMIN";
  return (
    <PageHeader
      title="Kategori"
      description={canEdit ? "Kelola kategori produk." : "Daftar kategori produk (read-only)."}
      actions={canEdit ? <CategoryFormDialog mode="create" /> : undefined}
    />
  );
}

async function CategoryList({ searchParams }: { searchParams: Promise<SearchParams> }) {
  // Semua admin boleh melihat; tombol tambah/edit/hapus hanya untuk Super Admin.
  // Backend tetap menolak POST/PATCH/DELETE dari Store Admin (403).
  const user = await requireAdmin();
  const canEdit = user.role === "SUPER_ADMIN";

  const params = await searchParams;
  const filters = parseFilters(params);

  const query = new URLSearchParams({ page: String(filters.page), limit: String(PAGE_SIZE) });
  if (filters.search) query.set("search", filters.search);

  const { items, meta } = await serverFetch<Paginated<AdminCategory>>(`/admin/categories?${query}`);

  // ?page= melebihi jumlah halaman (mis. setelah menghapus data terakhir di halaman ini) → ke halaman terakhir.
  if (meta.total > 0 && meta.page > meta.totalPages) {
    redirect(buildHref("/admin/categories", params, { page: meta.totalPages === 1 ? null : meta.totalPages }));
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {!canEdit && (
        <p className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
          <Eye className="size-3.5 shrink-0" />
          Anda hanya dapat melihat kategori. Perubahan kategori dilakukan oleh Super Admin.
        </p>
      )}

      <CategoriesFilter search={filters.search} />

      {items.length === 0 ? (
        <EmptyState hasFilter={Boolean(filters.search)} canEdit={canEdit} />
      ) : (
        <>
          {/* Mobile: kartu */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {items.map((c) => (
              <li key={c.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-slate-500">/{c.slug}</p>
                  </div>
                  <ProductCountBadge count={c.productCount} />
                </div>
                {c.description && <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{c.description}</p>}
                {canEdit && (
                  <div className="mt-3 flex gap-2">
                    <CategoryFormDialog mode="edit" category={c} />
                    <DeleteCategoryDialog category={c} />
                  </div>
                )}
              </li>
            ))}
          </ul>

          {/* Tablet & desktop: tabel */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Nama</th>
                  <th className="px-4 py-3 font-medium">Deskripsi</th>
                  <th className="px-4 py-3 text-right font-medium">Produk</th>
                  <th className="hidden px-4 py-3 font-medium lg:table-cell">Diperbarui</th>
                  {canEdit && <th className="px-4 py-3 text-right font-medium">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-slate-500">/{c.slug}</p>
                    </td>
                    <td className="max-w-xs px-4 py-3 text-slate-600">
                      {c.description ? <p className="line-clamp-2">{c.description}</p> : <span className="text-slate-400">-</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ProductCountBadge count={c.productCount} />
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-slate-500 lg:table-cell">
                      {formatDateTime(c.updatedAt)}
                    </td>
                    {canEdit && (
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <CategoryFormDialog mode="edit" category={c} />
                          <DeleteCategoryDialog category={c} />
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Pagination meta={meta} pathname="/admin/categories" searchParams={params} itemLabel="kategori" />
    </div>
  );
}

function ProductCountBadge({ count }: { count: number }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${
        count > 0 ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
      }`}
    >
      {count.toLocaleString("id-ID")} produk
    </span>
  );
}

/** Form GET biasa: submit mengubah URL (?search=) dan otomatis kembali ke halaman 1. */
function CategoriesFilter({ search }: { search?: string }) {
  const inputClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

  return (
    <form
      action="/admin/categories"
      key={search ?? ""}
      className="flex flex-col gap-2 border-b border-slate-200 p-4 sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          name="search"
          defaultValue={search}
          maxLength={100}
          placeholder="Cari nama kategori"
          aria-label="Cari nama kategori"
          className={`${inputClass} w-full pl-9`}
        />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 sm:flex-none"
        >
          Cari
        </button>
        {search && (
          <Link
            href="/admin/categories"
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

function EmptyState({ hasFilter, canEdit }: { hasFilter: boolean; canEdit: boolean }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <Tags className="mb-3 size-8 text-slate-400" />
      <p className="text-sm text-slate-500">
        {hasFilter
          ? "Tidak ada kategori yang cocok dengan pencarian."
          : canEdit
            ? "Belum ada kategori. Klik \"Tambah Kategori\" untuk membuat yang pertama."
            : "Belum ada kategori."}
      </p>
      {hasFilter && (
        <Link href="/admin/categories" className="mt-3 text-sm font-medium text-emerald-700 hover:underline">
          Hapus pencarian
        </Link>
      )}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="h-[72px] border-b border-slate-200 p-4">
        <div className="h-full animate-pulse rounded-lg bg-slate-100" />
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-4">
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 animate-pulse rounded bg-slate-100" />
              <div className="h-3 w-1/4 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
