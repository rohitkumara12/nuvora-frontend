"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, X } from "lucide-react";
import { api, getErrorMessage, getFieldErrors } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import { VOUCHER_SCOPE_HINT, VOUCHER_SCOPE_LABEL, VOUCHER_TRIGGER_LABEL, formatVoucherRule } from "@/lib/voucher";
import {
  VOUCHER_DESCRIPTION_MAX,
  VOUCHER_NAME_MAX,
  diffVoucherPayload,
  payloadFromVoucher,
  toCreateVoucherBody,
  toVoucherDefaults,
  toVoucherPayload,
  voucherFormSchema,
  type VoucherFormInput,
  type VoucherFormValues,
} from "@/lib/validations/voucher";
import { ProductSelect, type ProductOption } from "@/components/admin/product-select";
import { VOUCHER_SCOPES, VOUCHER_TRIGGERS, type AdminVoucher, type VoucherScope } from "@/types/voucher";
import type { InventoryStore } from "@/types/inventory";

type Props =
  | { mode: "create"; isSuper: boolean; stores: InventoryStore[] }
  | { mode: "edit"; voucher: AdminVoucher };

/** Field yang bisa membawa error dari backend (`details`). */
const FIELDS = [
  "name",
  "description",
  "storeId",
  "productId",
  "valueType",
  "value",
  "maxDiscount",
  "minPurchase",
  "trigger",
  "triggerMinPurchase",
  "triggerOrderCount",
  "validDays",
  "expiresAt",
  "isActive",
] as const;

function toProductOption(voucher: AdminVoucher | null): ProductOption | null {
  if (!voucher?.product) return null;
  return { id: voucher.product.id, name: voucher.product.name, price: voucher.product.price, imageUrl: null };
}

/** Pratinjau aturan dari nilai form; null bila belum lengkap. */
function previewRule(v: VoucherFormInput) {
  const num = (s: string) => (/^\d+$/.test(s.trim()) ? Number(s) : null);
  const value = num(v.value);
  if (!value) return null;
  const rule = formatVoucherRule({
    valueType: v.valueType,
    value,
    maxDiscount: num(v.maxDiscount),
    minPurchase: num(v.minPurchase),
  });
  return `${rule} untuk ${VOUCHER_SCOPE_LABEL[v.scope].toLowerCase()}`;
}

