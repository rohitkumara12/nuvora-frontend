import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { ADMIN_ROLES, type Role, type User } from "@/types/user";

/**
 * Data Access Layer: satu-satunya tempat Server Component membaca sesi
 * dan memanggil backend. Pengecekan di sini adalah pengecekan yang sebenarnya;
 * proxy.ts hanya pengecekan cepat (optimistic).
 */

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8000";
export const SESSION_COOKIE = "nuvora_token";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Fetch ke backend dari server, meneruskan cookie login milik user. */
export async function serverFetch<T>(path: string): Promise<T> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  const res = await fetch(`${BACKEND_URL}/api${path}`, {
    headers: token ? { Cookie: `${SESSION_COOKIE}=${token}` } : undefined,
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new ApiError(res.status, body?.message ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

/** User yang sedang login, atau null. Di-dedupe per request dengan React cache(). */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { data } = await serverFetch<{ data: User }>("/auth/me");
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

/** Wajib login (role apa pun). Jika tidak: ke /login, lalu kembali ke `next`. */
export async function requireUser(next: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** Wajib login sebagai admin (super/store). Jika tidak: ke /login atau halaman 403. */
export async function requireAdmin(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (!ADMIN_ROLES.includes(user.role)) forbidden();
  return user;
}

/** Wajib punya salah satu role tertentu, mis. requireRole(["SUPER_ADMIN"]). */
export async function requireRole(roles: Role[]): Promise<User> {
  const user = await requireAdmin();
  if (!roles.includes(user.role)) forbidden();
  return user;
}

export type InvitationResult =
  | { status: "valid"; email: string; name: string | null; expiresAt: string }
  | { status: "expired" | "invalid"; message: string };

/** Cek link undangan aktivasi (publik, tanpa cookie). Tidak di-cache: status bisa berubah kapan saja. */
export async function getInvitation(token: string): Promise<InvitationResult> {
  const res = await fetch(`${BACKEND_URL}/api/auth/invitations/${encodeURIComponent(token)}`);
  const body = (await res.json().catch(() => null)) as
    | { data?: { email: string; name: string | null; expiresAt: string }; message?: string }
    | null;

  if (res.ok && body?.data) return { status: "valid", ...body.data };
  if (res.status === 410) return { status: "expired", message: body?.message ?? "Link sudah kedaluwarsa" };
  if (res.status === 404) return { status: "invalid", message: body?.message ?? "Link tidak valid" };
  throw new ApiError(res.status, body?.message ?? res.statusText);
}
