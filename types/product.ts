/** Baris di daftar produk admin (GET /admin/products). */
export type AdminProductRow = {
  id: string;
  name: string;
  slug: string;
  price: number;
  weightGram: number;
  isActive: boolean;
  category: { id: number; name: string };
  imageUrl: string | null;
  /** Total stok di toko yang boleh dilihat admin (store admin: tokonya saja). */
  stock: number;
};

export type JournalType = "IN" | "OUT";
export type JournalReason =
  | "INITIAL"
  | "RESTOCK"
  | "ADJUSTMENT"
  | "ORDER"
  | "ORDER_CANCEL"
  | "MUTATION_IN"
  | "MUTATION_OUT";

export type StoreStock = {
  store: { id: string; name: string; isMain: boolean; isActive: boolean; cityName: string };
  stock: number;
  /** null jika produk belum pernah punya stok di toko ini. */
  updatedAt: string | null;
};

export type StockJournalEntry = {
  id: number;
  type: JournalType;
  reason: JournalReason;
  quantity: number;
  quantityBefore: number;
  quantityAfter: number;
  note: string | null;
  createdAt: string;
  store: { id: string; name: string };
  createdBy: string | null;
};

/** Detail produk admin (GET /admin/products/:slug). */
export type AdminProductDetail = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  weightGram: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  category: { id: number; name: string; slug: string };
  images: { id: number; url: string; sortOrder: number }[];
  totalStock: number;
  stocks: StoreStock[];
  recentJournals: StockJournalEntry[];
};

export const JOURNAL_REASON_LABEL: Record<JournalReason, string> = {
  INITIAL: "Stok awal",
  RESTOCK: "Restock",
  ADJUSTMENT: "Penyesuaian",
  ORDER: "Pesanan",
  ORDER_CANCEL: "Pesanan dibatalkan",
  MUTATION_IN: "Mutasi masuk",
  MUTATION_OUT: "Mutasi keluar",
};

/** Stok di bawah atau sama dengan angka ini ditandai "menipis". */
export const LOW_STOCK_THRESHOLD = 10;
