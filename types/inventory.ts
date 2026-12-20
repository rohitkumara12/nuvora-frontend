import type { Paginated } from "@/lib/pagination";

export type JournalType = "IN" | "OUT";
export type JournalReason =
  | "INITIAL"
  | "RESTOCK"
  | "ADJUSTMENT"
  | "ORDER"
  | "ORDER_CANCEL"
  | "MUTATION_IN"
  | "MUTATION_OUT";

export const JOURNAL_REASON_LABEL: Record<JournalReason, string> = {
  INITIAL: "Stok awal",
  RESTOCK: "Restock",
  ADJUSTMENT: "Penyesuaian",
  ORDER: "Pesanan",
  ORDER_CANCEL: "Pesanan dibatalkan",
  MUTATION_IN: "Mutasi masuk",
  MUTATION_OUT: "Mutasi keluar",
};

/** Satu baris jurnal stok (GET /admin/inventory/journals, dan `lastJournal` di daftar inventori). */
export type StockJournal = {
  id: number;
  type: JournalType;
  reason: JournalReason;
  quantity: number;
  quantityBefore: number;
  quantityAfter: number;
  note: string | null;
  orderId: string | null;
  createdAt: string;
  /** Nama (atau email) admin/user yang mengubah; null = proses sistem. */
  createdBy: string | null;
};

export type InventoryStore = { id: string; name: string; isMain: boolean; isActive: boolean };

/** Baris di daftar inventori: satu produk di toko terpilih. */
export type InventoryRow = {
  product: {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
    categoryName: string;
    imageUrl: string | null;
  };
  stock: number;
  /** null jika produk belum pernah punya stok di toko ini. */
  updatedAt: string | null;
  lastJournal: StockJournal | null;
};

/** Respons GET /admin/inventory. */
export type InventoryPage = Paginated<InventoryRow> & { store: InventoryStore };
