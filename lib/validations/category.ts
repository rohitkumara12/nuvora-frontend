import { z } from "zod";

/**
 * Sama dengan aturan backend (categories.schema.ts). Validasi di browser hanya untuk kenyamanan;
 * keunikan nama dan validasi yang sebenarnya tetap di backend.
 */
export const CATEGORY_NAME_MAX = 50;
export const CATEGORY_DESCRIPTION_MAX = 255;

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .transform((v) => v.replace(/\s+/g, " "))
    .pipe(
      z
        .string()
        .min(1, { error: "Nama kategori wajib diisi", abort: true })
        .min(2, { error: "Nama kategori minimal 2 karakter", abort: true })
        .max(CATEGORY_NAME_MAX, { error: `Nama kategori maksimal ${CATEGORY_NAME_MAX} karakter`, abort: true })
        .regex(/^[\p{L}\p{N}]/u, "Nama kategori harus diawali huruf atau angka")
        .regex(
          /^[\p{L}\p{N} &'(),./-]+$/u,
          "Nama kategori hanya boleh berisi huruf, angka, spasi, dan tanda & - ' ( ) , . /",
        )
        .regex(/\p{L}/u, "Nama kategori harus mengandung huruf"),
    ),
  description: z
    .string()
    .trim()
    .max(CATEGORY_DESCRIPTION_MAX, `Deskripsi maksimal ${CATEGORY_DESCRIPTION_MAX} karakter`),
});

export type CategoryFormInput = z.input<typeof categoryFormSchema>;
export type CategoryFormValues = z.output<typeof categoryFormSchema>;
