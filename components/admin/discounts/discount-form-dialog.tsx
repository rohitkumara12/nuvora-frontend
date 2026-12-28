"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, X } from "lucide-react";
import { api, getErrorMessage, getFieldErrors } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import { DISCOUNT_TYPE_HINT, DISCOUNT_TYPE_LABEL, formatDiscountRule } from "@/lib/discount";
import {
  DISCOUNT_NAME_MAX,
  diffDiscountPayload,
  discountFormSchema,
  payloadFromDiscount,
  toCreateDiscountBody,
  toDiscountDefaults,
  toDiscountPayload,
  type DiscountFormInput,
  type DiscountFormValues,
} from "@/lib/validations/discount";
import { ProductSelect, type ProductOption } from "@/components/admin/product-select";
import { DISCOUNT_TYPES, type AdminDiscount, type DiscountType } from "@/types/discount";
import type { InventoryStore } from "@/types/inventory";

type Props =
  | { mode: "create"; isSuper: boolean; stores: InventoryStore[] }
  | { mode: "edit"; discount: AdminDiscount };

/** Field yang bisa membawa error dari backend (`details`). */
const FIELDS = [
  "name",
  "storeId",
  "productId",
  "valueType",
  "value",
  "minPurchase",
  "maxDiscount",
  "buyQty",
  "freeQty",
  "startAt",
  "endAt",
  "isActive",
] as const;

function toProductOption(discount: AdminDiscount | null): ProductOption | null {
  if (!discount?.product) return null;
  return { id: discount.product.id, name: discount.product.name, price: discount.product.price, imageUrl: null };
}

/** Pratinjau aturan dari nilai form yang sedang diisi; null bila belum lengkap. */
function previewRule(v: DiscountFormInput) {
  const num = (s: string) => (/^\d+$/.test(s.trim()) ? Number(s) : null);
  const rule = {
    type: v.type,
    valueType: v.valueType,
    value: num(v.value),
    minPurchase: num(v.minPurchase),
    maxDiscount: num(v.maxDiscount),
    buyQty: num(v.buyQty),
    freeQty: num(v.freeQty),
  };
  if (v.type === "BUY_X_GET_Y") return rule.buyQty && rule.freeQty ? formatDiscountRule(rule) : null;
  if (!rule.value) return null;
  if (v.type === "MIN_PURCHASE" && !rule.minPurchase) return null;
  return formatDiscountRule(rule);
}

