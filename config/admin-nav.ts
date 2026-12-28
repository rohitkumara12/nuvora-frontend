import {
  BarChart3,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  type LucideIcon,
  Package,
  PackageSearch,
  Percent,
  Store,
  Tags,
  Ticket,
  UserCircle,
  Users,
} from "lucide-react";
import type { Role } from "@/types/user";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Role yang boleh melihat menu ini. */
  roles: Role[];
};

export type AdminNavGroup = {
  title?: string;
  items: AdminNavItem[];
};

const ALL_ADMINS: Role[] = ["SUPER_ADMIN", "STORE_ADMIN"];
const SUPER_ONLY: Role[] = ["SUPER_ADMIN"];

/**
 * Menu sidebar admin, sesuai requirement:
 * - Users & Stores hanya untuk Super Admin
 * - Store Admin hanya read-only di Products & Categories (diatur di halamannya)
 *
 * Ingat: menyembunyikan menu BUKAN proteksi. Halaman tetap wajib memanggil
 * requireRole() dan backend tetap wajib memakai authorize().
 */
export const ADMIN_NAV: AdminNavGroup[] = [
  {
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard, roles: ALL_ADMINS }],
  },
  {
    title: "Katalog",
    items: [
      { label: "Produk", href: "/admin/products", icon: Package, roles: ALL_ADMINS },
      { label: "Kategori", href: "/admin/categories", icon: Tags, roles: ALL_ADMINS },
      { label: "Inventori", href: "/admin/inventory", icon: Boxes, roles: ALL_ADMINS },
      { label: "Diskon", href: "/admin/discounts", icon: Percent, roles: ALL_ADMINS },
      { label: "Voucher", href: "/admin/vouchers", icon: Ticket, roles: ALL_ADMINS },
    ],
  },
  {
    title: "Transaksi",
    items: [{ label: "Pesanan", href: "/admin/orders", icon: ClipboardList, roles: ALL_ADMINS }],
  },
  {
    title: "Laporan",
    items: [
      { label: "Penjualan", href: "/admin/reports/sales", icon: BarChart3, roles: ALL_ADMINS },
      { label: "Stok", href: "/admin/reports/stock", icon: PackageSearch, roles: ALL_ADMINS },
    ],
  },
  {
    title: "Pengaturan",
    items: [
      { label: "Pengguna", href: "/admin/users", icon: Users, roles: SUPER_ONLY },
      { label: "Toko", href: "/admin/stores", icon: Store, roles: SUPER_ONLY },
      { label: "Profil", href: "/admin/profile", icon: UserCircle, roles: ALL_ADMINS },
    ],
  },
];

export function getNavForRole(role: Role): AdminNavGroup[] {
  return ADMIN_NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.roles.includes(role)),
  })).filter((group) => group.items.length > 0);
}
