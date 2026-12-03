import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { KeyRound, LinkIcon } from "lucide-react";
import { getInvitation } from "@/lib/dal";
import { SetPasswordForm } from "@/components/auth/set-password-form";

export const metadata: Metadata = {
  title: "Buat Password | Nuvora",
  // Token ada di URL: jangan sampai terkirim ke situs lain lewat header Referer.
  referrer: "no-referrer",
  robots: { index: false },
};

export default function SetPasswordPage({ searchParams }: PageProps<"/set-password">) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        {/* searchParams baru diketahui saat request, jadi dibungkus Suspense */}
        <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-slate-100" />}>
          <InvitationContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function InvitationContent({ searchParams }: { searchParams: PageProps<"/set-password">["searchParams"] }) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    return <InvalidLink title="Link tidak valid" message="Buka link lengkap dari email undangan Anda." />;
  }

  const invitation = await getInvitation(token);
  if (invitation.status !== "valid") {
    return (
      <InvalidLink
        title={invitation.status === "expired" ? "Link sudah kedaluwarsa" : "Link tidak valid"}
        message={invitation.message}
      />
    );
  }

  return (
    <>
      <div className="mb-6 flex flex-col items-center text-center">
        <span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <KeyRound className="size-5" />
        </span>
        <h1 className="text-xl font-semibold">Buat password</h1>
        <p className="mt-1 text-sm text-slate-500">
          {invitation.name && `Halo ${invitation.name}! `}Buat password untuk akun{" "}
          <span className="font-medium text-slate-700">{invitation.email}</span>
        </p>
      </div>
      <SetPasswordForm token={token} email={invitation.email} />
    </>
  );
}

function InvalidLink({ title, message }: { title: string; message: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-red-100 text-red-600">
        <LinkIcon className="size-5" />
      </span>
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">{message}</p>
      <Link href="/login" className="mt-6 text-sm font-medium text-emerald-700 hover:underline">
        Ke halaman login
      </Link>
    </div>
  );
}
