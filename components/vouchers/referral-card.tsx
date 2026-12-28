import { CopyButton } from "@/components/vouchers/copy-button";

export function ReferralCard({ code }: { code: string }) {
  return (
    <section
      aria-labelledby="referral-title"
      className="flex flex-col gap-4 rounded-xl bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div>
        <h2 id="referral-title" className="font-semibold text-[#003C21]">
          Kode referral Anda
        </h2>
        <p className="mt-1 max-w-prose text-sm text-[#647067]">
          Bagikan kode ini. Teman yang mendaftar dengan kode Anda mendapat voucher belanja.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <code className="break-all font-mono text-lg font-semibold text-slate-900">{code}</code>
        <CopyButton text={code} label="kode referral" />
      </div>
    </section>
  );
}
