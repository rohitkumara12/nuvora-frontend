"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, Trash2, Upload, X } from "lucide-react";
import { api, getErrorMessage, getFieldErrors } from "@/lib/api";
import { IMAGE_ACCEPT, imageFileSchema } from "@/lib/validations/image";
import type { User } from "@/types/user";
import { Avatar } from "./avatar";

type Status = { ok: boolean; message: string } | null;

/** Pilih → preview → unggah foto profil. Validasi format & ukuran dilakukan sebelum upload. */
export function AvatarUpload({ user }: { user: User }) {
  const router = useRouter();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [, startTransition] = useTransition();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [removing, setRemoving] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const busy = progress !== null || removing;

  // Bebaskan memori object URL preview saat diganti / komponen dilepas.
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function clearSelection() {
    setFile(null);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function onSelect(e: React.ChangeEvent<HTMLInputElement>) {
    setStatus(null);
    const selected = e.target.files?.[0];
    if (!selected) return clearSelection();

    const result = imageFileSchema.safeParse(selected);
    if (!result.success) {
      clearSelection();
      setStatus({ ok: false, message: result.error.issues[0].message });
      return;
    }
    setFile(result.data);
    setPreview(URL.createObjectURL(result.data));
  }

  async function upload() {
    if (!file) return;
    setStatus(null);
    setProgress(0);

    const form = new FormData();
    form.append("avatar", file);
    try {
      const { data } = await api.patch<{ message: string }>("/auth/me/avatar", form, {
        onUploadProgress: (e) => e.total && setProgress(Math.round((e.loaded / e.total) * 100)),
      });
      clearSelection();
      setStatus({ ok: true, message: data.message });
      startTransition(() => router.refresh()); // perbarui foto di topbar
    } catch (error) {
      const message = getFieldErrors(error).avatar?.[0] ?? getErrorMessage(error, "Gagal mengunggah foto");
      setStatus({ ok: false, message });
    } finally {
      setProgress(null);
    }
  }

  async function remove() {
    setStatus(null);
    setRemoving(true);
    try {
      const { data } = await api.delete<{ message: string }>("/auth/me/avatar");
      setStatus({ ok: true, message: data.message });
      startTransition(() => router.refresh());
    } catch (error) {
      setStatus({ ok: false, message: getErrorMessage(error, "Gagal menghapus foto") });
    } finally {
      setRemoving(false);
    }
  }

  const btn = "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60";

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="relative">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- preview blob: lokal, tidak perlu optimasi next/image
          <img src={preview} alt="Preview foto profil" className="size-24 rounded-full object-cover ring-2 ring-emerald-500" />
        ) : (
          <Avatar user={user} className="size-24 text-3xl" />
        )}
        <label
          htmlFor={inputId}
          className="absolute -bottom-1 -right-1 flex size-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50"
          aria-label="Pilih foto"
        >
          <Camera className="size-4" />
        </label>
      </div>

      <div className="min-w-0 flex-1">
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={IMAGE_ACCEPT}
          onChange={onSelect}
          disabled={busy}
          className="sr-only"
        />

        {file ? (
          <>
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(0)} KB</p>
            {progress !== null && (
              <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full bg-emerald-600 transition-all" style={{ width: `${progress}%` }} />
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={upload} disabled={busy} className={`${btn} bg-emerald-600 text-white hover:bg-emerald-700`}>
                <Upload className="size-4" />
                {progress !== null ? `Mengunggah ${progress}%` : "Simpan foto"}
              </button>
              <button type="button" onClick={clearSelection} disabled={busy} className={`${btn} border border-slate-300 hover:bg-slate-50`}>
                <X className="size-4" />
                Batal
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-slate-600">Format .jpg, .jpeg, .png, atau .gif. Maksimal 1MB.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <label htmlFor={inputId} className={`${btn} cursor-pointer border border-slate-300 hover:bg-slate-50`}>
                <Upload className="size-4" />
                Pilih foto
              </label>
              {user.avatarUrl && (
                <button type="button" onClick={remove} disabled={busy} className={`${btn} border border-red-200 text-red-600 hover:bg-red-50`}>
                  <Trash2 className="size-4" />
                  {removing ? "Menghapus..." : "Hapus foto"}
                </button>
              )}
            </div>
          </>
        )}

        {status && (
          <p role={status.ok ? "status" : "alert"} className={`mt-2 text-sm ${status.ok ? "text-emerald-700" : "text-red-600"}`}>
            {status.message}
          </p>
        )}
      </div>
    </div>
  );
}
