import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Ticket } from "lucide-react";
import Navbar from "@/src/components/feature1-sprint1/homepage/Navbar";
import Footer from "@/src/components/feature1-sprint1/homepage/Footer";
import { Pagination } from "@/components/admin/pagination";
import { MyVoucherCard } from "@/components/vouchers/my-voucher-card";
import { MyVoucherFilter } from "@/components/vouchers/my-voucher-filter";
import { ReferralCard } from "@/components/vouchers/referral-card";
import { requireUser, serverFetch } from "@/lib/dal";
import {
  MY_VOUCHERS_PATH,
  MY_VOUCHER_TABS,
  parseMyVoucherFilters,
  toMyVouchersQuery,
  type MyVoucherFilters,
} from "@/lib/my-vouchers";
import { buildHref, type Paginated, type SearchParams } from "@/lib/pagination";
import type { MyVoucher } from "@/types/voucher";

export const metadata: Metadata = { title: "Voucher Saya | Nuvora" };

export default function MyVouchersPage({ searchParams }: PageProps<"/vouchers">) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#EFF9EF] text-slate-900">
      <Navbar />
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-4 px-4 pb-16 pt-6 lg:px-12">
        <h1 className="text-xl font-bold leading-tight text-[#003C21] sm:text-2xl lg:text-[32px]">Voucher Saya</h1>
        <Suspense fallback={<MyVouchersSkeleton />}>
          <MyVouchers searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

async function MyVouchers({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireUser(MY_VOUCHERS_PATH);
  const params = await searchParams;
  const filters = parseMyVoucherFilters(params);
  const { items, meta } = await serverFetch<Paginated<MyVoucher>>(`/vouchers?${toMyVouchersQuery(filters)}`);

  // ?page= melebihi jumlah halaman (mis. URL lama) → ke halaman terakhir.
  if (meta.total > 0 && meta.page > meta.totalPages) {
    redirect(buildHref(MY_VOUCHERS_PATH, params, { page: meta.totalPages === 1 ? null : meta.totalPages }));
  }

  return (
    <>
      <ReferralCard code={user.referralCode} />
      <MyVoucherFilter filters={filters} params={params} />
      {items.length === 0 ? (
        <EmptyState filters={filters} params={params} />
      ) : (
        <>
          <ul className="grid gap-4 md:grid-cols-2">
            {items.map((voucher) => (
              <MyVoucherCard key={voucher.id} voucher={voucher} />
            ))}
          </ul>
          <div className="rounded-xl bg-white">
            <Pagination meta={meta} pathname={MY_VOUCHERS_PATH} searchParams={params} itemLabel="voucher" />
          </div>
        </>
      )}
    </>
  );
}

function EmptyState({ filters, params }: { filters: MyVoucherFilters; params: SearchParams }) {
  const tab = MY_VOUCHER_TABS.find(({ value }) => value === filters.status);
  return (
    <div className="flex flex-col items-center rounded-xl bg-white px-6 py-12 text-center">
      <Ticket className="mb-3 size-8 text-slate-500" aria-hidden />
      <p className="text-sm text-[#647067]">
        {filters.scope ? "Tidak ada voucher yang cocok dengan jenis ini." : tab?.empty}
      </p>
      {filters.scope ? (
        <Link
          href={buildHref(MY_VOUCHERS_PATH, params, { scope: null, page: null })}
          className="mt-3 text-sm font-semibold text-[#003C21] hover:underline"
        >
          Tampilkan semua jenis
        </Link>
      ) : (
        <Link href="/products" className="mt-3 text-sm font-semibold text-[#003C21] hover:underline">
          Lihat produk
        </Link>
      )}
    </div>
  );
}

function MyVouchersSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden>
      <div className="h-28 animate-pulse rounded-xl bg-white" />
      <div className="h-11 animate-pulse rounded-xl bg-white" />
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-40 animate-pulse rounded-xl bg-white" />
        ))}
      </div>
    </div>
  );
}