/** Form tambah / edit voucher. Field yang tampil mengikuti jenis voucher dan pemicunya. */
export function VoucherFormDialog(props: Props) {
  const voucher = props.mode === "edit" ? props.voucher : null;
  const isSuper = props.mode === "create" && props.isSuper;
  const stores = props.mode === "create" ? props.stores : [];

  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [product, setProduct] = useState<ProductOption | null>(toProductOption(voucher));

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm<VoucherFormInput, unknown, VoucherFormValues>({
    resolver: zodResolver(voucherFormSchema),
    defaultValues: toVoucherDefaults(voucher),
  });

  const values = useWatch({ control }) as VoucherFormInput;
  const scope = values.scope;
  const isPercent = values.valueType === "PERCENTAGE";
  const trigger = values.trigger;
  const preview = previewRule(values);

  function open() {
    reset(toVoucherDefaults(voucher));
    setProduct(toProductOption(voucher));
    setServerError(null);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  function changeScope(next: VoucherScope) {
    setValue("scope", next);
    // Error milik jenis sebelumnya tidak relevan lagi.
    clearErrors();
  }

  function changeProduct(next: ProductOption | null) {
    setProduct(next);
    setValue("productId", next?.id ?? "", { shouldDirty: true, shouldValidate: Boolean(next) });
  }

  async function onSubmit(v: VoucherFormValues) {
    setServerError(null);
    try {
      if (props.mode === "create") {
        await api.post("/admin/vouchers", toCreateVoucherBody(v, isSuper));
      } else {
        const changes = diffVoucherPayload(toVoucherPayload(v), payloadFromVoucher(props.voucher));
        if (Object.keys(changes).length === 0) return close();
        await api.patch(`/admin/vouchers/${props.voucher.id}`, changes);
      }
      close();
      router.refresh();
    } catch (error) {
      // Error per field dari backend, mis. nominal ≥ harga produk atau kedaluwarsa di masa lalu.
      const details = getFieldErrors(error);
      let hasFieldError = false;
      for (const field of FIELDS) {
        const message = details[field]?.[0];
        if (message) {
          setError(field, { message }, { shouldFocus: !hasFieldError });
          hasFieldError = true;
        }
      }
      if (!hasFieldError) setServerError(getErrorMessage(error, "Gagal menyimpan voucher"));
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 aria-invalid:border-red-400 disabled:bg-slate-50";
  const labelClass = "mb-1 block text-sm font-medium";
  const required = <span className="text-red-500">*</span>;
  const optional = <span className="font-normal text-slate-500">(opsional)</span>;
  const errorId = (field: string) => `${uid}-${field}-error`;
  const errorText = (field: keyof VoucherFormInput) => {
    const message = errors[field]?.message;
    return message ? (
      <p id={errorId(field)} className="mt-1 text-xs text-red-600">
        {message}
      </p>
    ) : null;
  };
  const a11y = (field: keyof VoucherFormInput, hintId?: string) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": [hintId, errors[field] ? errorId(field) : null].filter(Boolean).join(" ") || undefined,
  });

  /** Input angka dengan prefix "Rp", suffix "%", atau satuan lain. */
  const numberInput = (
    field: "value" | "maxDiscount" | "minPurchase" | "triggerMinPurchase" | "triggerOrderCount" | "validDays",
    unit: "rupiah" | "percent" | "days" | "qty",
    hintId?: string,
  ) => (
    <div className="relative">
      {unit === "rupiah" && (
        <span className="pointer-events-none absolute left-3 top-2 text-sm text-slate-500">Rp</span>
      )}
      <input
        id={`${uid}-${field}`}
        {...register(field)}
        inputMode="numeric"
        autoComplete="off"
        {...a11y(field, hintId)}
        className={`${inputClass} tabular-nums ${unit === "rupiah" ? "pl-10" : ""} ${unit === "percent" ? "pr-8" : ""} ${unit === "days" ? "pr-14" : ""}`}
      />
      {unit === "percent" && (
        <span className="pointer-events-none absolute right-3 top-2 text-sm text-slate-500">%</span>
      )}
      {unit === "days" && (
        <span className="pointer-events-none absolute right-3 top-2 text-sm text-slate-500">hari</span>
      )}
    </div>
  );

  const storeLabel = voucher ? (voucher.store?.name ?? "Semua toko") : null;

  return (
    <>
      {props.mode === "create" ? (
        <button
          type="button"
          onClick={open}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Plus className="size-4" />
          Tambah Voucher
        </button>
      ) : (
        <button
          type="button"
          onClick={open}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          aria-label={`Edit voucher ${props.voucher.name}`}
        >
          <Pencil className="size-3.5" />
          Edit
        </button>
      )}

      <dialog
        ref={dialogRef}
        onClick={(e) => e.target === dialogRef.current && close()}
        aria-labelledby={`${uid}-title`}
        className="m-auto w-full max-w-lg rounded-2xl bg-white p-0 text-left text-slate-900 shadow-xl backdrop:bg-slate-900/40"
      >
        <form
          onSubmit={(e) => handleSubmit(onSubmit)(e)}
          noValidate
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 id={`${uid}-title`} className="text-lg font-semibold">
                {props.mode === "create" ? "Tambah Voucher" : "Edit Voucher"}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                {storeLabel ? `Toko: ${storeLabel}` : "Waktu memakai zona WIB."}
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
              <legend className={labelClass}>Jenis voucher {required}</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {VOUCHER_SCOPES.map((option) => {
                  const checked = scope === option;
                  const locked = props.mode === "edit";
                  return (
                    <label
                      key={option}
                      className={`flex flex-col rounded-lg border p-3 text-sm has-focus-visible:outline-2 has-focus-visible:outline-emerald-500 ${
                        checked ? "border-emerald-500 bg-emerald-50" : "border-slate-200"
                      } ${locked ? (checked ? "" : "opacity-50") : "cursor-pointer hover:border-emerald-300"}`}
                    >
                      <input
                        type="radio"
                        name={`${uid}-scope`}
                        value={option}
                        checked={checked}
                        disabled={locked}
                        onChange={() => changeScope(option)}
                        className="sr-only"
                      />
                      <span className="font-medium">{VOUCHER_SCOPE_LABEL[option]}</span>
                      <span className="mt-0.5 text-xs text-slate-500">{VOUCHER_SCOPE_HINT[option]}</span>
                    </label>
                  );
                })}
              </div>
              {props.mode === "edit" && <p className="mt-1 text-xs text-slate-500">Jenis dan toko tidak dapat diubah.</p>}
            </fieldset>

            {isSuper && (
              <div>
                <label htmlFor={`${uid}-store`} className={labelClass}>
                  Toko
                </label>
                <select id={`${uid}-store`} {...register("storeId")} {...a11y("storeId")} className={inputClass}>
                  <option value="">Semua toko</option>
                  {stores.map((store) => (
                    <option key={store.id} value={store.id}>
                      {store.name}
                      {!store.isActive ? " (nonaktif)" : ""}
                    </option>
                  ))}
                </select>
                {errorText("storeId")}
              </div>
            )}

            <div>
              <label htmlFor={`${uid}-name`} className={labelClass}>
                Nama {required}
              </label>
              <input
                id={`${uid}-name`}
                {...register("name")}
                maxLength={VOUCHER_NAME_MAX}
                placeholder="mis. Hemat Ongkir"
                autoComplete="off"
                {...a11y("name")}
                className={inputClass}
              />
              {errorText("name")}
            </div>

            <div>
              <label htmlFor={`${uid}-description`} className={labelClass}>
                Deskripsi {optional}
              </label>
              <textarea
                id={`${uid}-description`}
                {...register("description")}
                rows={2}
                maxLength={VOUCHER_DESCRIPTION_MAX}
                {...a11y("description")}
                className={inputClass}
              />
              {errorText("description")}
            </div>

            {scope === "PRODUCT" && (
              <div>
                <label htmlFor={`${uid}-product`} className={labelClass}>
                  Produk {required}
                </label>
                <ProductSelect
                  id={`${uid}-product`}
                  value={product}
                  onChange={changeProduct}
                  invalid={Boolean(errors.productId)}
                  describedBy={errors.productId ? errorId("productId") : undefined}
                />
                {errorText("productId")}
              </div>
            )}

            <div className="space-y-3 rounded-lg border border-slate-200 p-3">
              <div>
                <span className={labelClass}>Jenis potongan {required}</span>
                <div className="inline-flex rounded-lg border border-slate-300 p-0.5" role="radiogroup" aria-label="Jenis potongan">
                  {(["PERCENTAGE", "NOMINAL"] as const).map((option) => (
                    <label
                      key={option}
                      className={`cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-emerald-500 ${
                        values.valueType === option ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <input type="radio" value={option} {...register("valueType")} className="sr-only" />
                      {option === "PERCENTAGE" ? "Persen (%)" : "Nominal (Rp)"}
                    </label>
                  ))}
                </div>
              </div>
              <div className={isPercent ? "grid gap-3 sm:grid-cols-2" : ""}>
                <div>
                  <label htmlFor={`${uid}-value`} className={labelClass}>
                    Potongan {required}
                  </label>
                  {numberInput("value", isPercent ? "percent" : "rupiah", `${uid}-value-hint`)}
                  {(isPercent || scope === "PRODUCT") && (
                    <p id={`${uid}-value-hint`} className="mt-1 text-xs text-slate-500">
                      {isPercent
                        ? "1–100%."
                        : product
                          ? `Harus lebih kecil dari harga produk (${formatRupiah(product.price)}).`
                          : "Harus lebih kecil dari harga produk."}
                    </p>
                  )}
                  {errorText("value")}
                </div>
                {isPercent && (
                  <div>
                    <label htmlFor={`${uid}-maxDiscount`} className={labelClass}>
                      Maksimal potongan {required}
                    </label>
                    {numberInput("maxDiscount", "rupiah")}
                    {errorText("maxDiscount")}
                  </div>
                )}
              </div>
              <div>
                <label htmlFor={`${uid}-minPurchase`} className={labelClass}>
                  Minimal belanja {optional}
                </label>
                {numberInput("minPurchase", "rupiah", `${uid}-min-hint`)}
                <p id={`${uid}-min-hint`} className="mt-1 text-xs text-slate-500">
                  Dihitung dari total belanja setelah diskon produk. Kosongkan bila tanpa syarat.
                </p>
                {errorText("minPurchase")}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-validDays`} className={labelClass}>
                  Berlaku setelah diterima {required}
                </label>
                {numberInput("validDays", "days")}
                {errorText("validDays")}
              </div>
              <div>
                <label htmlFor={`${uid}-expiresAt`} className={labelClass}>
                  Kedaluwarsa pada {optional}
                </label>
                <div className="flex gap-2">
                  <input
                    id={`${uid}-expiresAt`}
                    type="datetime-local"
                    {...register("expiresAt")}
                    {...a11y("expiresAt")}
                    className={inputClass}
                  />
                  {values.expiresAt && (
                    <button
                      type="button"
                      onClick={() => setValue("expiresAt", "", { shouldDirty: true })}
                      className="shrink-0 rounded-lg border border-slate-300 px-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Kosongkan
                    </button>
                  )}
                </div>
                {errorText("expiresAt")}
              </div>
              <p className="text-xs text-slate-500 sm:col-span-2">
                Voucher milik pembeli berakhir di tanggal mana yang lebih dulu.
              </p>
            </div>

            <div className="space-y-3 rounded-lg border border-slate-200 p-3">
              <div>
                <label htmlFor={`${uid}-trigger`} className={labelClass}>
                  Pemicu {required}
                </label>
                <select id={`${uid}-trigger`} {...register("trigger")} {...a11y("trigger")} className={inputClass}>
                  {VOUCHER_TRIGGERS.map((option) => (
                    <option key={option} value={option}>
                      {VOUCHER_TRIGGER_LABEL[option]}
                    </option>
                  ))}
                </select>
                {errorText("trigger")}
              </div>
              {trigger === "MIN_PURCHASE_REWARD" && (
                <div>
                  <label htmlFor={`${uid}-triggerMinPurchase`} className={labelClass}>
                    Diberikan setelah belanja minimal {required}
                  </label>
                  {numberInput("triggerMinPurchase", "rupiah")}
                  {errorText("triggerMinPurchase")}
                </div>
              )}
              {trigger === "ORDER_COUNT_REWARD" && (
                <div>
                  <label htmlFor={`${uid}-triggerOrderCount`} className={labelClass}>
                    Diberikan setelah jumlah pesanan {required}
                  </label>
                  {numberInput("triggerOrderCount", "qty")}
                  {errorText("triggerOrderCount")}
                </div>
              )}
            </div>

            <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm">
              <input type="checkbox" {...register("isActive")} className="mt-0.5 size-4 shrink-0 rounded border-slate-300 accent-emerald-600" />
              <span>
                Voucher aktif
                <span className="block text-xs text-slate-500">Voucher nonaktif tidak bisa dipakai pembeli.</span>
              </span>
            </label>

            {preview && (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
                Ringkasan: <span className="font-medium text-slate-900">{preview}</span>
              </p>
            )}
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
