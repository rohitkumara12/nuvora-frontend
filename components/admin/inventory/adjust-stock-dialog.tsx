"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { SlidersHorizontal, X } from "lucide-react";
import axios from "axios";
import { api, getErrorMessage, getFieldErrors } from "@/lib/api";
import {
  STOCK_ADJUST_MAX,
  STOCK_NOTE_MAX,
  adjustStockFormSchema,
  type AdjustStockFormInput,
  type AdjustStockFormValues,
} from "@/lib/validations/inventory";
import { JOURNAL_REASON_LABEL } from "@/types/inventory";

type Props = {
  storeId: string;
  storeName: string;
  product: { id: string; name: string };
  stock: number;
  /** Baris stok produk di toko ini sudah ada. Belum ada → "Atur jumlah" membuat stok baru. */
  hasStock: boolean;
};

type Field = keyof AdjustStockFormInput;
const DEFAULTS: AdjustStockFormInput = { mode: "IN", reason: "RESTOCK", quantity: "", note: "" };

/** Field error dari backend → field form. Endpoint penyesuaian memakai `type`, form memakai `mode`. */
const FIELD_ALIASES: Record<string, Field> = { type: "mode", mode: "mode", reason: "reason", quantity: "quantity", note: "note" };

/**
 * Dialog ubah stok satu produk di satu toko: tambah, kurangi, atau atur jumlah akhir (stock opname).
 * Setiap perubahan dicatat di jurnal stok.
 */
