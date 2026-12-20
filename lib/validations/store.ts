import { z } from "zod";

/**
 * Sama dengan aturan backend (stores.schema.ts). Validasi di browser hanya untuk kenyamanan;
 * keunikan nama, keberadaan kota, dan aturan toko utama tetap dicek di backend.
 */
export const STORE_NAME_MIN = 3;
export const STORE_NAME_MAX = 100;
export const STORE_ADDRESS_MIN = 10;
export const STORE_ADDRESS_MAX = 255;
export const STORE_MAX_DISTANCE_KM = 100;

/** Pola koordinat: maks. 6 angka desimal (kolom Decimal(9,6) di database). */
export const COORDINATE_PATTERN = /^-?\d{1,3}(\.\d{1,6})?$/;

/** Koordinat disimpan sebagai string di form (supaya bisa kosong), lalu diubah ke number. */
const coordinate = (label: string, limit: number) =>
  z
    .string()
    .trim()
    .min(1, { error: `${label} wajib diisi`, abort: true })
    .regex(COORDINATE_PATTERN, {
      error: `${label} harus angka desimal (pakai titik, maks. 6 angka di belakang titik)`,
      abort: true,
    })
    .transform(Number)
    .pipe(
      z
        .number()
        .min(-limit, `${label} harus di antara -${limit} dan ${limit}`)
        .max(limit, `${label} harus di antara -${limit} dan ${limit}`),
    );

export const storeFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .transform((v) => v.replace(/\s+/g, " "))
      .pipe(
        z
          .string()
          .min(1, { error: "Nama toko wajib diisi", abort: true })
          .min(STORE_NAME_MIN, { error: `Nama toko minimal ${STORE_NAME_MIN} karakter`, abort: true })
          .max(STORE_NAME_MAX, `Nama toko maksimal ${STORE_NAME_MAX} karakter`),
      ),
    addressLine: z
      .string()
      .trim()
      .min(STORE_ADDRESS_MIN, `Alamat minimal ${STORE_ADDRESS_MIN} karakter`)
      .max(STORE_ADDRESS_MAX, `Alamat maksimal ${STORE_ADDRESS_MAX} karakter`),
    cityId: z.string().min(1, "Kota wajib dipilih").transform(Number),
    latitude: coordinate("Latitude", 90),
    longitude: coordinate("Longitude", 180),
    maxDistanceKm: z
      .string()
      .trim()
      .min(1, { error: "Radius layanan wajib diisi", abort: true })
      .regex(/^\d+$/, { error: "Radius layanan harus bilangan bulat", abort: true })
      .transform(Number)
      .pipe(
        z
          .number()
          .min(1, "Radius layanan minimal 1 km")
          .max(STORE_MAX_DISTANCE_KM, `Radius layanan maksimal ${STORE_MAX_DISTANCE_KM} km`),
      ),
    isActive: z.boolean(),
    isMain: z.boolean(),
  })
  .refine((v) => !v.isMain || v.isActive, { error: "Toko utama harus aktif", path: ["isActive"] });

export type StoreFormInput = z.input<typeof storeFormSchema>;
export type StoreFormValues = z.output<typeof storeFormSchema>;
