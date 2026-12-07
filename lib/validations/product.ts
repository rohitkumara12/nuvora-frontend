import { z } from "zod";
import { imageFileSchema } from "./image";

/**
 * Sama dengan aturan backend (products.schema.ts). Validasi di browser hanya untuk kenyamanan;
 * keunikan nama dan validasi yang sebenarnya tetap di backend.
 */
export const PRODUCT_NAME_MIN = 3;
export const PRODUCT_NAME_MAX = 100;
export const PRODUCT_DESCRIPTION_MIN = 10;
export const PRODUCT_DESCRIPTION_MAX = 2000;
export const PRODUCT_PRICE_MAX = 100_000_000;
export const PRODUCT_WEIGHT_MAX = 100_000; // gram
export const PRODUCT_IMAGES_MAX = 5;

/** Input angka disimpan sebagai string di form (supaya bisa kosong), lalu diubah ke number. */
const intField = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, { error: `${label} wajib diisi`, abort: true })
    .regex(/^\d+$/, { error: `${label} harus bilangan bulat tanpa titik/koma`, abort: true })
    .transform(Number)
    .pipe(
      z
        .number()
        .min(min, `${label} minimal ${min.toLocaleString("id-ID")}`)
        .max(max, `${label} maksimal ${max.toLocaleString("id-ID")}`),
    );

export const productImagesSchema = z
  .object({
    /** Gambar yang sudah tersimpan dan tetap dipakai (mode edit). */
    existing: z.array(z.object({ id: z.number(), url: z.string() })),
    /** File baru yang akan diunggah. */
    added: z.array(imageFileSchema),
  })
  .refine((v) => v.existing.length + v.added.length >= 1, { error: "Minimal 1 foto produk" })
  .refine((v) => v.existing.length + v.added.length <= PRODUCT_IMAGES_MAX, {
    error: `Maksimal ${PRODUCT_IMAGES_MAX} foto produk`,
  });

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .transform((v) => v.replace(/\s+/g, " "))
    .pipe(
      z
        .string()
        .min(1, { error: "Nama produk wajib diisi", abort: true })
        .min(PRODUCT_NAME_MIN, { error: `Nama produk minimal ${PRODUCT_NAME_MIN} karakter`, abort: true })
        .max(PRODUCT_NAME_MAX, { error: `Nama produk maksimal ${PRODUCT_NAME_MAX} karakter`, abort: true })
        .regex(/^[\p{L}\p{N}]/u, "Nama produk harus diawali huruf atau angka")
        .regex(
          /^[\p{L}\p{N} &'(),./%+-]+$/u,
          "Nama produk hanya boleh berisi huruf, angka, spasi, dan tanda & - ' ( ) , . / % +",
        )
        .regex(/\p{L}/u, "Nama produk harus mengandung huruf"),
    ),
  description: z
    .string()
    .trim()
    .min(1, { error: "Deskripsi produk wajib diisi", abort: true })
    .min(PRODUCT_DESCRIPTION_MIN, `Deskripsi produk minimal ${PRODUCT_DESCRIPTION_MIN} karakter`)
    .max(PRODUCT_DESCRIPTION_MAX, `Deskripsi produk maksimal ${PRODUCT_DESCRIPTION_MAX} karakter`),
  categoryId: z
    .string()
    .min(1, { error: "Kategori wajib dipilih", abort: true })
    .transform(Number),
  price: intField("Harga", 1, PRODUCT_PRICE_MAX),
  weightGram: intField("Berat", 1, PRODUCT_WEIGHT_MAX),
  isActive: z.boolean(),
  images: productImagesSchema,
});

export type ProductFormInput = z.input<typeof productFormSchema>;
export type ProductFormValues = z.output<typeof productFormSchema>;
