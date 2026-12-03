import { Suspense } from "react";
import type { Metadata } from "next";
import { Leaf } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Masuk | Nuvora" };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Leaf className="size-5" />
          </span>
          <h1 className="text-xl font-semibold">Masuk ke Nuvora</h1>
          <p className="mt-1 text-sm text-slate-500">Gunakan email dan password akun Anda</p>
        </div>
        {/* useSearchParams di LoginForm butuh Suspense */}
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
