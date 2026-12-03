import { Construction } from "lucide-react";

/** Placeholder untuk halaman admin yang belum dikerjakan. */
export function ComingSoon({ note }: { note?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <Construction className="mb-3 size-8 text-slate-400" />
      <p className="font-medium">Halaman ini belum dibuat</p>
      {note && <p className="mt-1 max-w-md text-sm text-slate-500">{note}</p>}
    </div>
  );
}