/** Form tambah / edit diskon. Field yang tampil mengikuti tipe diskon. */
export function DiscountFormDialog(props: Props) {
  const discount = props.mode === "edit" ? props.discount : null;
  const isSuper = props.mode === "create" && props.isSuper;
  const stores = props.mode === "create" ? props.stores : [];

  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [product, setProduct] = useState<ProductOption | null>(toProductOption(discount));

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DiscountFormInput, unknown, DiscountFormValues>({
    resolver: zodResolver(discountFormSchema),
    // Nilai sebenarnya diisi saat dialog dibuka (memakai waktu sekarang).
    defaultValues: toDiscountDefaults(discount),
  });

  const values = useWatch({ control }) as DiscountFormInput;
  const type = values.type;
  const valueType = values.valueType;
  const isPercent = valueType === "PERCENTAGE";
  const preview = previewRule(values);

  function open() {
    const defaults = toDiscountDefaults(discount);
    // Super admin dengan satu toko: langsung terpilih.
    if (isSuper && stores.length === 1) defaults.storeId = stores[0].id;
    reset(defaults);
    setProduct(toProductOption(discount));
    setServerError(null);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  function changeType(next: DiscountType) {
    setValue("type", next);
    // Error milik tipe sebelumnya tidak relevan lagi.
    clearErrors();
  }

  function changeProduct(next: ProductOption | null) {
    setProduct(next);
    setValue("productId", next?.id ?? "", { shouldDirty: true, shouldValidate: Boolean(next) });
  }

  async function onSubmit(v: DiscountFormValues) {
    setServerError(null);
    if (isSuper && !v.storeId) {
      setError("storeId", { message: "Pilih toko" }, { shouldFocus: true });
      return;
    }
    try {
      if (props.mode === "create") {
        await api.post("/admin/discounts", toCreateDiscountBody(v, isSuper));
      } else {
        const changes = diffDiscountPayload(toDiscountPayload(v), payloadFromDiscount(props.discount));
        if (Object.keys(changes).length === 0) return close();
        await api.patch(`/admin/discounts/${props.discount.id}`, changes);
      }
      close();
      router.refresh();
    } catch (error) {
      // Error per field dari backend, mis. periode bertabrakan (409) atau nominal ≥ harga produk.
      const details = getFieldErrors(error);
      let hasFieldError = false;
      for (const field of FIELDS) {
        const message = details[field]?.[0];
        if (message) {
          setError(field, { message }, { shouldFocus: !hasFieldError });
          hasFieldError = true;
        }
      }
      if (!hasFieldError) setServerError(getErrorMessage(error, "Gagal menyimpan diskon"));
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 aria-invalid:border-red-400 disabled:bg-slate-50";
  const labelClass = "mb-1 block text-sm font-medium";
  const required = <span className="text-red-500">*</span>;
  const errorId = (field: string) => `${uid}-${field}-error`;
  const errorText = (field: keyof DiscountFormInput) => {
    const message = errors[field]?.message;
    return message ? (
      <p id={errorId(field)} className="mt-1 text-xs text-red-600">
        {message}
      </p>
    ) : null;
  };
  /** Props aksesibilitas untuk input yang bisa error. */
  const a11y = (field: keyof DiscountFormInput, hintId?: string) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": [hintId, errors[field] ? errorId(field) : null].filter(Boolean).join(" ") || undefined,
  });

  /** Input angka dengan prefix "Rp" atau suffix "%". */
  const numberInput = (
    field: "value" | "minPurchase" | "maxDiscount" | "buyQty" | "freeQty",
    unit: "rupiah" | "percent" | "qty",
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
        className={`${inputClass} tabular-nums ${unit === "rupiah" ? "pl-10" : ""} ${unit === "percent" ? "pr-8" : ""}`}
      />
      {unit === "percent" && (
        <span className="pointer-events-none absolute right-3 top-2 text-sm text-slate-500">%</span>
      )}
    </div>
  );

  const valueTypeSelect = (
    <div>
      <span className={labelClass}>Jenis potongan {required}</span>
      <div className="inline-flex rounded-lg border border-slate-300 p-0.5" role="radiogroup" aria-label="Jenis potongan">
        {(["PERCENTAGE", "NOMINAL"] as const).map((option) => (
          <label
            key={option}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-emerald-500 ${
              valueType === option ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <input type="radio" value={option} {...register("valueType")} className="sr-only" />
            {option === "PERCENTAGE" ? "Persen (%)" : "Nominal (Rp)"}
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {props.mode === "create" ? (
        <button
          type="button"
          onClick={open}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Plus className="size-4" />
          Tambah Diskon
        </button>
      ) : (
        <button
          type="button"
          onClick={open}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          aria-label={`Edit diskon ${props.discount.name}`}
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
                {props.mode === "create" ? "Tambah Diskon" : "Edit Diskon"}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                {props.mode === "edit" ? `Toko: ${props.discount.store.name}` : "Waktu memakai zona WIB."}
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
              <legend className={labelClass}>Tipe diskon {required}</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {DISCOUNT_TYPES.map((option) => {
                  const checked = type === option;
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
                        name={`${uid}-type`}
                        value={option}
                        checked={checked}
                        disabled={locked}
                        onChange={() => changeType(option)}
                        className="sr-only"
                      />
                      <span className="font-medium">{DISCOUNT_TYPE_LABEL[option]}</span>
                      <span className="mt-0.5 text-xs text-slate-500">{DISCOUNT_TYPE_HINT[option]}</span>
                    </label>
                  );
                })}
              </div>
              {props.mode === "edit" && <p className="mt-1 text-xs text-slate-500">Tipe tidak dapat diubah.</p>}
            </fieldset>

            {isSuper && (
              <div>
                <label htmlFor={`${uid}-store`} className={labelClass}>
                  Toko {required}
                </label>
                <select id={`${uid}-store`} {...register("storeId")} {...a11y("storeId")} className={inputClass}>
                  <option value="">Pilih toko</option>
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
                maxLength={DISCOUNT_NAME_MAX}
                placeholder="mis. Promo Akhir Tahun"
                autoComplete="off"
                {...a11y("name")}
                className={inputClass}
              />
              {errorText("name")}
            </div>

            {type !== "MIN_PURCHASE" && (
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

            {type === "DIRECT" && (
              <div className="space-y-3 rounded-lg border border-slate-200 p-3">
                {valueTypeSelect}
                <div>
                  <label htmlFor={`${uid}-value`} className={labelClass}>
                    Potongan per produk {required}
                  </label>
                  {numberInput("value", isPercent ? "percent" : "rupiah", `${uid}-value-hint`)}
                  <p id={`${uid}-value-hint`} className="mt-1 text-xs text-slate-500">
                    {isPercent
                      ? "1–100%."
                      : product
                        ? `Harus lebih kecil dari harga produk (${formatRupiah(product.price)}).`
                        : "Harus lebih kecil dari harga produk."}
                  </p>
                  {errorText("value")}
                </div>
              </div>
            )}

            {type === "MIN_PURCHASE" && (
              <div className="space-y-3 rounded-lg border border-slate-200 p-3">
                <div>
                  <label htmlFor={`${uid}-minPurchase`} className={labelClass}>
                    Minimal belanja {required}
                  </label>
                  {numberInput("minPurchase", "rupiah", `${uid}-min-hint`)}
                  <p id={`${uid}-min-hint`} className="mt-1 text-xs text-slate-500">
                    Dihitung dari total belanja setelah diskon produk.
                  </p>
                  {errorText("minPurchase")}
                </div>
                {valueTypeSelect}
                <div className={isPercent ? "grid gap-3 sm:grid-cols-2" : ""}>
                  <div>
                    <label htmlFor={`${uid}-value`} className={labelClass}>
                      Potongan {required}
                    </label>
                    {numberInput("value", isPercent ? "percent" : "rupiah")}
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
              </div>
            )}

            {type === "BUY_X_GET_Y" && (
              <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 p-3">
                <div>
                  <label htmlFor={`${uid}-buyQty`} className={labelClass}>
                    Jumlah beli {required}
                  </label>
                  {numberInput("buyQty", "qty")}
                  {errorText("buyQty")}
                </div>
                <div>
                  <label htmlFor={`${uid}-freeQty`} className={labelClass}>
                    Jumlah gratis {required}
                  </label>
                  {numberInput("freeQty", "qty")}
                  {errorText("freeQty")}
                </div>
                <p className="col-span-2 text-xs text-slate-500">
                  Produk gratis adalah produk yang sama dan dihitung dari jumlah di keranjang.
                </p>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-startAt`} className={labelClass}>
                  Mulai {required}
                </label>
                <input id={`${uid}-startAt`} type="datetime-local" {...register("startAt")} {...a11y("startAt")} className={inputClass} />
                {errorText("startAt")}
              </div>
              <div>
                <label htmlFor={`${uid}-endAt`} className={labelClass}>
                  Berakhir {required}
                </label>
                <input id={`${uid}-endAt`} type="datetime-local" {...register("endAt")} {...a11y("endAt")} className={inputClass} />
                {errorText("endAt")}
              </div>
            </div>

            <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm">
              <input type="checkbox" {...register("isActive")} className="mt-0.5 size-4 shrink-0 rounded border-slate-300 accent-emerald-600" />
              <span>
                Diskon aktif
                <span className="block text-xs text-slate-500">Diskon nonaktif tidak berlaku walau masih dalam periode.</span>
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
