import { ImageOff } from "lucide-react";

/** Foto produk berbentuk persegi, atau ikon placeholder jika belum ada foto. */
export function ProductThumb({ url, name, className = "size-12" }: { url: string | null; name: string; className?: string }) {
  if (!url) {
    return (
      <span className={`flex shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400 ${className}`}>
        <ImageOff className="size-1/3 min-h-4 min-w-4" aria-hidden />
        <span className="sr-only">Belum ada foto {name}</span>
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- URL bisa dari Supabase atau /api/uploads (dev)
    <img src={url} alt={name} className={`shrink-0 rounded-lg bg-slate-100 object-cover ${className}`} />
  );
}
