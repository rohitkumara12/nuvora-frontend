import { Store } from "lucide-react";

/** Store admin yang belum ditugaskan ke toko, atau belum ada toko sama sekali. */
export function NoStoreNotice({
  message,
  hint = "Hubungi Super Admin agar akun Anda ditugaskan ke toko.",
}: {
  message: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
      <Store className="mb-3 size-8 text-slate-400" />
      <p className="text-sm font-medium text-slate-900">{message}</p>
      <p className="mt-1 text-sm text-slate-500">{hint}</p>
    </div>
  );
}