export function AdjustStockDialog({ storeId, storeName, product, stock, hasStock }: Props) {
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AdjustStockFormInput, unknown, AdjustStockFormValues>({
    resolver: zodResolver(adjustStockFormSchema),
    defaultValues: DEFAULTS,
  });

  const [mode, quantityText] = useWatch({ control, name: ["mode", "quantity"] });
  const isSet = mode === "SET";
  const quantity = /^\d+$/.test(quantityText.trim()) ? Number(quantityText) : null;
  const nextStock =
    quantity === null ? null : isSet ? quantity : mode === "OUT" ? stock - quantity : stock + quantity;
  const delta = nextStock === null ? 0 : nextStock - stock;
  const exceedsStock = nextStock !== null && nextStock < 0;
  const unchanged = isSet && nextStock !== null && delta === 0;

  function open() {
    reset(DEFAULTS);
    setServerError(null);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  // Pengurangan manual dan atur jumlah hanya boleh dengan alasan "Penyesuaian".
  const modeField = register("mode", {
    onChange: (e) => {
      if (e.target.value !== "IN") setValue("reason", "ADJUSTMENT");
    },
  });

  async function save(values: AdjustStockFormValues) {
    if (values.mode === "SET") {
      const body = { storeId, quantity: values.quantity, note: values.note };
      if (hasStock) await api.put(`/admin/inventory/stocks/${product.id}`, body);
      else await api.post("/admin/inventory/stocks", { ...body, productId: product.id });
      return;
    }
    await api.post("/admin/inventory/adjustments", {
      storeId,
      productId: product.id,
      type: values.mode,
      reason: values.reason,
      quantity: values.quantity,
      note: values.note || undefined,
    });
  }

  async function onSubmit(values: AdjustStockFormValues) {
    setServerError(null);
    try {
      await save(values);
      close();
      await queryClient.invalidateQueries({ queryKey: ["stock-journals", storeId, product.id] });
      router.refresh(); // muat ulang stok & perubahan terakhir dari server
    } catch (error) {
      const details = getFieldErrors(error);
      let hasFieldError = false;
      for (const [key, messages] of Object.entries(details)) {
        const field = FIELD_ALIASES[key];
        if (field && messages[0]) {
          setError(field, { message: messages[0] }, { shouldFocus: true });
          hasFieldError = true;
        }
      }
      // Termasuk 409 "Stok tidak mencukupi" dan 404/409 bila stok baru saja dibuat/dihapus admin lain.
      if (!hasFieldError) setServerError(getErrorMessage(error, "Gagal mengubah stok"));
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      if (status === 404 || status === 409) router.refresh();
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 aria-invalid:border-red-400 disabled:bg-slate-50";
  const errorText = (id: string, message?: string) =>
    message ? (
      <p id={id} className="mt-1 text-xs text-red-600">
        {message}
      </p>
    ) : null;
  const segment =
    "flex-1 cursor-pointer whitespace-nowrap rounded-md px-2 py-1.5 text-center text-sm font-medium text-slate-600 has-[:checked]:bg-white has-[:checked]:text-slate-900 has-[:checked]:shadow-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-500/40";
  const deltaText = delta > 0 ? `+${delta.toLocaleString("id-ID")}` : `−${Math.abs(delta).toLocaleString("id-ID")}`;

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
        aria-label={`Ubah stok ${product.name}`}
      >
        <SlidersHorizontal className="size-3.5" />
        Ubah stok
      </button>

      <dialog
        ref={dialogRef}
        onClick={(e) => e.target === dialogRef.current && close()}
        aria-labelledby={`${uid}-title`}
        className="m-auto w-full max-w-md rounded-2xl bg-white p-0 text-left text-slate-900 shadow-xl backdrop:bg-slate-900/40"
      >
        <form
          onSubmit={(e) => handleSubmit(onSubmit)(e)}
          noValidate
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 id={`${uid}-title`} className="text-lg font-semibold">
                Ubah stok
              </h2>
              <p className="mt-0.5 break-words text-sm text-slate-500">
                {product.name} · {storeName}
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
            <fieldset>
              <legend className="mb-1 block text-sm font-medium">Jenis perubahan</legend>
              <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
                <label className={segment}>
                  <input type="radio" value="IN" {...modeField} className="sr-only" />
                  Tambah
                </label>
                <label className={segment}>
                  <input type="radio" value="OUT" {...modeField} className="sr-only" />
                  Kurangi
                </label>
                <label className={segment}>
                  <input type="radio" value="SET" {...modeField} className="sr-only" />
                  Atur jumlah
                </label>
              </div>
            </fieldset>

            {isSet ? (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                Alasan: <span className="font-medium text-slate-900">{JOURNAL_REASON_LABEL.ADJUSTMENT}</span>. Isi stok
                hasil hitung fisik; selisihnya dicatat otomatis di jurnal.
              </p>
            ) : (
              <div>
                <label htmlFor={`${uid}-reason`} className="mb-1 block text-sm font-medium">
                  Alasan <span className="text-red-500">*</span>
                </label>
                <select
                  id={`${uid}-reason`}
                  {...register("reason")}
                  aria-invalid={Boolean(errors.reason)}
                  aria-describedby={errors.reason ? `${uid}-reason-error` : `${uid}-reason-hint`}
                  className={inputClass}
                >
                  {mode === "IN" && <option value="RESTOCK">{JOURNAL_REASON_LABEL.RESTOCK}</option>}
                  <option value="ADJUSTMENT">{JOURNAL_REASON_LABEL.ADJUSTMENT}</option>
                </select>
                {errors.reason ? (
                  errorText(`${uid}-reason-error`, errors.reason.message)
                ) : (
                  <p id={`${uid}-reason-hint`} className="mt-1 text-xs text-slate-500">
                    {mode === "OUT"
                      ? "Pengurangan manual hanya untuk penyesuaian (rusak, hilang, stock opname)."
                      : "Restock untuk barang masuk, penyesuaian untuk koreksi hitungan."}
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor={`${uid}-quantity`} className="mb-1 block text-sm font-medium">
                {isSet ? "Jumlah stok baru" : "Jumlah"} <span className="text-red-500">*</span>
              </label>
              <input
                id={`${uid}-quantity`}
                {...register("quantity")}
                inputMode="numeric"
                autoComplete="off"
                maxLength={String(STOCK_ADJUST_MAX).length}
                placeholder={isSet ? String(stock) : "0"}
                aria-invalid={Boolean(errors.quantity) || exceedsStock}
                aria-describedby={`${uid}-quantity-error ${uid}-quantity-preview`}
                className={`${inputClass} max-w-40`}
              />
              {errorText(`${uid}-quantity-error`, errors.quantity?.message)}
              <p id={`${uid}-quantity-preview`} className="mt-1 text-xs tabular-nums text-slate-500" aria-live="polite">
                Stok: {stock.toLocaleString("id-ID")}
                {nextStock !== null &&
                  (unchanged ? (
                    " · sama dengan stok saat ini"
                  ) : (
                    <>
                      {" → "}
                      <span className={exceedsStock ? "font-medium text-red-600" : "font-medium text-slate-900"}>
                        {nextStock.toLocaleString("id-ID")}
                      </span>
                      {exceedsStock ? " · melebihi stok saat ini" : ` (${deltaText})`}
                    </>
                  ))}
              </p>
            </div>

            <div>
              <label htmlFor={`${uid}-note`} className="mb-1 block text-sm font-medium">
                Catatan{" "}
                <span className="font-normal text-slate-500">{isSet ? "(wajib)" : "(wajib untuk penyesuaian)"}</span>
              </label>
              <textarea
                id={`${uid}-note`}
                {...register("note")}
                rows={2}
                maxLength={STOCK_NOTE_MAX}
                placeholder={
                  isSet ? "mis. Hasil stock opname 13 Des" : "mis. Kiriman supplier, barang rusak, hasil stock opname"
                }
                aria-invalid={Boolean(errors.note)}
                aria-describedby={errors.note ? `${uid}-note-error` : undefined}
                className={`${inputClass} resize-none`}
              />
              {errorText(`${uid}-note-error`, errors.note?.message)}
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={close}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || exceedsStock || unchanged}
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
