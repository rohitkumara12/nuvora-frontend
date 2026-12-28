"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Power, PowerOff } from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import type { AdminVoucher } from "@/types/voucher";

type Props = { voucher: Pick<AdminVoucher, "id" | "name" | "isActive" | "status"> };

/** Konfirmasi menonaktifkan / mengaktifkan kembali voucher. Voucher yang sudah kedaluwarsa tidak punya tombol ini. */
export function ToggleVoucherDialog({ voucher }: Props) {
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (voucher.status === "expired") return null;

  const deactivate = voucher.isActive;

  function open() {
    setError(null);
    dialogRef.current?.showModal();
  }

  function close() {
    if (!saving) dialogRef.current?.close();
  }

  async function confirm() {
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/admin/vouchers/${voucher.id}`, { isActive: !voucher.isActive });
      dialogRef.current?.close();
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err, deactivate ? "Gagal menonaktifkan voucher" : "Gagal mengaktifkan voucher"));
    } finally {
      setSaving(false);
    }
  }

  const Icon = deactivate ? PowerOff : Power;

  return (
    <>
      <button
        type="button"
        onClick={open}
        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
          deactivate
            ? "border-amber-200 text-amber-800 hover:bg-amber-50"
            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
        }`}
        aria-label={`${deactivate ? "Nonaktifkan" : "Aktifkan"} voucher ${voucher.name}`}
      >
        <Icon className="size-3.5" />
        {deactivate ? "Nonaktifkan" : "Aktifkan"}
      </button>

      <dialog
        ref={dialogRef}
        onClick={(e) => e.target === dialogRef.current && close()}
        onCancel={(e) => saving && e.preventDefault()}
        role="alertdialog"
        aria-labelledby={`${uid}-title`}
        aria-describedby={`${uid}-desc`}
        className="m-auto w-full max-w-sm rounded-2xl bg-white p-0 text-left text-slate-900 shadow-xl backdrop:bg-slate-900/40"
      >
        <div className="p-6">
          <span
            className={`mb-3 flex size-11 items-center justify-center rounded-full ${
              deactivate ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
            }`}
          >
            <Icon className="size-5" />
          </span>

          <h2 id={`${uid}-title`} className="text-lg font-semibold">
            {deactivate ? "Nonaktifkan voucher?" : "Aktifkan voucher?"}
          </h2>
          <p id={`${uid}-desc`} className="mt-1 text-sm text-slate-600">
            Voucher <span className="font-medium text-slate-900">{voucher.name}</span>{" "}
            {deactivate
              ? "tidak bisa dipakai pembeli, termasuk yang sudah menerimanya. Anda bisa mengaktifkannya kembali kapan saja."
              : "bisa dipakai kembali oleh pembeli yang memilikinya."}
          </p>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={close}
              disabled={saving}
              autoFocus
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-60"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={confirm}
              disabled={saving}
              className={`rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-60 ${
                deactivate ? "bg-amber-700 hover:bg-amber-800" : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              {saving ? "Menyimpan..." : deactivate ? "Ya, nonaktifkan" : "Ya, aktifkan"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
