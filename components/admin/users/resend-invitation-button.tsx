"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";

/** Kirim link aktivasi baru untuk store admin yang belum membuat password. */
export function ResendInvitationButton({ userId, email }: { userId: string; email: string }) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  async function resend() {
    setSending(true);
    setResult(null);
    try {
      const { data } = await api.post<{ message: string }>(`/admin/users/${userId}/resend-invitation`);
      setResult({ ok: true, message: data.message });
      startTransition(() => router.refresh()); // perbarui tanggal kedaluwarsa di tabel
    } catch (error) {
      setResult({ ok: false, message: getErrorMessage(error, "Gagal mengirim ulang undangan") });
    } finally {
      setSending(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={resend}
        disabled={sending}
        aria-label={`Kirim ulang undangan ke ${email}`}
        className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
      >
        <Send className="size-3.5" />
        {sending ? "Mengirim..." : "Kirim ulang undangan"}
      </button>
      {result && (
        <span role="status" className={`text-xs ${result.ok ? "text-emerald-700" : "text-red-600"}`}>
          {result.ok ? "Undangan terkirim" : result.message}
        </span>
      )}
    </span>
  );
}
