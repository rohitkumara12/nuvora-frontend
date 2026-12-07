"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, X } from "lucide-react";
import { api, getErrorMessage, getFieldErrors } from "@/lib/api";
import {
  CATEGORY_DESCRIPTION_MAX,
  CATEGORY_NAME_MAX,
  categoryFormSchema,
  type CategoryFormInput,
  type CategoryFormValues,
} from "@/lib/validations/category";
import type { AdminCategory } from "@/types/category";

type Props =
  | { mode: "create" }
  | { mode: "edit"; category: Pick<AdminCategory, "id" | "name" | "description"> };

const FIELDS = ["name", "description"] as const;

/** Form tambah / edit kategori dalam dialog. Hanya dirender untuk Super Admin. */
export function CategoryFormDialog(props: Props) {
  const category = props.mode === "edit" ? props.category : null;

  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const defaults: CategoryFormInput = {
    name: category?.name ?? "",
    description: category?.description ?? "",
  };

  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<CategoryFormInput, unknown, CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: defaults,
  });

  const descriptionLength = useWatch({ control, name: "description" })?.length ?? 0;

  function open() {
    reset(defaults);
    setServerError(null);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  async function onSubmit(values: CategoryFormValues) {
    setServerError(null);
    const payload = { name: values.name, description: values.description || null };

    try {
      if (props.mode === "create") {
        await api.post("/admin/categories", payload);
      } else {
        // Kirim hanya field yang diubah.
        const changes: Partial<typeof payload> = {};
        if (dirtyFields.name) changes.name = payload.name;
        if (dirtyFields.description) changes.description = payload.description;
        if (Object.keys(changes).length === 0) return close();

        await api.patch(`/admin/categories/${category!.id}`, changes);
      }
      close();
      router.refresh(); // muat ulang tabel dari server
    } catch (error) {
      // Error per field dari backend, mis. "Nama kategori sudah digunakan".
      const details = getFieldErrors(error);
      let hasFieldError = false;
      for (const field of FIELDS) {
        const message = details[field]?.[0];
        if (message) {
          setError(field, { message }, { shouldFocus: true });
          hasFieldError = true;
        }
      }
      if (!hasFieldError) setServerError(getErrorMessage(error, "Gagal menyimpan kategori"));
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 aria-invalid:border-red-400";

  return (
    <>
      {props.mode === "create" ? (
        <button
          type="button"
          onClick={open}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Plus className="size-4" />
          Tambah Kategori
        </button>
      ) : (
        <button
          type="button"
          onClick={open}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          aria-label={`Edit kategori ${category!.name}`}
        >
          <Pencil className="size-3.5" />
          Edit
        </button>
      )}

      <dialog
        ref={dialogRef}
        // Klik di luar kotak (area backdrop) menutup dialog.
        onClick={(e) => e.target === dialogRef.current && close()}
        aria-labelledby={`${uid}-title`}
        className="m-auto w-full max-w-md rounded-2xl bg-white p-0 text-left text-slate-900 shadow-xl backdrop:bg-slate-900/40"
      >
        <form onSubmit={(e) => handleSubmit(onSubmit)(e)} noValidate className="p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 id={`${uid}-title`} className="text-lg font-semibold">
                {props.mode === "create" ? "Tambah Kategori" : "Edit Kategori"}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">Nama kategori harus unik.</p>
            </div>
            <button type="button" onClick={close} className="rounded-md p-1 text-slate-400 hover:bg-slate-100" aria-label="Tutup">
              <X className="size-5" />
            </button>
          </div>

          {serverError && (
            <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {serverError}
            </p>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor={`${uid}-name`} className="mb-1 block text-sm font-medium">
                Nama <span className="text-red-500">*</span>
              </label>
              <input
                id={`${uid}-name`}
                {...register("name")}
                maxLength={CATEGORY_NAME_MAX}
                placeholder="mis. Sayur & Buah"
                autoComplete="off"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? `${uid}-name-error` : undefined}
                className={inputClass}
              />
              {errors.name && (
                <p id={`${uid}-name-error`} className="mt-1 text-xs text-red-600">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1 flex items-baseline justify-between">
                <label htmlFor={`${uid}-description`} className="block text-sm font-medium">
                  Deskripsi <span className="font-normal text-slate-400">(opsional)</span>
                </label>
                <span className="text-xs tabular-nums text-slate-400">
                  {descriptionLength}/{CATEGORY_DESCRIPTION_MAX}
                </span>
              </div>
              <textarea
                id={`${uid}-description`}
                {...register("description")}
                rows={3}
                maxLength={CATEGORY_DESCRIPTION_MAX}
                aria-invalid={Boolean(errors.description)}
                className={`${inputClass} resize-none`}
              />
              {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={close} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
