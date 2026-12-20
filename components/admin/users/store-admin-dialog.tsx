"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { z } from "zod";
import { MailCheck, Pencil, Plus, X } from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import type { StoreOption } from "@/types/store";

export type EditableAdmin = {
  id: string;
  name: string | null;
  email: string;
  store: { id: string; name: string; isActive: boolean } | null;
  invitation: { expiresAt: string; expired: boolean } | null;
};

type Props =
  | { mode: "create"; stores: StoreOption[] }
  | { mode: "edit"; stores: StoreOption[]; admin: EditableAdmin };

// Tanpa password: store admin membuat password sendiri lewat link undangan di email.
const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z.email("Format email tidak valid"),
  storeId: z.string().min(1, "Toko wajib dipilih"),
});

type FormValues = z.infer<typeof schema>;
type SaveResponse = { message: string; emailSent: boolean | null };
const FIELDS = ["name", "email", "storeId"] as const;

export function StoreAdminDialog(props: Props) {
  const { mode, stores } = props;
  const admin = mode === "edit" ? props.admin : null;

  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  // Diisi setelah undangan dikirim, supaya super admin tahu email sudah keluar.
  const [notice, setNotice] = useState<{ message: string; ok: boolean } | null>(null);

  const currentStore = admin?.store ?? null;
  // Toko nonaktif tidak bisa dipilih; toko admin saat ini tetap tampil (disabled) supaya nilainya terlihat.
  const storeChoices = stores.filter((s) => s.isActive || s.id === currentStore?.id);
  const hasActiveStore = stores.some((s) => s.isActive);

  const defaults: FormValues = {
    name: admin?.name ?? "",
    email: admin?.email ?? "",
    storeId: admin?.store?.id ?? "",
  };

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: defaults });

  function open() {
    reset(defaults);
    setServerError(null);
    setNotice(null);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  async function onSubmit(values: FormValues) {
    setServerError(null);
    try {
      let result: SaveResponse;
      if (mode === "create") {
        ({ data: result } = await api.post<SaveResponse>("/admin/users", values));
      } else {
        // Kirim hanya field yang diubah.
        const changes: Partial<FormValues> = {};
        if (dirtyFields.name) changes.name = values.name;
        if (dirtyFields.email) changes.email = values.email;
        if (dirtyFields.storeId) changes.storeId = values.storeId;

        if (Object.keys(changes).length === 0) return close();
        ({ data: result } = await api.patch<SaveResponse>(`/admin/users/${admin!.id}`, changes));
      }
      router.refresh(); // muat ulang tabel dari server
      // emailSent null = tidak ada undangan yang dikirim (edit biasa) → langsung tutup.
      if (result.emailSent === null) return close();
      setNotice({ message: result.message, ok: result.emailSent });
    } catch (error) {
      // Tampilkan error per field dari backend (mis. email sudah terdaftar).
      if (axios.isAxiosError<{ details?: Record<string, string[]> }>(error)) {
        const details = error.response?.data?.details;
        if (details) {
          for (const field of FIELDS) {
            const message = details[field]?.[0];
            if (message) setError(field, { message });
          }
        }
      }
      setServerError(getErrorMessage(error, "Gagal menyimpan data"));
    }
  }

  const title = mode === "create" ? "Tambah Store Admin" : "Edit Store Admin";
  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

  return (
    <>
      {mode === "create" ? (
        <button
          type="button"
          onClick={open}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Plus className="size-4" />
          Tambah Admin
        </button>
      ) : (
        <button
          type="button"
          onClick={open}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          aria-label={`Edit ${admin!.email}`}
        >
          <Pencil className="size-3.5" />
          Edit
        </button>
      )}

      <dialog
        ref={dialogRef}
        // Klik di luar kotak (area backdrop) menutup dialog.
        onClick={(e) => e.target === dialogRef.current && close()}
        className="m-auto w-full max-w-md rounded-2xl bg-white p-0 text-left text-slate-900 shadow-xl backdrop:bg-slate-900/40"
      >
        {notice ? (
          <div className="p-6 text-center">
            <span
              className={`mx-auto mb-3 flex size-11 items-center justify-center rounded-full ${
                notice.ok ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
              }`}
            >
              <MailCheck className="size-5" />
            </span>
            <h2 className="text-lg font-semibold">{notice.ok ? "Undangan terkirim" : "Email gagal dikirim"}</h2>
            <p className="mt-1 text-sm text-slate-600">{notice.message}</p>
            {notice.ok && (
              <p className="mt-2 text-xs text-slate-500">Link untuk membuat password berlaku 3 hari.</p>
            )}
            <button
              type="button"
              onClick={close}
              className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              Selesai
            </button>
          </div>
        ) : (
        <form onSubmit={(e) => handleSubmit(onSubmit)(e)} noValidate className="p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="mt-0.5 text-sm text-slate-500">
                {mode === "create"
                  ? "Link untuk membuat password akan dikirim ke email ini dan berlaku 3 hari."
                  : admin!.invitation
                    ? "Akun belum aktif. Jika email diganti, undangan baru dikirim ke email tersebut."
                    : "Password diatur sendiri oleh store admin."}
              </p>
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
            <Field label="Nama" htmlFor={`${uid}-name`} error={errors.name?.message}>
              <input id={`${uid}-name`} {...register("name")} className={inputClass} autoComplete="off" />
            </Field>

            <Field label="Email" htmlFor={`${uid}-email`} error={errors.email?.message}>
              <input id={`${uid}-email`} type="email" {...register("email")} className={inputClass} autoComplete="off" />
            </Field>

            <Field label="Toko" htmlFor={`${uid}-store`} error={errors.storeId?.message}>
              <select id={`${uid}-store`} {...register("storeId")} className={inputClass}>
                <option value="">Pilih toko</option>
                {storeChoices.map((s) => (
                  <option key={s.id} value={s.id} disabled={!s.isActive}>
                    {`${s.name}${s.isActive ? "" : " (nonaktif)"}`}
                  </option>
                ))}
              </select>
              {currentStore && !currentStore.isActive && (
                <p className="mt-1 text-xs text-amber-700">Toko saat ini nonaktif. Pilih toko aktif untuk memindahkan admin.</p>
              )}
              {!hasActiveStore && (
                <p className="mt-1 text-xs text-slate-500">Belum ada toko aktif. Aktifkan atau tambah toko di halaman Toko.</p>
              )}
            </Field>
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
        )}
      </dialog>
    </>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
