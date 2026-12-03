"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api, getErrorMessage } from "@/lib/api";
import { ADMIN_ROLES, type User } from "@/types/user";

// Samakan dengan aturan password di backend (auth.schema.ts).
const schema = z
  .object({
    password: z
      .string()
      .min(8, "Password minimal 8 karakter")
      .max(72, "Password maksimal 72 karakter")
      .regex(/[a-zA-Z]/, "Password harus mengandung huruf")
      .regex(/[0-9]/, "Password harus mengandung angka"),
    confirmPassword: z.string().min(1, "Ulangi password"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Password tidak sama",
    path: ["confirmPassword"],
  });

type Values = z.infer<typeof schema>;

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

export function SetPasswordForm({ token, email }: { token: string; email: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  async function onSubmit({ password }: Values) {
    setServerError(null);
    try {
      // Backend langsung memasang cookie login, jadi user tidak perlu login ulang.
      const { data } = await api.post<{ data: User }>("/auth/set-password", { token, password });
      router.replace(ADMIN_ROLES.includes(data.data.role) ? "/admin" : "/");
      router.refresh();
    } catch (error) {
      setServerError(getErrorMessage(error, "Gagal menyimpan password, coba lagi"));
    }
  }

  return (
    <form onSubmit={(e) => handleSubmit(onSubmit)(e)} className="space-y-4" noValidate>
      {serverError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {serverError}
        </p>
      )}

      {/* Membantu password manager menyimpan pasangan email + password */}
      <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />

      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium">
          Password baru
        </label>
        <input id="password" type="password" autoComplete="new-password" {...register("password")} className={inputClass} />
        {errors.password ? (
          <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
        ) : (
          <p className="mt-1 text-xs text-slate-500">Minimal 8 karakter, berisi huruf dan angka.</p>
        )}
      </div>

      <div>
        <label htmlFor="confirmPassword" className="mb-1 block text-sm font-medium">
          Ulangi password
        </label>
        <input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          {...register("confirmPassword")}
          className={inputClass}
        />
        {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        {isSubmitting ? "Menyimpan..." : "Simpan & masuk"}
      </button>
    </form>
  );
}
