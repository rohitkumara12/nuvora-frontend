import { z } from "zod";

/**
 * Sama dengan aturan backend (stocks.schema.ts). Validasi di browser hanya untuk kenyamanan;
 * cek stok cukup dan validasi yang sebenarnya tetap di backend.
 */
export const STOCK_ADJUST_MAX = 100_000;
export const STOCK_NOTE_MAX = 255;

/** IN = tambah, OUT = kurangi, SET = atur jumlah akhir (stock opname). */
export const STOCK_MODES = ["IN", "OUT", "SET"] as const;
export type StockMode = (typeof STOCK_MODES)[number];

export const adjustStockFormSchema = z
  .object({
    mode: z.enum(STOCK_MODES),
    reason: z.enum(["RESTOCK", "ADJUSTMENT"]),
    quantity: z
      .string()
      .trim()
      .min(1, { error: "Jumlah wajib diisi", abort: true })
      .regex(/^\d+$/, { error: "Jumlah harus bilangan bulat", abort: true })
      .transform(Number)
      .pipe(z.number().max(STOCK_ADJUST_MAX, `Jumlah maksimal ${STOCK_ADJUST_MAX.toLocaleString("id-ID")}`)),
    note: z.string().trim().max(STOCK_NOTE_MAX, `Catatan maksimal ${STOCK_NOTE_MAX} karakter`),
  })
  // Tambah/kurangi minimal 1; atur jumlah boleh 0.
  .refine((v) => v.mode === "SET" || v.quantity >= 1, {
    path: ["quantity"],
    error: "Jumlah minimal 1",
  })
  .refine((v) => v.mode !== "OUT" || v.reason === "ADJUSTMENT", {
    path: ["reason"],
    error: "Pengurangan stok manual hanya untuk penyesuaian",
  })
  // Atur jumlah selalu penyesuaian, jadi catatan wajib; hanya restock yang boleh tanpa catatan.
  .refine((v) => (v.mode === "IN" && v.reason === "RESTOCK") || v.note.length > 0, {
    path: ["note"],
    error: "Catatan wajib diisi untuk penyesuaian stok",
  });

export type AdjustStockFormInput = z.input<typeof adjustStockFormSchema>;
export type AdjustStockFormValues = z.output<typeof adjustStockFormSchema>;
