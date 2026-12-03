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
