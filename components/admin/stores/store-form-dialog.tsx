"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, LocateFixed, Pencil, Plus, X } from "lucide-react";
import { api, getErrorMessage, getFieldErrors } from "@/lib/api";
import { formatCityName } from "@/lib/format";
import {
  COORDINATE_PATTERN,
  STORE_ADDRESS_MAX,
  STORE_MAX_DISTANCE_KM,
  STORE_NAME_MAX,
  storeFormSchema,
  type StoreFormInput,
  type StoreFormValues,
} from "@/lib/validations/store";
import type { AdminStore, CityOption } from "@/types/store";

type Props =
  | { mode: "create"; cities: CityOption[] }
  | { mode: "edit"; cities: CityOption[]; store: AdminStore };

const FIELDS = [
  "name",
  "addressLine",
  "cityId",
  "latitude",
  "longitude",
  "maxDistanceKm",
  "isActive",
  "isMain",
] as const;

const DEFAULT_MAX_DISTANCE_KM = "10";

/**
 * Kota dikelompokkan per provinsi untuk <optgroup>. Urutan dari backend sudah provinsi → kota.
 * Dikelompokkan berdasarkan nama (bukan id) karena data seed bisa punya provinsi bernama sama dengan id berbeda.
 */
function groupByProvince(cities: CityOption[]) {
  const groups = new Map<string, CityOption[]>();
  for (const city of cities) {
    groups.set(city.province.name, [...(groups.get(city.province.name) ?? []), city]);
  }
  return [...groups].map(([name, list]) => ({ name, cities: list }));
}

function toDefaults(store: AdminStore | null): StoreFormInput {
  if (!store) {
    return {
      name: "",
      addressLine: "",
      cityId: "",
      latitude: "",
      longitude: "",
      maxDistanceKm: DEFAULT_MAX_DISTANCE_KM,
      isActive: true,
      isMain: false,
    };
  }
  return {
    name: store.name,
    addressLine: store.addressLine,
    cityId: String(store.city.id),
    latitude: String(store.latitude),
    longitude: String(store.longitude),
    maxDistanceKm: String(store.maxDistanceKm),
    isActive: store.isActive,
    isMain: store.isMain,
  };
}

