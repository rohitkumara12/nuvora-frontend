import { z } from "zod";

/** Sama dengan aturan backend: .jpg, .jpeg, .png, .gif, maksimal 1MB. */
export const IMAGE_MAX_SIZE = 1 * 1024 * 1024;
export const IMAGE_ACCEPT = ".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif";
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif"];
const IMAGE_EXTENSIONS = /\.(jpe?g|png|gif)$/i;

/**
 * Validasi di browser supaya user langsung tahu kesalahannya tanpa menunggu upload.
 * Ini hanya untuk kenyamanan; validasi yang sebenarnya tetap di backend.
 */
export const imageFileSchema = z
  .instanceof(File, { message: "Pilih file gambar" })
  .refine((file) => IMAGE_TYPES.includes(file.type) && IMAGE_EXTENSIONS.test(file.name), {
    message: "Format file harus .jpg, .jpeg, .png, atau .gif",
  })
  .refine((file) => file.size <= IMAGE_MAX_SIZE, { message: "Ukuran file maksimal 1MB" });

/**
 * Cek jenis file dari isinya (magic bytes), sama seperti backend (lib/storage.ts).
 * Menangkap file yang hanya diganti ekstensinya, mis. "dokumen.pdf" → "foto.png".
 */
async function hasImageSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const startsWith = (sig: number[]) => sig.every((b, i) => bytes[i] === b);
  return (
    startsWith([0xff, 0xd8, 0xff]) || // JPEG
    startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) || // PNG
    startsWith([0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) || // GIF87a
    startsWith([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]) // GIF89a
  );
}

/** Validasi lengkap satu file gambar. Return pesan error, atau null jika valid. */
export async function validateImageFile(file: File): Promise<string | null> {
  const result = imageFileSchema.safeParse(file);
  if (!result.success) return result.error.issues[0].message;
  if (!(await hasImageSignature(file))) return "Isi file bukan gambar .jpg, .png, atau .gif";
  return null;
}
