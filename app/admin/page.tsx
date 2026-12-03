import { Suspense } from "react";
import { ClipboardList, Clock, Package, Store, Truck, Users, type LucideIcon } from "lucide-react";
import { requireAdmin, serverFetch } from "@/lib/dal";
import { PageHeader } from "@/components/admin/page-header";

type Overview = {
  totalOrders: number;
  waitingConfirmation: number;
  processing: number;
  productCount: number;
  userCount: number | null; // null untuk store admin
  storeCount: number | null; // null untuk store admin
};

export default function AdminDashboardPage() {
  return (
    <>
      <Suspense fallback={<PageHeader title="Dashboard" />}>
        <Greeting />
      </Suspense>
      <Suspense fallback={<StatsSkeleton />}>
        <Stats />
      </Suspense>
    </>
  );
}

async function Greeting() {
  const user = await requireAdmin();
  const scope =
    user.role === "SUPER_ADMIN" ? "Ringkasan seluruh toko" : `Ringkasan toko ${user.store?.name ?? "-"}`;
  return <PageHeader title={`Halo, ${user.name ?? "Admin"} 👋`} description={scope} />;
}

async function Stats() {
  // Layout dan page dirender paralel, jadi setiap komponen yang mengambil data
  // memeriksa sesinya sendiri (hasilnya di-cache, tidak memanggil backend dua kali).
  await requireAdmin();
  const { data } = await serverFetch<{ data: Overview }>("/admin/overview");

  const cards: { label: string; value: number; icon: LucideIcon }[] = [
    { label: "Total pesanan", value: data.totalOrders, icon: ClipboardList },
    { label: "Menunggu konfirmasi", value: data.waitingConfirmation, icon: Clock },
    { label: "Diproses", value: data.processing, icon: Truck },
    { label: "Produk", value: data.productCount, icon: Package },
  ];
  // Hanya super admin yang menerima data ini dari backend.
  if (data.userCount !== null) cards.push({ label: "Pelanggan", value: data.userCount, icon: Users });
  if (data.storeCount !== null) cards.push({ label: "Toko", value: data.storeCount, icon: Store });

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map(({ label, value, icon: Icon }) => (
        <div key={label} className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">{label}</p>
            <Icon className="size-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-semibold tabular-nums">{value.toLocaleString("id-ID")}</p>
        </div>
      ))}
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-200" />
      ))}
    </div>
  );
}