/** Form tambah / edit toko dalam dialog. Hanya dirender untuk Super Admin. */
export function StoreFormDialog(props: Props) {
  const { cities } = props;
  const store = props.mode === "edit" ? props.store : null;
  const isCurrentMain = Boolean(store?.isMain);

  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState<string | null>(null);

  const defaults = toDefaults(store);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    control,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<StoreFormInput, unknown, StoreFormValues>({
    resolver: zodResolver(storeFormSchema),
    defaultValues: defaults,
  });

  const [isMain, latitude, longitude] = useWatch({ control, name: ["isMain", "latitude", "longitude"] });
  const hasCoordinates = COORDINATE_PATTERN.test(latitude.trim()) && COORDINATE_PATTERN.test(longitude.trim());

  function open() {
    reset(defaults);
    setServerError(null);
    setLocateError(null);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  function fillMyLocation() {
    if (!navigator.geolocation) {
      setLocateError("Browser tidak mendukung geolocation.");
      return;
    }
    setLocating(true);
    setLocateError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const options = { shouldDirty: true, shouldValidate: true };
        setValue("latitude", coords.latitude.toFixed(6), options);
        setValue("longitude", coords.longitude.toFixed(6), options);
        setLocating(false);
      },
      () => {
        setLocateError("Gagal mendapatkan lokasi. Periksa izin lokasi browser.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  async function onSubmit(values: StoreFormValues) {
    setServerError(null);
    try {
      if (props.mode === "create") {
        await api.post("/admin/stores", values);
      } else {
        // Kirim hanya field yang diubah.
        const changes: Partial<StoreFormValues> = {};
        for (const field of FIELDS) {
          if (dirtyFields[field]) Object.assign(changes, { [field]: values[field] });
        }
        if (Object.keys(changes).length === 0) return close();

        await api.patch(`/admin/stores/${store!.id}`, changes);
      }
      close();
      router.refresh(); // muat ulang tabel dari server
    } catch (error) {
      // Error per field dari backend, mis. "Nama toko sudah digunakan".
      const details = getFieldErrors(error);
      let hasFieldError = false;
      for (const field of FIELDS) {
        const message = details[field]?.[0];
        if (message) {
          setError(field, { message }, { shouldFocus: true });
          hasFieldError = true;
        }
      }
      if (!hasFieldError) setServerError(getErrorMessage(error, "Gagal menyimpan toko"));
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 aria-invalid:border-red-400 disabled:bg-slate-50";
  const checkboxClass = "mt-0.5 size-4 shrink-0 rounded border-slate-300 accent-emerald-600";
  const errorText = (id: string, message?: string) =>
    message ? (
      <p id={id} className="mt-1 text-xs text-red-600">
        {message}
      </p>
    ) : null;

  return (
    <>
      {props.mode === "create" ? (
        <button
          type="button"
          onClick={open}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Plus className="size-4" />
          Tambah Toko
        </button>
      ) : (
        <button
          type="button"
          onClick={open}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          aria-label={`Edit toko ${store!.name}`}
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
                {props.mode === "create" ? "Tambah Toko" : "Edit Toko"}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Lokasi dan radius dipakai untuk menentukan toko terdekat bagi pembeli.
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
            <div>
              <label htmlFor={`${uid}-name`} className="mb-1 block text-sm font-medium">
                Nama <span className="text-red-500">*</span>
              </label>
              <input
                id={`${uid}-name`}
                {...register("name")}
                maxLength={STORE_NAME_MAX}
                placeholder="mis. Nuvora FreshHub BSD"
                autoComplete="off"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? `${uid}-name-error` : undefined}
                className={inputClass}
              />
              {errorText(`${uid}-name-error`, errors.name?.message)}
            </div>

            <div>
              <label htmlFor={`${uid}-address`} className="mb-1 block text-sm font-medium">
                Alamat <span className="text-red-500">*</span>
              </label>
              <textarea
                id={`${uid}-address`}
                {...register("addressLine")}
                rows={2}
                maxLength={STORE_ADDRESS_MAX}
                placeholder="Nama jalan, nomor, kelurahan, kecamatan"
                aria-invalid={Boolean(errors.addressLine)}
                aria-describedby={errors.addressLine ? `${uid}-address-error` : undefined}
                className={`${inputClass} resize-none`}
              />
              {errorText(`${uid}-address-error`, errors.addressLine?.message)}
            </div>

            <div>
              <label htmlFor={`${uid}-city`} className="mb-1 block text-sm font-medium">
                Kota <span className="text-red-500">*</span>
              </label>
              <select
                id={`${uid}-city`}
                {...register("cityId")}
                disabled={cities.length === 0}
                aria-invalid={Boolean(errors.cityId)}
                aria-describedby={errors.cityId ? `${uid}-city-error` : undefined}
                className={inputClass}
              >
                <option value="">Pilih kota</option>
                {groupByProvince(cities).map((group) => (
                  <optgroup key={group.name} label={group.name}>
                    {group.cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {formatCityName(city)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {cities.length === 0 && <p className="mt-1 text-xs text-slate-500">Belum ada data kota di database.</p>}
              {errorText(`${uid}-city-error`, errors.cityId?.message)}
            </div>

            <fieldset>
              <legend className="mb-1 text-sm font-medium">
                Koordinat <span className="text-red-500">*</span>
              </legend>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={`${uid}-lat`} className="mb-1 block text-xs text-slate-500">
                    Latitude
                  </label>
                  <input
                    id={`${uid}-lat`}
                    {...register("latitude")}
                    inputMode="decimal"
                    placeholder="-6.200000"
                    autoComplete="off"
                    aria-invalid={Boolean(errors.latitude)}
                    aria-describedby={errors.latitude ? `${uid}-lat-error` : undefined}
                    className={`${inputClass} tabular-nums`}
                  />
                  {errorText(`${uid}-lat-error`, errors.latitude?.message)}
                </div>
                <div>
                  <label htmlFor={`${uid}-lng`} className="mb-1 block text-xs text-slate-500">
                    Longitude
                  </label>
                  <input
                    id={`${uid}-lng`}
                    {...register("longitude")}
                    inputMode="decimal"
                    placeholder="106.816666"
                    autoComplete="off"
                    aria-invalid={Boolean(errors.longitude)}
                    aria-describedby={errors.longitude ? `${uid}-lng-error` : undefined}
                    className={`${inputClass} tabular-nums`}
                  />
                  {errorText(`${uid}-lng-error`, errors.longitude?.message)}
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                <button
                  type="button"
                  onClick={fillMyLocation}
                  disabled={locating}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                >
                  <LocateFixed className="size-3.5" />
                  {locating ? "Mencari lokasi..." : "Pakai lokasi saya"}
                </button>
                {hasCoordinates && (
                  <a
                    href={`https://www.google.com/maps?q=${latitude.trim()},${longitude.trim()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                  >
                    Cek di Google Maps
                    <ExternalLink className="size-3" aria-hidden />
                  </a>
                )}
              </div>
              {locateError && <p className="mt-1 text-xs text-red-600">{locateError}</p>}
            </fieldset>

            <div>
              <label htmlFor={`${uid}-radius`} className="mb-1 block text-sm font-medium">
                Radius layanan <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  id={`${uid}-radius`}
                  {...register("maxDistanceKm")}
                  inputMode="numeric"
                  autoComplete="off"
                  aria-invalid={Boolean(errors.maxDistanceKm)}
                  aria-describedby={`${uid}-radius-hint${errors.maxDistanceKm ? ` ${uid}-radius-error` : ""}`}
                  className={`${inputClass.replace("w-full", "w-28")} tabular-nums`}
                />
                <span className="text-sm text-slate-500">km</span>
              </div>
              <p id={`${uid}-radius-hint`} className="mt-1 text-xs text-slate-500">
                Pembeli di luar radius ini tidak bisa dilayani toko ini (maks. {STORE_MAX_DISTANCE_KM} km).
              </p>
              {errorText(`${uid}-radius-error`, errors.maxDistanceKm?.message)}
            </div>

            <div className="space-y-3 rounded-lg border border-slate-200 p-3">
              {/* Toko utama selalu aktif: checkbox aktif dikunci (tidak di-register, nilainya tetap true di form). */}
              {isMain ? (
                <label className="flex items-start gap-2 text-sm text-slate-500">
                  <input type="checkbox" checked disabled className={checkboxClass} />
                  <span>
                    Toko aktif
                    <span className="block text-xs">Toko utama selalu aktif.</span>
                  </span>
                </label>
              ) : (
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" {...register("isActive")} className={checkboxClass} />
                  <span>
                    Toko aktif
                    <span className="block text-xs text-slate-500">
                      Toko nonaktif tidak dipilih untuk pembeli dan tidak bisa diberi store admin baru.
                    </span>
                  </span>
                </label>
              )}
              {errorText(`${uid}-active-error`, errors.isActive?.message)}

              {isCurrentMain ? (
                <label className="flex items-start gap-2 text-sm text-slate-500">
                  <input type="checkbox" checked disabled className={checkboxClass} />
                  <span>
                    Toko utama
                    <span className="block text-xs">
                      Untuk mengganti toko utama, jadikan toko lain sebagai toko utama.
                    </span>
                  </span>
                </label>
              ) : (
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    {...register("isMain", {
                      // Toko utama harus aktif.
                      onChange: (e) => e.target.checked && setValue("isActive", true, { shouldDirty: true }),
                    })}
                    className={checkboxClass}
                  />
                  <span>
                    Jadikan toko utama
                    <span className="block text-xs text-slate-500">
                      {isMain
                        ? "Toko utama saat ini akan diganti dengan toko ini."
                        : "Dipakai untuk pembeli yang belum memilih lokasi."}
                    </span>
                  </span>
                </label>
              )}
              {errorText(`${uid}-main-error`, errors.isMain?.message)}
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
