"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

type CopyState = "idle" | "copied" | "failed";

const LABEL: Record<CopyState, string> = { idle: "Salin", copied: "Tersalin", failed: "Gagal menyalin" };

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed"); // izin clipboard ditolak, atau halaman dibuka tanpa HTTPS
    }
  }

  const Icon = state === "copied" ? Check : Copy;
  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#003C21] px-4 text-sm font-semibold text-white hover:bg-[#00552F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003C21]"
    >
      <Icon className="size-4" aria-hidden />
      <span aria-live="polite">{LABEL[state]}</span>
      <span className="sr-only">{label}</span>
    </button>
  );
}
