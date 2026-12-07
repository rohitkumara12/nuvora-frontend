"use client";

import { useCallback, useId, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { IMAGE_ACCEPT, IMAGE_MAX_SIZE, validateImageFile } from "@/lib/validations/image";

export type ExistingImage = { id: number; url: string };

/** Foto yang sudah tersimpan di server + file baru yang belum diunggah. */
export type MultiImageValue = { existing: ExistingImage[]; added: File[] };

type Props = {
  value: MultiImageValue;
  onChange: (value: MultiImageValue) => void;
  /** Dipanggil saat user selesai berinteraksi (untuk `onBlur` React Hook Form). */
  onBlur?: () => void;
  /** Jumlah foto maksimal (tersimpan + baru). */
  max: number;
  disabled?: boolean;
  /** Tandai merah, mis. jika form punya error di field ini. */
  invalid?: boolean;
  /** id elemen pesan error milik form, untuk aria-describedby. */
  describedBy?: string;
  /** Label aksesibel untuk input file. */
  label?: string;
};

type Rejection = { name: string; reason: string };

/** Kunci untuk mendeteksi file yang sama dipilih dua kali. */
const fileKey = (f: File) => `${f.name}|${f.size}|${f.lastModified}`;

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * Upload banyak foto dengan preview.
 * - Pilih lewat tombol atau seret & lepas (drag & drop) beberapa file sekaligus
 * - Validasi di browser sebelum masuk form: format, ukuran, isi file (magic bytes), duplikat, dan jumlah maksimal
 * - File yang ditolak dijelaskan satu per satu; file yang valid tetap ditambahkan
 * - Foto pertama ditandai "Utama"
 *
 * Validasi di sini hanya untuk kenyamanan; backend tetap memvalidasi ulang.
 */
export function MultiImageUpload({
  value,
  onChange,
  onBlur,
  max,
  disabled = false,
  invalid = false,
  describedBy,
  label = "Pilih foto",
}: Props) {
  const inputId = useId();
  const hintId = useId();
  const [rejections, setRejections] = useState<Rejection[]>([]);
  const [checking, setChecking] = useState(false);
  const [dragging, setDragging] = useState(false);

  const { existing, added } = value;
  const total = existing.length + added.length;
  const remaining = max - total;
  const busy = disabled || checking;

  async function addFiles(files: File[]) {
    if (files.length === 0) return;
    setRejections([]);
    setChecking(true);

    try {
      const results = await Promise.all(files.map(async (file) => ({ file, error: await validateImageFile(file) })));

      const seen = new Set(added.map(fileKey));
      const accepted: File[] = [];
      const rejected: Rejection[] = [];

      for (const { file, error } of results) {
        if (error) rejected.push({ name: file.name, reason: error });
        else if (seen.has(fileKey(file))) rejected.push({ name: file.name, reason: "Sudah dipilih" });
        else if (accepted.length >= remaining) rejected.push({ name: file.name, reason: `Melebihi batas ${max} foto` });
        else {
          accepted.push(file);
          seen.add(fileKey(file));
        }
      }

      setRejections(rejected);
      if (accepted.length) onChange({ existing, added: [...added, ...accepted] });
    } finally {
      setChecking(false);
      onBlur?.();
    }
  }

  function removeExisting(id: number) {
    onChange({ existing: existing.filter((img) => img.id !== id), added });
    onBlur?.();
  }

  function removeAdded(index: number) {
    onChange({ existing, added: added.filter((_, i) => i !== index) });
    onBlur?.();
  }

  const tiles = [
    ...existing.map((img) => ({ kind: "existing" as const, key: `e-${img.id}`, img })),
    ...added.map((file, index) => ({ kind: "added" as const, key: `a-${fileKey(file)}`, file, index })),
  ];

  return (
    <div>
      {tiles.length > 0 && (
        <ul className="mb-2 grid grid-cols-3 gap-2" aria-label="Foto terpilih">
          {tiles.map((tile, i) => {
            const name = tile.kind === "existing" ? `Foto ${i + 1}` : tile.file.name;
            return (
              <li key={tile.key} className="group relative aspect-square overflow-hidden rounded-lg bg-slate-100">
                {tile.kind === "existing" ? (
                  // eslint-disable-next-line @next/next/no-img-element -- URL bisa dari Supabase atau /api/uploads (dev)
                  <img src={tile.img.url} alt={name} className="size-full object-cover" />
                ) : (
                  <FilePreview file={tile.file} alt={name} />
                )}

                <div className="absolute left-1 top-1 flex gap-1">
                  {i === 0 && <Badge className="bg-emerald-600">Utama</Badge>}
                  {tile.kind === "added" && <Badge className="bg-slate-900/70">Baru</Badge>}
                </div>
                {tile.kind === "added" && (
                  <span className="absolute inset-x-0 bottom-0 truncate bg-linear-to-t from-slate-900/70 px-1.5 pb-1 pt-3 text-[10px] text-white">
                    {formatSize(tile.file.size)}
                  </span>
                )}

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => (tile.kind === "existing" ? removeExisting(tile.img.id) : removeAdded(tile.index))}
                  aria-label={`Hapus ${name}`}
                  className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {remaining > 0 && (
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            if (!busy) setDragging(true);
          }}
          onDragLeave={(e) => {
            // Abaikan dragleave saat kursor pindah ke elemen anak di dalam area ini.
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!busy) void addFiles(Array.from(e.dataTransfer.files));
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors has-focus-visible:ring-2 has-focus-visible:ring-emerald-500/40 ${
            dragging
              ? "border-emerald-500 bg-emerald-50 text-emerald-700"
              : invalid
                ? "border-red-300 text-slate-500 hover:border-red-400"
                : "border-slate-300 text-slate-500 hover:border-emerald-500 hover:text-emerald-700"
          } ${busy ? "pointer-events-none opacity-60" : ""}`}
        >
          {checking ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          <span className="text-sm font-medium">
            {checking ? "Memeriksa file..." : dragging ? "Lepaskan untuk menambahkan" : "Pilih atau seret foto ke sini"}
          </span>
          <span id={hintId} className="text-xs text-slate-400">
            .jpg, .jpeg, .png, .gif · maks {formatSize(IMAGE_MAX_SIZE)}/foto · sisa {remaining} foto
          </span>
          <input
            id={inputId}
            type="file"
            accept={IMAGE_ACCEPT}
            multiple
            disabled={busy}
            aria-label={label}
            aria-invalid={invalid}
            aria-describedby={[hintId, describedBy].filter(Boolean).join(" ")}
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = ""; // supaya file yang sama bisa dipilih lagi setelah dihapus
              void addFiles(files);
            }}
            className="sr-only"
          />
        </label>
      )}

      <p className="mt-2 text-xs tabular-nums text-slate-500" aria-live="polite">
        {total}/{max} foto{remaining === 0 && " · batas maksimal tercapai"}
      </p>

      {rejections.length > 0 && (
        <div role="alert" className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium">
              {rejections.length} file tidak ditambahkan:
            </p>
            <button
              type="button"
              onClick={() => setRejections([])}
              aria-label="Tutup pesan"
              className="-m-1 rounded p-1 hover:bg-red-100"
            >
              <X className="size-3.5" />
            </button>
          </div>
          <ul className="mt-1 space-y-0.5">
            {rejections.map((r, i) => (
              <li key={`${r.name}-${i}`} className="break-all">
                <span className="font-medium">{r.name}</span> — {r.reason}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium text-white ${className}`}>{children}</span>;
}

/** Preview file lokal. Object URL dibuat & dibebaskan lewat ref callback (React 19). */
function FilePreview({ file, alt }: { file: File; alt: string }) {
  const ref = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return;
      const url = URL.createObjectURL(file);
      img.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
  // eslint-disable-next-line @next/next/no-img-element -- src blob: diisi lewat ref
  return <img ref={ref} alt={alt} className="size-full object-cover" />;
}
