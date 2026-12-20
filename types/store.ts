/** Kota untuk form toko (GET /admin/stores/cities). */
export type CityOption = {
  id: number;
  name: string;
  /** "Kota" atau "Kabupaten". */
  type: string;
  province: { id: number; name: string };
};

/** Baris di daftar toko admin (GET /admin/stores). */
export type AdminStore = {
  id: string;
  name: string;
  addressLine: string;
  latitude: number;
  longitude: number;
  maxDistanceKm: number;
  isMain: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  city: CityOption;
  /** Store admin yang ditugaskan di toko ini. */
  adminCount: number;
  /** Pesanan yang belum selesai (menunggu bayar s/d dikirim). */
  activeOrderCount: number;
};

/** Pilihan toko di halaman pengguna (filter & dialog store admin). */
export type StoreOption = Pick<AdminStore, "id" | "name" | "isActive">;
