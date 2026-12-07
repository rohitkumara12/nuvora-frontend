"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useController, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, getErrorMessage, getFieldErrors } from "@/lib/api";
import { MultiImageUpload } from "@/components/ui/multi-image-upload";
import {
  PRODUCT_DESCRIPTION_MAX,
  PRODUCT_IMAGES_MAX,
  PRODUCT_NAME_MAX,
  productFormSchema,
  type ProductFormInput,
  type ProductFormValues,
} from "@/lib/validations/product";
import type { AdminProductDetail } from "@/types/product";

type CategoryOption = { id: number; name: string };

type Props = { categories: CategoryOption[] } & (
  | { mode: "create" }
  | { mode: "edit"; product: AdminProductDetail }
);

/** Field teks yang namanya sama di form dan di `details` error backend. */
const TEXT_FIELDS = ["name", "description", "categoryId", "price", "weightGram", "isActive"] as const;

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 aria-invalid:border-red-400";

/** Form tambah / ubah produk. Hanya dirender untuk Super Admin (backend juga menolak role lain). */
export function ProductForm(props: Props) {
  const product = props.mode === "edit" ? props.product : null;
  const uid = useId();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      categoryId: product ? String(product.category.id) : "",
      price: product ? String(product.price) : "",
      weightGram: product ? String(product.weightGram) : "",
      isActive: product?.isActive ?? true,
      images: { existing: product?.images.map(({ id, url }) => ({ id, url })) ?? [], added: [] },
    },
  });

  const { field: images } = useController({ control, name: "images" });
  const descriptionLength = useWatch({ control, name: "description" })?.length ?? 0;
  const backHref = product ? `/admin/products/${product.slug}` : "/admin/products";

  async function onSubmit(values: ProductFormValues) {
    setServerError(null);
    const form = new FormData();

    if (!product) {
      form.append("name", values.name);
      form.append("description", values.description);
      form.append("categoryId", String(values.categoryId));
      form.append("price", String(values.price));
      form.append("weightGram", String(values.weightGram));
      form.append("isActive", String(values.isActive));
    } else {
      // Kirim hanya yang berubah.
      if (values.name !== product.name) form.append("name", values.name);
      if (values.description !== product.description) form.append("description", values.description);
      if (values.categoryId !== product.category.id) form.append("categoryId", String(values.categoryId));
      if (values.price !== product.price) form.append("price", String(values.price));
      if (values.weightGram !== product.weightGram) form.append("weightGram", String(values.weightGram));
      if (values.isActive !== product.isActive) form.append("isActive", String(values.isActive));

      const keptIds = new Set(values.images.existing.map((img) => img.id));
      for (const img of product.images) {
        if (!keptIds.has(img.id)) form.append("removeImageIds", String(img.id));
      }
    }
    for (const file of values.images.added) form.append("images", file);

    if (product && [...form.keys()].length === 0) {
      setServerError("Tidak ada perubahan untuk disimpan.");
      return;
    }

    try {
      setProgress(0);
      const config = {
        onUploadProgress: (e: { loaded: number; total?: number }) =>
          e.total && setProgress(Math.round((e.loaded / e.total) * 100)),
      };
      const { data } = product
        ? await api.patch<{ data: AdminProductDetail }>(`/admin/products/${product.id}`, form, config)
        : await api.post<{ data: AdminProductDetail }>("/admin/products", form, config);

      // Slug ikut berubah jika nama diubah, jadi arahkan ke slug terbaru.
      router.push(`/admin/products/${data.data.slug}`);
      router.refresh();
    } catch (error) {
      // Error per field dari backend, mis. "Nama produk sudah digunakan".
      const details = getFieldErrors(error);
      let hasFieldError = false;
      for (const field of TEXT_FIELDS) {
        const message = details[field]?.[0];
        if (message) {
          setError(field, { message }, { shouldFocus: !hasFieldError });
          hasFieldError = true;
        }
      }
      const imageMessage = details.images?.[0] ?? details.removeImageIds?.[0];
      if (imageMessage) {
        setError("images", { message: imageMessage });
        hasFieldError = true;
      }
      if (!hasFieldError) setServerError(getErrorMessage(error, "Gagal menyimpan produk"));
    } finally {
      setProgress(null);
    }
  }

  const fieldError = (name: (typeof TEXT_FIELDS)[number] | "images") => {
    const message = errors[name]?.message;
    return message ? (
      <p id={`${uid}-${name}-error`} className="mt-1 text-xs text-red-600">
        {message}
      </p>
    ) : null;
  };

  const a11y = (name: (typeof TEXT_FIELDS)[number]) => ({
    id: `${uid}-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${uid}-${name}-error` : undefined,
  });

  return (
    <form onSubmit={(e) => handleSubmit(onSubmit)(e)} noValidate className="space-y-6">
      {serverError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {serverError}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Informasi produk */}
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 lg:col-span-2">
          <h2 className="font-semibold">Informasi produk</h2>

          <div>
            <label htmlFor={`${uid}-name`} className="mb-1 block text-sm font-medium">
              Nama <span className="text-red-500">*</span>
            </label>
            <input
              {...register("name")}
              {...a11y("name")}
              maxLength={PRODUCT_NAME_MAX}
              placeholder="mis. Apel Fuji 1 kg"
              autoComplete="off"
              className={inputClass}
            />
            {fieldError("name")}
            {!errors.name && <p className="mt-1 text-xs text-slate-500">Nama produk harus unik.</p>}
          </div>

          <div>
            <div className="mb-1 flex items-baseline justify-between">
              <label htmlFor={`${uid}-description`} className="block text-sm font-medium">
                Deskripsi <span className="text-red-500">*</span>
              </label>
              <span className="text-xs tabular-nums text-slate-400">
                {descriptionLength}/{PRODUCT_DESCRIPTION_MAX}
              </span>
            </div>
            <textarea
              {...register("description")}
              {...a11y("description")}
              rows={5}
              maxLength={PRODUCT_DESCRIPTION_MAX}
              className={`${inputClass} resize-y`}
            />
            {fieldError("description")}
          </div>

          <div>
            <label htmlFor={`${uid}-categoryId`} className="mb-1 block text-sm font-medium">
              Kategori <span className="text-red-500">*</span>
            </label>
            <select {...register("categoryId")} {...a11y("categoryId")} className={inputClass}>
              <option value="">Pilih kategori</option>
              {props.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {fieldError("categoryId")}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${uid}-price`} className="mb-1 block text-sm font-medium">
                Harga <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">Rp</span>
                <input
                  {...register("price")}
                  {...a11y("price")}
                  inputMode="numeric"
                  placeholder="25000"
                  autoComplete="off"
                  className={`${inputClass} pl-9`}
                />
              </div>
              {fieldError("price")}
            </div>

            <div>
              <label htmlFor={`${uid}-weightGram`} className="mb-1 block text-sm font-medium">
                Berat <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  {...register("weightGram")}
                  {...a11y("weightGram")}
                  inputMode="numeric"
                  placeholder="1000"
                  autoComplete="off"
                  className={`${inputClass} pr-14`}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">gram</span>
              </div>
              {fieldError("weightGram")}
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50">
            <input type="checkbox" {...register("isActive")} className="mt-0.5 size-4 accent-emerald-600" />
            <span>
              <span className="block text-sm font-medium">Produk aktif</span>
              <span className="block text-xs text-slate-500">Produk nonaktif tidak tampil di katalog pembeli.</span>
            </span>
          </label>
        </section>

        {/* Foto produk */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <h2 className="font-semibold">
            Foto produk <span className="text-red-500">*</span>
          </h2>
          <p className="mb-3 mt-0.5 text-xs text-slate-500">
            Minimal 1, maksimal {PRODUCT_IMAGES_MAX} foto. Foto pertama jadi foto utama di katalog.
          </p>
          <MultiImageUpload
            value={images.value}
            onChange={images.onChange}
            onBlur={images.onBlur}
            max={PRODUCT_IMAGES_MAX}
            disabled={isSubmitting}
            invalid={Boolean(errors.images)}
            describedBy={errors.images ? `${uid}-images-error` : undefined}
            label="Pilih foto produk"
          />
          {fieldError("images")}
        </section>
      </div>

      {progress !== null && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-emerald-600 transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link
          href={backHref}
          className="rounded-lg border border-slate-300 px-4 py-2 text-center text-sm font-medium hover:bg-slate-50"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {isSubmitting ? (progress !== null && progress < 100 ? `Mengunggah ${progress}%` : "Menyimpan...") : product ? "Simpan perubahan" : "Tambah produk"}
        </button>
      </div>
    </form>
  );
}
