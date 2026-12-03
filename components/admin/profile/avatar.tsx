import type { User } from "@/types/user";

/** Foto profil, atau inisial nama jika belum ada foto. */
export function Avatar({ user, className = "size-9 text-sm" }: { user: Pick<User, "name" | "email" | "avatarUrl">; className?: string }) {
  const displayName = user.name ?? user.email;

  if (user.avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- URL bisa dari Supabase atau /api/uploads (dev)
      <img src={user.avatarUrl} alt={`Foto ${displayName}`} className={`shrink-0 rounded-full object-cover ${className}`} />
    );
  }

  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-emerald-600 font-semibold text-white ${className}`}>
      {displayName.charAt(0).toUpperCase()}
    </span>
  );
}
